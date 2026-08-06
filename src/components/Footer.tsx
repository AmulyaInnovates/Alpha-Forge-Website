import { Link } from 'react-router-dom'
import { MessageCircle, Linkedin, Mail } from 'lucide-react'

const footerLinks = {
  Community: [
    { label: 'Events', to: '/events' },
    { label: 'Join Us', to: '/community' },
    { label: 'Sponsors', to: '/sponsors' },
  ],
  Connect: [
    { label: 'Contact', to: '/contact' },
  ],
}

const socials = [
  { icon: MessageCircle, href: 'https://chat.whatsapp.com/JRZ1FLhxZ1I6ACicIx06Jr', label: 'WhatsApp' },
  { icon: Linkedin, href: 'https://www.linkedin.com/company/alpha-forge26', label: 'LinkedIn' },
  { icon: Mail, href: 'mailto:events@alpha-forge.dev', label: 'Email' },
]

export default function Footer() {
  return (
    <footer className="border-t border-forge-border bg-forge-surface/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-8">
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="flex items-center gap-2">
              <img src="/logo.jpeg" alt="Alpha Forge" className="h-8 w-auto rounded" />
            </Link>
            <p className="mt-4 text-sm text-forge-muted leading-relaxed">
              India's next generation of builders. Learn, build, and innovate together.
            </p>
            <div className="flex gap-4 mt-6">
              {socials.map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-forge-muted hover:text-forge-accent transition-colors"
                  aria-label={label}
                >
                  <Icon size={18} />
                </a>
              ))}
            </div>
          </div>

          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <h4 className="font-display font-semibold text-sm text-forge-text mb-4">{title}</h4>
              <ul className="space-y-3">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="text-sm text-forge-muted hover:text-forge-accent transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 pt-8 border-t border-forge-border flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-xs text-forge-muted">
            © 2026 Alpha Forge. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}
