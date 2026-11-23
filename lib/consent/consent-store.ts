export type ConsentState = 'pending' | 'accepted' | 'rejected'

const CONSENT_KEY = 'cookie-consent-v1'

export function getConsent(): ConsentState {
    if (typeof window === 'undefined') return 'pending'
    try {
        return (localStorage.getItem(CONSENT_KEY) as ConsentState) || 'pending'
    } catch {
        return 'pending'
    }
}

export function setConsent(state: ConsentState): void {
    if (typeof window === 'undefined') return
    try {
        localStorage.setItem(CONSENT_KEY, state)
        window.dispatchEvent(new CustomEvent('consent-changed', { detail: state }))
    } catch {
        // Ignore quota exceeded
    }
}

export function onConsentChange(callback: (state: ConsentState) => void): () => void {
    if (typeof window === 'undefined') return () => {}
    const handler = (e: Event) => {
        const event = e as CustomEvent<ConsentState>
        callback(event.detail)
    }
    window.addEventListener('consent-changed', handler)
    return () => window.removeEventListener('consent-changed', handler)
}
