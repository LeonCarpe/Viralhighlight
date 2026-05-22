import { ImageResponse } from 'next/og'

// Node.js runtime — ImageResponse works here and keeps Satori (~400KB) out of the edge bundle

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url)
    const title = searchParams.get('title')?.slice(0, 120) || 'ViralHighlight'

    return new ImageResponse(
        (
            <div
                style={{
                    background: 'linear-gradient(135deg, #1c1f4c 0%, #4f56e5 50%, #6371f1 100%)',
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '60px',
                    fontFamily: 'system-ui, sans-serif',
                }}
            >
                {/* Logo mark */}
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        marginBottom: '32px',
                    }}
                >
                    <div
                        style={{
                            background: 'rgba(255,255,255,0.15)',
                            borderRadius: '12px',
                            padding: '10px',
                            display: 'flex',
                        }}
                    >
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                            <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                        </svg>
                    </div>
                    <span style={{ color: 'white', fontSize: '24px', fontWeight: 700, letterSpacing: '-0.5px' }}>
                        ViralHighlight
                    </span>
                </div>

                {/* Title */}
                <div
                    style={{
                        color: 'white',
                        fontSize: title.length > 60 ? '38px' : '52px',
                        fontWeight: 800,
                        textAlign: 'center',
                        lineHeight: 1.2,
                        letterSpacing: '-1px',
                        maxWidth: '900px',
                    }}
                >
                    {title}
                </div>

                {/* Tagline */}
                <div
                    style={{
                        color: 'rgba(255,255,255,0.65)',
                        fontSize: '20px',
                        marginTop: '24px',
                        fontWeight: 400,
                    }}
                >
                    Free AI tools for social media creators
                </div>

                {/* URL badge */}
                <div
                    style={{
                        position: 'absolute',
                        bottom: '40px',
                        background: 'rgba(255,255,255,0.1)',
                        borderRadius: '100px',
                        padding: '8px 20px',
                        color: 'rgba(255,255,255,0.7)',
                        fontSize: '16px',
                        fontWeight: 500,
                    }}
                >
                    viralhighlight.com
                </div>
            </div>
        ),
        {
            width: 1200,
            height: 630,
        }
    )
}
