import 'next-auth'
import 'next-auth/jwt'

declare module 'next-auth' {
    interface Session {
        user: {
            id: string
            email: string
            name: string | null
            image: string | null
            plan: 'free' | 'pro'
            stripeCustomerId: string | null
            needsSurvey: boolean
        }
    }

    interface User {
        plan?: 'free' | 'pro'
        stripeCustomerId?: string | null
    }
}

declare module 'next-auth/jwt' {
    interface JWT {
        id: string
        plan: 'free' | 'pro'
        stripeCustomerId: string | null
    }
}
