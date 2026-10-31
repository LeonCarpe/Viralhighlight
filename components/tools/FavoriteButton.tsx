'use client'

import { useTranslations } from 'next-intl'
import { useState, useEffect } from 'react'
import { Heart } from 'lucide-react'

const FAVORITES_KEY = 'vhl_favorites'

function readFavorites(): string[] {
    try { return JSON.parse(localStorage.getItem(FAVORITES_KEY) || '[]') } catch { return [] }
}

export function FavoriteButton({ slug }: { slug: string }) {
    const tx = useTranslations('favorite_button')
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
            aria-label={isFav ? tx('remove_from_favorites') : tx('add_to_favorites')}
            className={`absolute top-3 right-3 z-10 rounded-full p-1.5 transition-all ${
                isFav
                    ? 'text-rose-500'
                    : 'text-zinc-300 hover:text-rose-400 dark:text-zinc-600 dark:hover:text-rose-400'
            }`}
        >
            <Heart className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} />
        </button>
    )
}
