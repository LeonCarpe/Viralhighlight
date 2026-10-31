export interface BlogPostCopy {
    title: string
    excerpt: string
    category: string
    content: string
}

// Per-locale copy keyed by slug. Missing slugs or fields fall back to English.
export type BlogLocaleCopy = Record<string, Partial<BlogPostCopy>>
