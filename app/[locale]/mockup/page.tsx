'use client'

import { ArrowRight, BarChart3, Zap, Video, Star } from 'lucide-react'

export default function MockupPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-50">
      {/* Floating Navbar */}
      <nav className="fixed top-4 left-4 right-4 mx-auto max-w-6xl z-50 flex items-center justify-between backdrop-blur-md bg-white/80 border border-white/20 rounded-lg px-6 py-3 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-br from-brand-600 to-accent-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">V</div>
          <span className="font-semibold text-slate-900">ViralHighlight</span>
        </div>
        <div className="hidden md:flex gap-8 text-sm font-medium">
          <a href="#" className="text-slate-600 hover:text-brand-600 transition">Features</a>
          <a href="#" className="text-slate-600 hover:text-brand-600 transition">Pricing</a>
          <a href="#" className="text-slate-600 hover:text-brand-600 transition">Blog</a>
        </div>
        <button className="bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 rounded-lg font-medium transition text-sm">
          Sign In
        </button>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-brand-600 to-accent-600 bg-clip-text text-transparent mb-6 leading-tight">
              Viral Content Analysis
            </h1>
            <p className="text-xl text-slate-600 mb-8 max-w-2xl mx-auto leading-relaxed">
              Detect viral hooks, analyze trends, and generate engaging scripts powered by AI. No fluff. Real data-driven insights.
            </p>
            <div className="flex gap-4 justify-center flex-wrap">
              <button className="bg-brand-600 hover:bg-brand-700 text-white px-8 py-3 rounded-lg font-semibold flex items-center gap-2 transition transform hover:scale-105">
                Analyze Free <ArrowRight size={20} />
              </button>
              <button className="backdrop-blur-md bg-white/40 hover:bg-white/60 border border-white/20 text-slate-900 px-8 py-3 rounded-lg font-semibold transition">
                Watch Demo
              </button>
            </div>
          </div>

          {/* Hero Card (Glassmorphic) */}
          <div className="backdrop-blur-xl bg-white/40 border border-white/20 rounded-2xl p-8 shadow-2xl max-w-4xl mx-auto">
            <div className="grid grid-cols-3 gap-6 text-center">
              <div>
                <div className="text-3xl font-bold text-brand-600 mb-2">12K+</div>
                <div className="text-sm text-slate-600">Content Analyzed</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-accent-600 mb-2">94%</div>
                <div className="text-sm text-slate-600">Hook Accuracy</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-brand-600 mb-2">50%+</div>
                <div className="text-sm text-slate-600">Avg. Reach Increase</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-gradient-to-b from-transparent via-blue-50/50 to-transparent">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-16 text-slate-900">Powerful Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: BarChart3, title: 'Hook Detection', desc: 'AI identifies viral patterns in TikTok, Instagram, YouTube content' },
              { icon: Zap, title: 'Trend Radar', desc: 'Real-time trending topics and emerging content patterns' },
              { icon: Video, title: 'Script Generator', desc: 'Generate engaging scripts based on viral data and your niche' },
            ].map((feature, i) => (
              <div key={i} className="backdrop-blur-lg bg-white/50 hover:bg-white/70 border border-white/30 rounded-xl p-6 transition transform hover:scale-105 hover:shadow-xl cursor-pointer">
                <feature.icon className="w-8 h-8 text-brand-600 mb-4" />
                <h3 className="text-lg font-semibold text-slate-900 mb-2">{feature.title}</h3>
                <p className="text-sm text-slate-600">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Social Proof / Testimonials */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-16 text-slate-900">Trusted by Creators</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              { name: 'Alex Chen', role: 'TikTok Creator', content: 'Went from 50K to 500K followers using ViralHighlight insights.', rating: 5 },
              { name: 'Maria Garcia', role: 'Content Manager', content: 'The hook detection saved us hours of manual analysis every week.', rating: 5 },
            ].map((testimonial, i) => (
              <div key={i} className="backdrop-blur-lg bg-white/50 border border-white/30 rounded-xl p-6">
                <div className="flex gap-1 mb-3">
                  {[...Array(testimonial.rating)].map((_, j) => (
                    <Star key={j} size={16} className="fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-slate-700 mb-4 italic">"{testimonial.content}"</p>
                <div>
                  <p className="font-semibold text-slate-900">{testimonial.name}</p>
                  <p className="text-sm text-slate-600">{testimonial.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20 px-4 bg-gradient-to-b from-transparent via-orange-50/30 to-transparent">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-16 text-slate-900">Simple Pricing</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl mx-auto">
            {[
              { name: 'Free', price: '$0', features: ['100 analyses/month', 'Basic hooks', 'Limited scripts'] },
              { name: 'Pro', price: '$29', features: ['Unlimited analyses', 'Advanced hooks', 'AI scripts', 'Priority support'], highlight: true },
            ].map((plan, i) => (
              <div key={i} className={`backdrop-blur-lg rounded-xl p-8 transition transform hover:scale-105 ${
                plan.highlight
                  ? 'bg-gradient-to-br from-brand-50 to-accent-50 border-2 border-brand-300 shadow-xl'
                  : 'bg-white/50 border border-white/30'
              }`}>
                <h3 className="text-2xl font-bold text-slate-900 mb-2">{plan.name}</h3>
                <p className="text-4xl font-bold text-brand-600 mb-6">{plan.price}<span className="text-lg text-slate-600">/mo</span></p>
                <ul className="space-y-2 mb-6">
                  {plan.features.map((feature, j) => (
                    <li key={j} className="text-slate-700 flex items-center gap-2">
                      <div className="w-2 h-2 bg-accent-600 rounded-full" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <button className={`w-full py-2 rounded-lg font-semibold transition ${
                  plan.highlight
                    ? 'bg-brand-600 hover:bg-brand-700 text-white'
                    : 'bg-white/30 hover:bg-white/50 text-slate-900'
                }`}>
                  Get Started
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto backdrop-blur-xl bg-gradient-to-r from-brand-600 to-accent-600 rounded-2xl p-12 text-center shadow-2xl">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">Ready to Go Viral?</h2>
          <p className="text-lg text-white/90 mb-8">Start analyzing your content for free today. No credit card required.</p>
          <button className="bg-white hover:bg-slate-50 text-brand-600 px-8 py-3 rounded-lg font-bold transition transform hover:scale-105">
            Start Free Analysis →
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/20 py-8 px-4 backdrop-blur-sm bg-white/40">
        <div className="max-w-6xl mx-auto text-center text-slate-600 text-sm">
          <p>© 2026 ViralHighlight. Design by v2.0 mockup.</p>
        </div>
      </footer>
    </div>
  )
}
