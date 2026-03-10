import { type NextAuthOptions } from 'next-auth'
import GoogleProvider from 'next-auth/providers/google'
import CredentialsProvider from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import { sql } from '@/lib/db'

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
                    SELECT id FROM users WHERE email = ${user.email} LIMIT 1
                `
                if (existing.length === 0) {
                    const created = await sql`
                        INSERT INTO users (email, name, avatar_url, plan)
                        VALUES (${user.email}, ${user.name}, ${user.image}, 'free')
                        RETURNING id
                    `
                    user.id = created[0].id as string
                } else {
                    user.id = existing[0].id as string
                    await sql`
                        UPDATE users
                        SET name = ${user.name}, avatar_url = ${user.image}, updated_at = now()
                        WHERE id = ${user.id}
                    `
                }
            }
            return true
        },

        async jwt({ token, user }) {
            if (user) {
                token.id = user.id
                token.plan = (user as { plan?: 'free' | 'pro' }).plan ?? 'free'
                token.stripeCustomerId = (user as { stripeCustomerId?: string | null }).stripeCustomerId ?? null
            }
            return token
        },

        async session({ session, token }) {
            if (session.user) {
                session.user.id = token.id
                session.user.plan = token.plan
                session.user.stripeCustomerId = token.stripeCustomerId
            }
            return session
        },
    },

    pages: {
        signIn: '/en/login',
        error: '/en/login',
    },

    secret: process.env.NEXTAUTH_SECRET,
}
