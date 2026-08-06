import ScrollReveal from '../components/ScrollReveal'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

const communities = [
  '.xyz Domains',
  'CodeCrafters',
  'unStop',
  'DETOX',
  'FalconSphere',
  'TWS',
  'TriCode',
]

export default function Partners() {
  return (
    <div className="pt-24 pb-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <h1 className="font-display font-bold text-4xl sm:text-5xl text-center">
            Our <span className="text-forge-accent">Collaborations</span>
          </h1>
          <p className="mt-6 text-forge-muted text-center max-w-2xl mx-auto text-lg">
            We collaborate with communities and organizations that share our vision of empowering student builders.
          </p>
        </ScrollReveal>

        {/* Community names — text only */}
        <ScrollReveal>
          <div className="mt-16 flex flex-wrap justify-center gap-4">
            {communities.map((name) => (
              <div
                key={name}
                className="px-8 py-5 rounded-2xl border border-forge-border bg-forge-surface hover:border-forge-accent/50 transition-all"
              >
                <span className="font-display font-semibold text-lg text-forge-text">{name}</span>
              </div>
            ))}
          </div>
        </ScrollReveal>

        <ScrollReveal>
          <div className="mt-16 text-center">
            <h2 className="font-display font-semibold text-2xl text-forge-text">Why collaborate with Alpha Forge?</h2>
            <p className="mt-4 text-forge-muted max-w-xl mx-auto">
              Access 400+ student developers. Build brand visibility. Find talent. Shape the next generation of builders.
            </p>
            <Link to="/sponsors" className="mt-6 inline-flex items-center gap-2 text-forge-accent font-medium hover:gap-3 transition-all">
              Become a Partner <ArrowRight size={16} />
            </Link>
          </div>
        </ScrollReveal>
      </div>
    </div>
  )
}
