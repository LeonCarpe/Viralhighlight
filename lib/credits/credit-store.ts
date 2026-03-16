import { create } from 'zustand'

export interface CreditInfo {
    remaining: number
    used: number
    plan: string
    resetAt: string
}

interface CreditStore {
    credits: CreditInfo | null
    isLoading: boolean
    setCredits: (credits: CreditInfo) => void
    updateRemaining: (remaining: number) => void
    fetchCredits: () => Promise<void>
}

export const useCreditStore = create<CreditStore>((set) => ({
    credits: null,
    isLoading: false,
    setCredits: (credits) => set({ credits }),
    updateRemaining: (remaining) => set((state) => ({
        credits: state.credits ? { ...state.credits, remaining } : null
    })),
    fetchCredits: async () => {
        try {
            set({ isLoading: true })
            const res = await fetch('/api/credits/usage')
            if (res.ok) {
                const data = await res.json()
                set({ credits: data })
            }
        } catch (error) {
            console.error('Failed to fetch credits:', error)
        } finally {
            set({ isLoading: false })
        }
    }
}))
