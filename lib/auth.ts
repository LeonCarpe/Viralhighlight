import { type NextAuthOptions } from 'next-auth'
import GoogleProvider from 'next-auth/providers/google'
import CredentialsProvider from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import { sql } from '@/lib/db'

// ponytail: one indexed lookup per session read once stale (Server Components can't persist the refreshed cookie); cache in Redis if it shows up in DB load
const PLAN_REFRESH_MS = 5 * 60_000

export const authOptions: NextAuthOptions = {
    providers: [
        GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
        }),
        CredentialsProvider({
            name: 'credentials',
            credentials: {
                email: { label: 'Email', type: 'email' },
                password: { label: 'Password', type: 'password' },
            },
            async authorize(credentials) {
                if (!credentials?.email || !credentials?.password) return null

                const rows = await sql`
                    SELECT id, email, name, password_hash, plan, stripe_customer_id
                    FROM users
                    WHERE email = ${credentials.email}
                    LIMIT 1
                `

                const user = rows[0]
                if (!user || !user.password_hash) return null

                const valid = await bcrypt.compare(credentials.password, user.password_hash as string)
                if (!valid) return null

                return {
                    id: user.id as string,
                    email: user.email as string,
                    name: user.name as string | null,
                    plan: (user.plan as 'free' | 'pro') ?? 'free',
                    stripeCustomerId: (user.stripe_customer_id as string) ?? null,
                }
            },
        }),
    ],

    session: { strategy: 'jwt' },

    callbacks: {
        async signIn({ user, account }) {
            if (account?.provider === 'google') {
                const existing = await sql`
                    SELECT id, plan, stripe_customer_id, credits_remaining
                    FROM users WHERE email = ${user.email} LIMIT 1
                `
                if (existing.length === 0) {
                    // New user — create with defaults
                    const created = await sql`
                        INSERT INTO users (email, name, avatar_url, plan, login_count)
                        VALUES (${user.email}, ${user.name}, ${user.image}, 'free', 1)
                        RETURNING id, plan, stripe_customer_id
                    `
                    user.id = created[0].id as string
                    ;(user as any).plan = created[0].plan ?? 'free'
                    ;(user as any).stripeCustomerId = created[0].stripe_customer_id ?? null
                } else {
                    // Existing user — load current plan and stripe from DB, increment login count
                    user.id = existing[0].id as string
                    ;(user as any).plan = existing[0].plan ?? 'free'
                    ;(user as any).stripeCustomerId = existing[0].stripe_customer_id ?? null
                    await sql`
                        UPDATE users
                        SET name = ${user.name}, avatar_url = ${user.image}, login_count = login_count + 1, last_active_at = now(), updated_at = now()
                        WHERE id = ${user.id}
                    `
                }
            } else {
                // Credentials provider — also increment login count and update last_active_at
                await sql`
                    UPDATE users
                    SET login_count = login_count + 1, last_active_at = now(), updated_at = now()
                    WHERE id = ${user.id}
                `
            }
            return true
        },

        async jwt({ token, user, trigger }) {
            if (user) {
                token.id = user.id
                token.plan = (user as any).plan ?? 'free'
                token.stripeCustomerId = (user as any).stripeCustomerId ?? null
                token.planCheckedAt = Date.now()
            }
            // The plan changes in the Stripe webhook, not here: re-read it so upgrades and cancellations reach the session
            const planIsStale = Date.now() - ((token.planCheckedAt as number | undefined) ?? 0) > PLAN_REFRESH_MS
            if (!user && trigger !== 'update' && token.id && planIsStale) {
                const rows = await sql`
                    SELECT plan, stripe_customer_id FROM users WHERE id = ${token.id as string} LIMIT 1
                `
                if (rows[0]) {
                    token.plan = rows[0].plan
                    token.stripeCustomerId = rows[0].stripe_customer_id
                }
                token.planCheckedAt = Date.now()
            }
            // Refresh plan and survey status from DB on explicit session update (e.g. after survey completion)
            if (trigger === 'update' && token.id) {
                const rows = await sql`
                    SELECT plan, stripe_customer_id, login_count, survey_completed_at FROM users WHERE id = ${token.id as string} LIMIT 1
                `
                if (rows[0]) {
                    token.plan = rows[0].plan
                    token.stripeCustomerId = rows[0].stripe_customer_id
                    token.planCheckedAt = Date.now()
                    token.loginCount = rows[0].login_count
                    token.surveyCompletedAt = rows[0].survey_completed_at
                    token.needsSurvey = (rows[0].login_count as number) >= 2 && !rows[0].survey_completed_at
                }
            }
            // Calculate needsSurvey on initial sign-in
            if (user && token.id) {
                const rows = await sql`
                    SELECT login_count, survey_completed_at FROM users WHERE id = ${token.id as string} LIMIT 1
                `
                if (rows[0]) {
                    token.loginCount = rows[0].login_count
                    token.surveyCompletedAt = rows[0].survey_completed_at
                    token.needsSurvey = (rows[0].login_count as number) >= 2 && !rows[0].survey_completed_at
                }
            }
            return token
        },

        async session({ session, token }) {
            if (session.user) {
                session.user.id = token.id as string
                session.user.plan = token.plan as string as 'free' | 'pro'
                session.user.stripeCustomerId = (token.stripeCustomerId as string | null) ?? null
                session.user.needsSurvey = (token.needsSurvey as boolean | undefined) ?? false
            }
            return session
        },
    },

    pages: {
        signIn: '/login',
        error: '/login',
    },

    secret: process.env.NEXTAUTH_SECRET,
}
