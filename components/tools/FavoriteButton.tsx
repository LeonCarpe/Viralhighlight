'use client'

import { useState, useEffect } from 'react'
import { Heart } from 'lucide-react'

const FAVORITES_KEY = 'vhl_favorites'

function readFavorites(): string[] {
    try { return JSON.parse(localStorage.getItem(FAVORITES_KEY) || '[]') } catch { return [] }
}

export function FavoriteButton({ slug }: { slug: string }) {
    const [isFav, setIsFav] = useState(false)

    useEffect(() => {
        setIsFav(readFavorites().includes(slug))
    }, [slug])

    function toggle(e: React.MouseEvent) {
        e.preventDefault()
        e.stopPropagation()
        const favs = readFavorites()
        const isCurrent = favs.includes(slug)
        const next = isCurrent ? favs.filter(f => f !== slug) : [...favs, slug]
        localStorage.setItem(FAVORITES_KEY, JSON.stringify(next))
        setIsFav(!isCurrent)
        window.dispatchEvent(new CustomEvent('vhl-favorites-changed'))
    }

    return (
        <button
            onClick={toggle}
            aria-label={isFav ? 'Remove from favorites' : 'Add to favorites'}
            className={`absolute top-3 right-3 z-10 rounded-full p-1.5 transition-all ${
                isFav
                    ? 'text-rose-500 opacity-100'
                    : 'text-zinc-300 opacity-0 group-hover:opacity-100 hover:text-rose-400'
            }`}
        >
            <Heart className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} />
        </button>
    )
}
