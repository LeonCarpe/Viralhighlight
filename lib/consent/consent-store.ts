export type ConsentState = 'pending' | 'accepted' | 'rejected' | 'customized'

export interface ConsentPreferences {
    state: ConsentState
    analytics: boolean
    marketing: boolean
    functional: boolean
}

const CONSENT_KEY = 'cookie-consent-v2'

const defaults: ConsentPreferences = {
    state: 'pending',
    analytics: false,
    marketing: false,
    functional: true,
}

export function getConsent(): ConsentPreferences {
    if (typeof window === 'undefined') return defaults
    try {
        const stored = localStorage.getItem(CONSENT_KEY)
        if (!stored) return defaults
        return JSON.parse(stored)
    } catch {
        return defaults
    }
}

export function setConsent(prefs: Partial<ConsentPreferences>): void {
    if (typeof window === 'undefined') return
    try {
        const current = getConsent()
        const updated = { ...current, ...prefs }
        localStorage.setItem(CONSENT_KEY, JSON.stringify(updated))
        window.dispatchEvent(new CustomEvent('consent-changed', { detail: updated }))
    } catch {
        // Ignore quota exceeded
    }
}

export function acceptAll(): void {
    setConsent({ state: 'accepted', analytics: true, marketing: true, functional: true })
}

export function rejectAll(): void {
    setConsent({ state: 'rejected', analytics: false, marketing: false, functional: true })
}

export function onConsentChange(callback: (prefs: ConsentPreferences) => void): () => void {
    if (typeof window === 'undefined') return () => {}
    const handler = (e: Event) => {
        const event = e as CustomEvent<ConsentPreferences>
        callback(event.detail)
    }
    window.addEventListener('consent-changed', handler)
    return () => window.removeEventListener('consent-changed', handler)
}
