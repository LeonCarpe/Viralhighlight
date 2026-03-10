import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs))
}

export function copyToClipboard(text: string): Promise<void> {
    return navigator.clipboard.writeText(text)
}

export function slugify(text: string): string {
    return text
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '')
}

export function truncate(str: string, length: number): string {
    return str.length > length ? str.substring(0, length) + '...' : str
}

export function getToolUrl(locale: string, toolSlug: string): string {
    // Slugs are now standardized to match directory names exactly.
    // This prevents 404s caused by mismatched localized slugs.
    return `/${locale}/tools/${toolSlug}`
}
