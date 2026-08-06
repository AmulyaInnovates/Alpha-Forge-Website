import ScrollReveal from '../components/ScrollReveal'
import { Network, BookOpen, Briefcase, Trophy, Users, MessageCircle, ArrowRight } from 'lucide-react'

const benefits = [
  { icon: Network, title: 'Networking', desc: 'Connect with founders, engineers, and fellow builders across India.' },
  { icon: BookOpen, title: 'Learning', desc: 'Access workshops, webinars, and learning resources on cutting-edge tech.' },
  { icon: Briefcase, title: 'Career Growth', desc: 'Exclusive internship and job opportunities with partner companies.' },
  { icon: Trophy, title: 'Hackathons', desc: 'Compete in national-level hackathons with prizes and recognition.' },
  { icon: Users, title: 'Mentorship', desc: 'Get guided by industry professionals and experienced developers.' },
  { icon: MessageCircle, title: 'Community', desc: 'Join a vibrant community of builders on WhatsApp and LinkedIn.' },
]

export default function Community() {
  return (
    <div className="pt-24 pb-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <h1 className="font-display font-bold text-4xl sm:text-5xl text-center">
            Join the <span className="text-forge-accent">Community</span>
          </h1>
          <p className="mt-6 text-forge-muted text-center max-w-2xl mx-auto text-lg leading-relaxed">
            Alpha Forge is more than a community — it's an ecosystem. Learn, build, connect, and grow with 400+ student builders across India.
          </p>
        </ScrollReveal>

        <div className="mt-16 grid sm:grid-cols-2 lg:grid-cols-3 gap-6 stagger">
          {benefits.map((b) => (
            <ScrollReveal key={b.title}>
              <div className="rounded-2xl border border-forge-border bg-forge-surface p-6 hover:border-forge-accent/50 transition-all h-full">
                <b.icon className="text-forge-accent mb-4" size={24} />
                <h3 className="font-display font-semibold text-lg text-forge-text">{b.title}</h3>
                <p className="mt-2 text-sm text-forge-muted leading-relaxed">{b.desc}</p>
              </div>
            </ScrollReveal>
          ))}
        </div>

        <ScrollReveal>
          <div className="mt-16 rounded-2xl border border-forge-border bg-forge-surface p-8 text-center">
            <h2 className="font-display font-semibold text-2xl text-forge-text">Ready to join?</h2>
            <p className="mt-3 text-forge-muted">Be part of India's fastest-growing student tech community.</p>
            <div className="mt-6 flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="https://chat.whatsapp.com/JRZ1FLhxZ1I6ACicIx06Jr"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-forge-accent text-forge-bg font-display font-semibold hover:bg-forge-accent-hover transition-all"
              >
                Join WhatsApp Community <ArrowRight size={18} />
              </a>
              <a
                href="https://www.linkedin.com/company/alpha-forge26"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl border border-forge-border text-forge-text font-display font-semibold hover:border-forge-accent hover:text-forge-accent transition-all"
              >
                Follow on LinkedIn
              </a>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </div>
  )
}
