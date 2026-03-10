'use client'

import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

export interface AuthUser {
    id: string
    email: string
    name: string | null
    avatarUrl: string | null
    plan: 'free' | 'pro'
    stripeCustomerId: string | null
}

interface AuthState {
    user: AuthUser | null
    isAuthenticated: boolean
    setAuth: (user: AuthUser) => void
    clearAuth: () => void
}

function setCookie(name: string, value: string, days: number): void {
    if (typeof document === 'undefined') return
    const expires = new Date(Date.now() + days * 864e5).toUTCString()
    document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/; SameSite=Strict`
}

function getCookie(name: string): string | null {
    if (typeof document === 'undefined') return null
    const match = document.cookie
        .split('; ')
        .find((row) => row.startsWith(`${name}=`))
    return match ? decodeURIComponent(match.split('=').slice(1).join('=')) : null
}

function removeCookie(name: string): void {
    if (typeof document === 'undefined') return
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`
}

const cookieStorage = {
    getItem: (name: string) => getCookie(name),
    setItem: (name: string, value: string) => setCookie(name, value, 7),
    removeItem: (name: string) => removeCookie(name),
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            user: null,
            isAuthenticated: false,

            setAuth: (user) => {
                set({ user, isAuthenticated: true })
            },

            clearAuth: () => {
                if (typeof window !== 'undefined') {
                    removeCookie('vh-auth')
                }
                set({ user: null, isAuthenticated: false })
            },
        }),
        {
            name: 'vh-auth',
            storage: createJSONStorage(() => cookieStorage),
            partialize: (state) => ({
                user: state.user,
                isAuthenticated: state.isAuthenticated,
            }),
        },
    ),
)
