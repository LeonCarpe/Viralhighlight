import type { ReactNode } from 'react'
import Image from 'next/image'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'

interface AuthShellProps {
    eyebrow: string
    title: string
    subtitle: string
    image: { src: string; width: number; height: number }
    children: ReactNode
}

export default function AuthShell({ eyebrow, title, subtitle, image, children }: AuthShellProps) {
    return (
        <div className="flex min-h-screen flex-col bg-[#f1eee7]">
            <Navbar />
            <main className="grid flex-grow lg:grid-cols-2" id="main-content">
                <section className="relative hidden overflow-hidden bg-zinc-900 text-zinc-50 lg:flex lg:flex-col lg:justify-between lg:p-16">
                    <div>
                        <p className="ed-eyebrow text-zinc-300">{eyebrow}</p>
                        <h1 className="mt-8 max-w-md font-display text-6xl font-bold leading-[0.88] tracking-[-0.08em] xl:text-7xl">
                            {title}
                        </h1>
                        <p className="mt-6 max-w-sm text-sm leading-relaxed text-zinc-400">{subtitle}</p>
                    </div>
                    <div className="relative mt-12 h-64" aria-hidden="true">
                        <div className="absolute bottom-0 left-6 h-52 w-72 rotate-3 bg-accent-500" />
                        <div className="absolute bottom-4 left-0 h-52 w-72 -rotate-3 overflow-hidden border-[6px] border-zinc-900 shadow-[8px_10px_0_rgba(0,0,0,0.3)]">
                            <Image
                                src={image.src}
                                alt=""
                                width={image.width}
                                height={image.height}
                                className="h-full w-full object-cover"
                                priority
                            />
                        </div>
                        <span className="absolute -top-2 left-64 rotate-12 text-6xl text-brand-300">✳</span>
                    </div>
                </section>

                <section className="flex items-center justify-center px-4 py-16 sm:px-6">
                    <div className="ed-panel w-full max-w-md space-y-8 p-8 sm:p-10">
                        <div className="lg:hidden">
                            <p className="ed-eyebrow text-zinc-900">{eyebrow}</p>
                            <h1 className="mt-5 font-display text-4xl font-bold leading-[0.92] tracking-[-0.07em] text-zinc-900">
                                {title}
                            </h1>
                            <p className="mt-3 text-sm text-zinc-600">{subtitle}</p>
                        </div>
                        {children}
                    </div>
                </section>
            </main>
            <Footer />
        </div>
    )
}
