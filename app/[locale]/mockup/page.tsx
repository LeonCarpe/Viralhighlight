import './style.css'

const CHART_HEIGHTS = ['32%', '50%', '42%', '65%', '58%', '82%', '72%', '100%', '86%']

function Brand({ footer = false }: { footer?: boolean }) {
    return (
        <a className={footer ? 'brand brand-footer' : 'brand'} href="#" aria-label="ViralHighlight home">
            <span className="brand-mark">
                <i />
                <i />
                <i />
            </span>
            <span>
                viral<span>highlight</span>
            </span>
        </a>
    )
}

export default function Landing() {
    return (
        <div className="vh-landing">
            <div className="announcement">
                <span className="announcement-dot" />
                YOUR CREATOR TOOLKIT, ALL IN ONE PLACE
                <a href="#tools">
                    Explore the toolkit <span>↗</span>
                </a>
            </div>

            <header className="site-header">
                <div className="nav-wrap">
                    <Brand />

                    <nav className="main-nav" aria-label="Main navigation">
                        <a href="#tools">
                            Tools <span className="nav-chevron">⌄</span>
                        </a>
                        <a href="#discover">Discover</a>
                        <a href="#library">Viral Library</a>
                        <a href="#pricing">Pricing</a>
                    </nav>

                    <div className="nav-right">
                        <a className="language" href="#">
                            EN <span>⌄</span>
                        </a>
                        <a className="login-link" href="#">
                            Log in
                        </a>
                        <a className="button button-dark button-small" href="#">
                            Get started <span>↗</span>
                        </a>
                    </div>
                    <button className="menu-toggle" aria-label="Open menu">
                        ☰
                    </button>
                </div>
            </header>

            <main>
                {/* HERO */}
                <section className="hero">
                    <div className="hero-grain" />
                    <div className="hero-inner">
                        <div className="hero-copy">
                            <div className="eyebrow">
                                <span className="eyebrow-line" /> THE CREATOR TOOLBOX
                            </div>
                            <h1>
                                Make your
                                <br />
                                next move{' '}
                                <span className="headline-highlight">
                                    viral<span className="headline-star">✳</span>
                                </span>
                            </h1>
                            <p className="hero-lede">
                                Less guessing. More creating. The tools to find ideas, understand your audience and make
                                content worth watching.
                            </p>
                            <div className="hero-actions">
                                <a className="button button-lime" href="#tools">
                                    Explore the tools <span>↗</span>
                                </a>
                                <a className="text-link" href="#discover">
                                    See what you can do <span>↓</span>
                                </a>
                            </div>
                            <div className="hero-footnote">
                                <span className="tiny-check">✓</span> Start free · No credit card needed
                            </div>
                            <div className="hero-side-note">
                                BUILT FOR THE
                                <br />
                                ALWAYS-ON CREATOR <span>↘</span>
                            </div>
                        </div>

                        <div className="hero-art">
                            <div className="hero-art-backdrop" />
                            <div className="hero-sunburst">✳</div>
                            <div className="hero-photo hero-photo-main">
                                <img
                                    src="https://placehold.co/720x920/35332F/F1EEE7?text=CREATOR+PORTRAIT"
                                    alt="Placeholder: creator portrait"
                                />
                                <span className="photo-caption">
                                    MAKE
                                    <br />
                                    THINGS
                                    <br />
                                    HAPPEN.
                                </span>
                            </div>
                            <div className="hero-photo hero-photo-small">
                                <img
                                    src="https://placehold.co/420x520/9D765D/FFFFFF?text=FILM+IT"
                                    alt="Placeholder: creator filming content"
                                />
                            </div>
                            <div className="floating-ui profile-float">
                                <div className="float-top">
                                    <span className="mini-avatar">VH</span>
                                    <span>PROFILE CHECK</span>
                                    <b>↗</b>
                                </div>
                                <div className="profile-number">
                                    84.6<span>/100</span>
                                </div>
                                <div className="profile-meter">
                                    <i />
                                </div>
                                <div className="float-muted">Account health score</div>
                            </div>
                            <div className="floating-ui idea-float">
                                <span className="idea-icon">✦</span>
                                <div>
                                    <small>YOUR NEXT BIG IDEA</small>
                                    <strong>
                                        3 hooks to stop
                                        <br />
                                        the scroll
                                    </strong>
                                </div>
                                <span className="idea-arrow">↗</span>
                            </div>
                            <div className="sticker sticker-top">
                                SCROLL
                                <br />
                                STOPPER <span>↘</span>
                            </div>
                            <div className="sticker sticker-bottom">
                                CREATE
                                <br />
                                ON PURPOSE
                            </div>
                            <div className="hero-cross">＋</div>
                        </div>
                    </div>

                    <div className="hero-bottom">
                        <div className="hero-bottom-label">YOUR IDEAS. YOUR EDGE.</div>
                        <div className="platform-list">
                            <span>
                                <b className="platform-tiktok">♪</b> TikTok
                            </span>
                            <span>
                                <b className="platform-insta">◎</b> Instagram
                            </span>
                            <span>
                                <b className="platform-youtube">▶</b> YouTube
                            </span>
                        </div>
                        <div className="hero-bottom-right">
                            ONE TOOLBOX. ENDLESS POSSIBILITIES <span>↗</span>
                        </div>
                    </div>
                </section>

                {/* TOOL STRIP */}
                <section className="tool-strip" id="tools">
                    <div className="strip-heading">
                        <span>START WITH A TOOL</span>
                        <span className="strip-count">01 — 06</span>
                    </div>
                    <div className="tool-strip-grid">
                        <a className="strip-tool strip-tool-lime" href="#">
                            <span className="strip-icon">✳</span>
                            <span className="strip-tool-name">
                                Hook
                                <br />
                                Generator
                            </span>
                            <span className="strip-arrow">↗</span>
                        </a>
                        <a className="strip-tool" href="#">
                            <span className="strip-icon">◉</span>
                            <span className="strip-tool-name">
                                Profile
                                <br />
                                Analyzer
                            </span>
                            <span className="strip-arrow">↗</span>
                        </a>
                        <a className="strip-tool strip-tool-orange" href="#">
                            <span className="strip-icon">⌁</span>
                            <span className="strip-tool-name">
                                Viral Trend
                                <br />
                                Detector
                            </span>
                            <span className="strip-arrow">↗</span>
                        </a>
                        <a className="strip-tool" href="#">
                            <span className="strip-icon">⌕</span>
                            <span className="strip-tool-name">
                                Niche
                                <br />
                                Finder
                            </span>
                            <span className="strip-arrow">↗</span>
                        </a>
                        <a className="strip-tool" href="#">
                            <span className="strip-icon">✎</span>
                            <span className="strip-tool-name">
                                Video Idea
                                <br />
                                Generator
                            </span>
                            <span className="strip-arrow">↗</span>
                        </a>
                        <a className="strip-tool" href="#">
                            <span className="strip-icon">▤</span>
                            <span className="strip-tool-name">
                                Script
                                <br />
                                Generator
                            </span>
                            <span className="strip-arrow">↗</span>
                        </a>
                    </div>
                </section>

                {/* DISCOVER */}
                <section className="discover-section" id="discover">
                    <div className="discover-topline">
                        <span>02 / FIND YOUR NEXT ANGLE</span>
                        <span>THE INTERNET NEVER STANDS STILL ↗</span>
                    </div>
                    <div className="discover-layout">
                        <div className="discover-copy">
                            <div className="eyebrow eyebrow-light">
                                <span className="eyebrow-line" /> DISCOVER WHAT&apos;S NEXT
                            </div>
                            <h2>
                                Catch the
                                <br />
                                <em>culture.</em>
                                <br />
                                Not just the trend.
                            </h2>
                            <p>
                                Spot patterns, explore fast-moving topics and find the conversations your audience
                                actually cares about.
                            </p>
                            <a className="button button-lime" href="#">
                                Explore discovery <span>↗</span>
                            </a>
                            <div className="discover-index">
                                <strong>01</strong>
                                <span>
                                    NOTICE IT.
                                    <br />
                                    UNDERSTAND IT.
                                    <br />
                                    MAKE IT YOURS.
                                </span>
                            </div>
                        </div>
                        <div className="discover-collage">
                            <div className="discover-image discover-image-one">
                                <img
                                    src="https://placehold.co/520x680/7D8B78/FFFFFF?text=TRAVEL+CREATOR"
                                    alt="Placeholder: travel creator"
                                />
                                <span className="image-label">ON THE MOVE / 01</span>
                            </div>
                            <div className="discover-image discover-image-two">
                                <img
                                    src="https://placehold.co/480x620/C47C4D/FFFFFF?text=FOOD+CONTENT"
                                    alt="Placeholder: food content"
                                />
                            </div>
                            <div className="discover-image discover-image-three">
                                <img
                                    src="https://placehold.co/440x560/646C83/FFFFFF?text=CREATOR+LIFESTYLE"
                                    alt="Placeholder: lifestyle content"
                                />
                            </div>
                            <div className="trend-tag trend-tag-one">
                                ↗ #dayinmylife <b>RISING</b>
                            </div>
                            <div className="trend-tag trend-tag-two">✳ FORMAT SPOTTED</div>
                            <div className="discover-scribble">
                                IT&apos;S
                                <br />
                                HAPPENING
                            </div>
                            <div className="discover-stamp">
                                TREND
                                <br />
                                RADAR
                                <br />
                                <b>LIVE</b>
                            </div>
                        </div>
                    </div>
                </section>

                {/* TOOLS SHOWCASE */}
                <section className="tools-showcase">
                    <div className="section-heading">
                        <div>
                            <div className="eyebrow">
                                <span className="eyebrow-line" /> MADE FOR THE WAY YOU CREATE
                            </div>
                            <h2>
                                Big ideas.
                                <br />
                                <span>Useful tools.</span>
                            </h2>
                        </div>
                        <div className="section-heading-aside">
                            <p>
                                From the first spark to the final post, find a smarter way to move your content forward.
                            </p>
                            <a className="text-link" href="#">
                                View all tools <span>↗</span>
                            </a>
                        </div>
                    </div>

                    <div className="showcase-grid">
                        <article className="showcase-card showcase-card-large">
                            <div className="showcase-card-top">
                                <span>01 / ANALYSE</span>
                                <span className="card-corner">↗</span>
                            </div>
                            <div className="showcase-visual analyzer-visual">
                                <div className="mock-profile">
                                    <div className="mock-profile-head">
                                        <span className="mock-avatar" />
                                        <div>
                                            <b>@yourhandle</b>
                                            <small>Creator account</small>
                                        </div>
                                        <span className="mock-follow">+ Follow</span>
                                    </div>
                                    <div className="mock-stats">
                                        <div>
                                            <b>128K</b>
                                            <small>Followers</small>
                                        </div>
                                        <div>
                                            <b>8.4%</b>
                                            <small>Engagement</small>
                                        </div>
                                        <div>
                                            <b>2.1M</b>
                                            <small>Views</small>
                                        </div>
                                    </div>
                                    <div className="mock-chart">
                                        {CHART_HEIGHTS.map((height, i) => (
                                            <span key={i} style={{ height }} />
                                        ))}
                                    </div>
                                    <div className="mock-chart-label">
                                        GROWTH OVER TIME <b>+24.8%</b>
                                    </div>
                                </div>
                                <div className="score-bubble">
                                    <small>CREATOR SCORE</small>
                                    <b>92</b>
                                    <span>EXCELLENT ↗</span>
                                </div>
                            </div>
                            <div className="showcase-card-bottom">
                                <div>
                                    <h3>Profile Analyzer</h3>
                                    <p>Understand what&apos;s working on your profile.</p>
                                </div>
                                <span className="round-arrow">↗</span>
                            </div>
                        </article>

                        <article className="showcase-card showcase-card-orange">
                            <div className="showcase-card-top">
                                <span>02 / RESEARCH</span>
                                <span className="card-corner">↗</span>
                            </div>
                            <div className="trend-visual">
                                <div className="trend-visual-title">
                                    WHAT&apos;S PICKING UP <span>● LIVE FEEL</span>
                                </div>
                                <div className="trend-row">
                                    <span className="trend-rank">01</span>
                                    <div>
                                        <b>Creator routines</b>
                                        <small>Everyday storytelling</small>
                                    </div>
                                    <strong>↗ 84%</strong>
                                </div>
                                <div className="trend-row">
                                    <span className="trend-rank">02</span>
                                    <div>
                                        <b>Mini tutorials</b>
                                        <small>Fast, useful formats</small>
                                    </div>
                                    <strong>↗ 67%</strong>
                                </div>
                                <div className="trend-row">
                                    <span className="trend-rank">03</span>
                                    <div>
                                        <b>Behind the scenes</b>
                                        <small>Process &amp; personality</small>
                                    </div>
                                    <strong>↗ 52%</strong>
                                </div>
                                <div className="trend-orbit">✳</div>
                            </div>
                            <div className="showcase-card-bottom">
                                <div>
                                    <h3>Viral Trend Detector</h3>
                                    <p>Find signals before they become noise.</p>
                                </div>
                                <span className="round-arrow">↗</span>
                            </div>
                        </article>

                        <article className="showcase-card showcase-card-lime">
                            <div className="showcase-card-top">
                                <span>03 / EXPLORE</span>
                                <span className="card-corner">↗</span>
                            </div>
                            <div className="niche-visual">
                                <div className="niche-center">
                                    YOUR
                                    <br />
                                    NICHE<span>✳</span>
                                </div>
                                <div className="niche-chip niche-chip-a">Food &amp; drink</div>
                                <div className="niche-chip niche-chip-b">Personal finance</div>
                                <div className="niche-chip niche-chip-c">Travel hacks</div>
                                <div className="niche-chip niche-chip-d">Wellness</div>
                                <div className="niche-chip niche-chip-e">Home ideas</div>
                                <div className="niche-dash dash-a" />
                                <div className="niche-dash dash-b" />
                                <div className="niche-dash dash-c" />
                            </div>
                            <div className="showcase-card-bottom">
                                <div>
                                    <h3>Niche Finder</h3>
                                    <p>Explore spaces where you can stand out.</p>
                                </div>
                                <span className="round-arrow">↗</span>
                            </div>
                        </article>
                    </div>
                </section>

                {/* VIRAL LIBRARY */}
                <section className="library-section" id="library">
                    <div className="library-header">
                        <div>
                            <div className="eyebrow">
                                <span className="eyebrow-line" /> SAVE IT. STUDY IT. MAKE IT YOURS.
                            </div>
                            <h2>
                                A little inspiration
                                <br />
                                <em>goes a long way.</em>
                            </h2>
                        </div>
                        <div className="library-header-right">
                            <p>Your swipe file for interesting ideas, formats and content worth coming back to.</p>
                            <a className="button button-dark" href="#">
                                Open Viral Library <span>↗</span>
                            </a>
                        </div>
                    </div>
                    <div className="library-board">
                        <div className="library-board-top">
                            <span>THE VIRAL LIBRARY</span>
                            <span>
                                CURATED FOR CURIOUS CREATORS <b>✳</b>
                            </span>
                            <span>VIEW COLLECTION ↗</span>
                        </div>
                        <div className="library-masonry">
                            <article className="library-tile tile-tall">
                                <img
                                    src="https://placehold.co/500x680/6F7F6D/FFFFFF?text=TRAVEL+STORY"
                                    alt="Placeholder: travel story"
                                />
                                <span className="tile-type">STORYTELLING</span>
                                <b>
                                    The little details
                                    <br />
                                    make the story.
                                </b>
                                <span className="tile-open">↗</span>
                            </article>
                            <article className="library-tile tile-wide">
                                <img
                                    src="https://placehold.co/650x420/C47C4D/FFFFFF?text=FOOD+VIDEO"
                                    alt="Placeholder: food video"
                                />
                                <span className="tile-type">VIDEO FORMAT</span>
                                <b>
                                    Make them hungry
                                    <br />
                                    in the first 2 seconds.
                                </b>
                                <span className="tile-open">↗</span>
                            </article>
                            <article className="library-tile tile-note">
                                <span className="note-star">✳</span>
                                <small>HOOK TO SAVE</small>
                                <b>
                                    “I wish someone
                                    <br />
                                    had told me this
                                    <br />
                                    sooner...”
                                </b>
                                <span className="note-bottom">USE THIS YOUR WAY ↗</span>
                            </article>
                            <article className="library-tile tile-square">
                                <img
                                    src="https://placehold.co/460x460/7C7891/FFFFFF?text=CREATOR+DESK"
                                    alt="Placeholder: creator desk"
                                />
                                <span className="tile-type">BEHIND THE SCENES</span>
                                <b>
                                    The setup behind
                                    <br />
                                    the scroll.
                                </b>
                                <span className="tile-open">↗</span>
                            </article>
                            <article className="library-tile tile-orange">
                                <span className="orange-scribble">↗</span>
                                <small>
                                    GOOD CONTENT
                                    <br />
                                    STARTS WITH
                                    <br />
                                    CURIOSITY.
                                </small>
                                <b>
                                    KEEP
                                    <br />
                                    LOOKING.
                                </b>
                            </article>
                        </div>
                    </div>
                </section>

                {/* MANIFESTO */}
                <section className="manifesto-section">
                    <div className="manifesto-left">
                        <div className="eyebrow eyebrow-light">
                            <span className="eyebrow-line" /> YOUR CREATIVE SIDEKICK
                        </div>
                        <h2>
                            Make space
                            <br />
                            for <em>better</em>
                            <br />
                            ideas.
                        </h2>
                        <div className="manifesto-mark">
                            VH<span>®</span>
                        </div>
                    </div>
                    <div className="manifesto-right">
                        <p className="manifesto-statement">
                            The best content doesn&apos;t happen by accident. It starts with a good question, a fresh
                            perspective and the confidence to hit publish.
                        </p>
                        <div className="manifesto-detail">
                            <span>01</span>
                            <p>
                                <b>Find the signal.</b>
                                <br />
                                Get closer to the topics and formats people care about.
                            </p>
                        </div>
                        <div className="manifesto-detail">
                            <span>02</span>
                            <p>
                                <b>Make it yours.</b>
                                <br />
                                Turn inspiration into something that sounds like you.
                            </p>
                        </div>
                        <div className="manifesto-detail">
                            <span>03</span>
                            <p>
                                <b>Keep getting better.</b>
                                <br />
                                Learn from your content and make your next move count.
                            </p>
                        </div>
                        <a className="button button-lime" href="#">
                            Find your next move <span>↗</span>
                        </a>
                    </div>
                </section>

                {/* PRICING */}
                <section className="pricing-section" id="pricing">
                    <div className="pricing-intro">
                        <div className="eyebrow">
                            <span className="eyebrow-line" /> SIMPLE BY DESIGN
                        </div>
                        <h2>
                            Good things
                            <br />
                            start <em>free.</em>
                        </h2>
                        <p>Get creating with a free account. Add more credits when you need them.</p>
                        <div className="pricing-doodle">✳</div>
                    </div>
                    <div className="pricing-options">
                        <article className="price-card">
                            <div className="price-card-top">
                                <span>01 / START HERE</span>
                                <span className="price-symbol">↗</span>
                            </div>
                            <h3>Free</h3>
                            <div className="price-amount">
                                €0<span> / forever</span>
                            </div>
                            <p>A no-pressure way to explore your creator toolkit.</p>
                            <ul>
                                <li>Monthly credit allowance</li>
                                <li>Access to available tools</li>
                                <li>Standard support</li>
                            </ul>
                            <a className="button button-dark button-full" href="#">
                                Create free account <span>↗</span>
                            </a>
                        </article>
                        <article className="price-card price-card-dark">
                            <div className="price-card-top">
                                <span>02 / TOP UP</span>
                                <span className="price-symbol">✳</span>
                            </div>
                            <span className="price-label">ONE-TIME PURCHASE</span>
                            <h3>Credit Pack</h3>
                            <div className="price-amount">
                                €—<span> / once</span>
                            </div>
                            <p>More room to experiment, create and keep moving.</p>
                            <ul>
                                <li>One-time credit purchase</li>
                                <li>Credits that don&apos;t expire*</li>
                                <li>Priority support*</li>
                            </ul>
                            <a className="button button-lime button-full" href="#">
                                Explore credit packs <span>↗</span>
                            </a>
                            <small className="price-footnote">*Confirm current plan details before publishing.</small>
                        </article>
                    </div>
                </section>

                {/* FINAL CTA */}
                <section className="final-cta">
                    <div className="cta-pattern">✳　↗　✳　↗　✳</div>
                    <div className="cta-content">
                        <div className="eyebrow">
                            <span className="eyebrow-line" /> YOUR NEXT IDEA IS WAITING
                        </div>
                        <h2>
                            Ready when
                            <br />
                            <em>you are.</em>
                        </h2>
                        <p>Make your next post a little less guesswork and a lot more you.</p>
                        <a className="button button-dark" href="#">
                            Get started for free <span>↗</span>
                        </a>
                    </div>
                    <div className="cta-side-note">
                        DON&apos;T JUST
                        <br />
                        SCROLL. CREATE.
                    </div>
                </section>
            </main>

            <footer className="site-footer">
                <div className="footer-main">
                    <Brand footer />
                    <p>
                        Tools for people
                        <br />
                        who make things happen.
                    </p>
                    <div className="footer-links">
                        <div>
                            <b>EXPLORE</b>
                            <a href="#tools">Tools</a>
                            <a href="#discover">Discover</a>
                            <a href="#library">Viral Library</a>
                        </div>
                        <div>
                            <b>VIRALHIGHLIGHT</b>
                            <a href="#pricing">Pricing</a>
                            <a href="#">About</a>
                            <a href="#">Contact</a>
                        </div>
                        <div>
                            <b>FOLLOW ALONG</b>
                            <a href="#">Instagram ↗</a>
                            <a href="#">TikTok ↗</a>
                            <a href="#">YouTube ↗</a>
                        </div>
                    </div>
                </div>
                <div className="footer-bottom">
                    <span>© 2026 VIRALHIGHLIGHT</span>
                    <span>MADE FOR THE CREATOR IN YOU ✳</span>
                    <div>
                        <a href="#">Privacy</a>
                        <a href="#">Terms</a>
                        <a href="#">EN / ES</a>
                    </div>
                </div>
            </footer>
        </div>
    )
}
