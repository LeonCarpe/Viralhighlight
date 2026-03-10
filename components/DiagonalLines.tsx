/**
 * DiagonalLines — Ice-column background effect.
 * Wide, asymmetric, blurred diagonal shapes that resemble ice streams/columns.
 * Colors: violet → indigo → blue → cyan (ViralHighlight brand palette).
 */
export default function DiagonalLines() {
    return (
        <div
            className="pointer-events-none absolute inset-0 overflow-hidden"
            aria-hidden="true"
        >
            {/* ── Column A: Main wide ice body (left-center) ── */}
            <div style={{
                position: 'absolute',
                width: '520px',
                height: '280%',
                top: '-90%',
                left: '-60px',
                background: [
                    'linear-gradient(to bottom,',
                    '  transparent           0%,',
                    '  rgba(167,139,250,.48) 6%,',
                    '  rgba(124, 58,237,.40) 17%,',
                    '  rgba( 99,102,241,.28) 36%,',
                    '  rgba( 59,130,246,.14) 60%,',
                    '  rgba( 14,165,233,.04) 82%,',
                    '  transparent          100%',
                    ')',
                ].join(''),
                filter: 'blur(64px)',
                animation: 'ice-a 30s ease-in-out infinite alternate',
            }} />

            {/* ── Column A inner core: sharp bright streak ── */}
            <div style={{
                position: 'absolute',
                width: '90px',
                height: '280%',
                top: '-90%',
                left: '110px',
                background: [
                    'linear-gradient(to bottom,',
                    '  transparent           0%,',
                    '  rgba(196,181,253,.90) 3%,',
                    '  rgba(167,139,250,.80) 10%,',
                    '  rgba(124, 58,237,.60) 25%,',
                    '  rgba( 99,102,241,.32) 50%,',
                    '  rgba( 59,130,246,.10) 76%,',
                    '  transparent          100%',
                    ')',
                ].join(''),
                filter: 'blur(14px)',
                animation: 'ice-a 30s ease-in-out infinite alternate',
            }} />

            {/* ── Column A edge halo: diffuse glow on right side ── */}
            <div style={{
                position: 'absolute',
                width: '200px',
                height: '280%',
                top: '-90%',
                left: '260px',
                background: [
                    'linear-gradient(to bottom,',
                    '  transparent          0%,',
                    '  rgba(139, 92,246,.22) 8%,',
                    '  rgba( 99,102,241,.16) 30%,',
                    '  rgba( 59,130,246,.07) 60%,',
                    '  transparent         100%',
                    ')',
                ].join(''),
                filter: 'blur(40px)',
                animation: 'ice-a 30s ease-in-out infinite alternate',
            }} />

            {/* ── Column B: Secondary right column ── */}
            <div style={{
                position: 'absolute',
                width: '400px',
                height: '280%',
                top: '-90%',
                right: '-80px',
                background: [
                    'linear-gradient(to bottom,',
                    '  transparent          0%,',
                    '  rgba( 99,102,241,.30) 8%,',
                    '  rgba( 59,130,246,.20) 28%,',
                    '  rgba( 14,165,233,.09) 60%,',
                    '  transparent         100%',
                    ')',
                ].join(''),
                filter: 'blur(55px)',
                animation: 'ice-b 36s ease-in-out infinite alternate',
            }} />

            {/* ── Column B inner streak ── */}
            <div style={{
                position: 'absolute',
                width: '70px',
                height: '280%',
                top: '-90%',
                right: '130px',
                background: [
                    'linear-gradient(to bottom,',
                    '  transparent          0%,',
                    '  rgba(139, 92,246,.65) 4%,',
                    '  rgba( 99,102,241,.48) 18%,',
                    '  rgba( 59,130,246,.22) 48%,',
                    '  rgba(  6,182,212,.06) 78%,',
                    '  transparent         100%',
                    ')',
                ].join(''),
                filter: 'blur(12px)',
                animation: 'ice-b 36s ease-in-out infinite alternate',
            }} />

            <style>{`
                /*
                 * Both column groups rotate at -25° (upper-left → lower-right).
                 * The slight Y drift gives the illusion of slow flowing ice.
                 */
                @keyframes ice-a {
                    from { transform: rotate(-25deg) translateY(  0px); }
                    to   { transform: rotate(-25deg) translateY(-50px); }
                }
                @keyframes ice-b {
                    from { transform: rotate(-25deg) translateY(-25px); }
                    to   { transform: rotate(-25deg) translateY( 25px); }
                }
            `}</style>
        </div>
    )
}
