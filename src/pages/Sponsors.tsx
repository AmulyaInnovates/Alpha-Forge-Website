import ScrollReveal from '../components/ScrollReveal'
import { Eye, Users, Code2, Megaphone, Download } from 'lucide-react'

const packages = [
  { name: 'Title Sponsor', price: '₹5,00,000+', benefits: ['Logo on all materials', 'Main stage branding', 'Dedicated booth', 'Social media features', 'Direct hiring access'], highlight: true },
  { name: 'Gold', price: '₹2,00,000+', benefits: ['Logo on website', 'Stage mentions', 'Booth space', 'Social media features'], highlight: false },
  { name: 'Silver', price: '₹50,000+', benefits: ['Logo on website', 'Social media mentions', 'Event newsletter'], highlight: false },
  { name: 'Community Partner', price: 'In-Kind', benefits: ['Logo on website', 'Community shoutout', 'Event presence'], highlight: false },
]

const benefits = [
  { icon: Eye, title: 'Brand Visibility', desc: 'Your brand in front of 400+ student developers and 2,000+ event participants.' },
  { icon: Users, title: 'Student Outreach', desc: 'Direct access to India\'s brightest student talent.' },
  { icon: Code2, title: 'Developer Engagement', desc: 'Sponsor hackathons, workshops, and challenges around your products.' },
  { icon: Megaphone, title: 'Hiring Pipeline', desc: 'Build relationships with future engineers and designers.' },
]

export default function Sponsors() {
  return (
    <div className="pt-24 pb-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <h1 className="font-display font-bold text-4xl sm:text-5xl text-center">
            Sponsor <span className="text-forge-accent">Alpha Forge</span>
          </h1>
          <p className="mt-6 text-forge-muted text-center max-w-2xl mx-auto text-lg">
            Partner with India's fastest-growing student innovation ecosystem. Your sponsorship fuels the next generation of builders.
          </p>
        </ScrollReveal>

        {/* Benefits */}
        <div className="mt-16 grid sm:grid-cols-2 lg:grid-cols-4 gap-6 stagger">
          {benefits.map((b) => (
            <ScrollReveal key={b.title}>
              <div className="rounded-2xl border border-forge-border bg-forge-surface p-6 hover:border-forge-accent/50 transition-all h-full">
                <b.icon className="text-forge-accent mb-4" size={24} />
                <h3 className="font-display font-semibold text-forge-text">{b.title}</h3>
                <p className="mt-2 text-sm text-forge-muted">{b.desc}</p>
              </div>
            </ScrollReveal>
          ))}
        </div>

        {/* Packages */}
        <div className="mt-20">
          <ScrollReveal>
            <h2 className="font-display font-bold text-3xl text-center">
              Sponsorship <span className="text-forge-accent">Packages</span>
            </h2>
          </ScrollReveal>
          <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-6 stagger">
            {packages.map((pkg) => (
              <ScrollReveal key={pkg.name}>
                <div className={`rounded-2xl border p-6 h-full flex flex-col ${pkg.highlight ? 'border-forge-accent bg-forge-accent/5' : 'border-forge-border bg-forge-surface'}`}>
                  <h3 className="font-display font-semibold text-lg text-forge-text">{pkg.name}</h3>
                  <p className="mt-1 font-mono text-forge-accent text-sm">{pkg.price}</p>
                  <ul className="mt-4 space-y-2 flex-1">
                    {pkg.benefits.map((b) => (
                      <li key={b} className="flex items-start gap-2 text-sm text-forge-muted">
                        <span className="text-forge-accent mt-0.5">✓</span> {b}
                      </li>
                    ))}
                  </ul>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>

        {/* CTA */}
        <ScrollReveal>
          <div className="mt-16 p-8 rounded-2xl bg-forge-accent/10 border border-forge-accent/20 text-center">
            <h3 className="font-display font-semibold text-xl text-forge-text">Ready to partner?</h3>
            <p className="mt-2 text-forge-muted">Download our sponsorship deck or reach out directly.</p>
            <div className="mt-6 flex flex-col sm:flex-row gap-4 justify-center">
              <button className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-forge-accent text-white font-display font-semibold hover:bg-forge-accent-hover transition-all">
                <Download size={18} /> Download Sponsorship Deck
              </button>
              <a href="#/contact" className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl border border-forge-border text-forge-text font-display font-semibold hover:border-forge-accent hover:text-forge-accent transition-all">
                Contact Us
              </a>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </div>
  )
}
