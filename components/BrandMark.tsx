interface BrandMarkProps {
    className?: string
}

// First bar inherits text colour so the mark works on light and dark surfaces.
export default function BrandMark({ className }: BrandMarkProps) {
    return (
        <svg viewBox="0 0 37 28" className={className} aria-hidden="true" focusable="false">
            <g transform="translate(9.1 0) skewX(-18)">
                <rect x="0" y="14" width="7" height="14" rx="2" fill="currentColor" />
                <rect x="10" y="6" width="7" height="22" rx="2" fill="#ff8748" />
                <rect x="20" y="0" width="7" height="28" rx="2" fill="#c8f451" />
            </g>
        </svg>
    )
}
