'use client'

import { Copy } from 'lucide-react'

interface CopyButtonProps {
    text: string
    title: string
}

export function CopyButton({ text, title }: CopyButtonProps) {
    return (
        <button
            onClick={() => navigator.clipboard.writeText(text)}
            className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0 text-slate-400 hover:text-brand-600"
            title={title}
        >
            <Copy size={13} />
        </button>
    )
}
