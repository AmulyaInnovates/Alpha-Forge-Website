import ScrollReveal from '../components/ScrollReveal'
import { Mail, MapPin, MessageCircle, Linkedin, Send } from 'lucide-react'

const faqs = [
  { q: 'Is Alpha Forge free to join?', a: 'Yes! Membership is completely free. Some events may have a small registration fee.' },
  { q: 'Who can join?', a: 'Any student or young professional interested in technology, regardless of their background or experience level.' },
  { q: 'How do I participate in hackathons?', a: 'Register for upcoming events on our Events page. Teams are formed during the event or you can come with your own team.' },
  { q: 'Do you offer mentorship?', a: 'Yes, we connect students with industry mentors through our mentorship program.' },
  { q: 'How can my company partner with Alpha Forge?', a: 'Visit our Sponsors page or contact us directly. We offer various partnership packages.' },
]

export default function Contact() {
  return (
    <div className="pt-24 pb-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <h1 className="font-display font-bold text-4xl sm:text-5xl text-center">
            Get in <span className="text-forge-accent">Touch</span>
          </h1>
          <p className="mt-6 text-forge-muted text-center max-w-xl mx-auto">
            Have a question, suggestion, or want to partner? We'd love to hear from you.
          </p>
        </ScrollReveal>

        <div className="mt-16 grid md:grid-cols-2 gap-12">
          {/* Local contact options */}
          <ScrollReveal>
            <div className="rounded-2xl border border-forge-border bg-forge-surface p-4 overflow-hidden">
              <div className="rounded-xl border border-dashed border-forge-border p-6">
                <h2 className="font-display font-semibold text-xl text-forge-text">Contact us locally</h2>
                <p className="mt-3 text-sm text-forge-muted leading-relaxed">
                  Reach us by email or through the community links below.
                </p>

                <div className="mt-6 space-y-3">
                  <a
                    href="mailto:events@alpha-forge.dev?subject=Alpha%20Forge%20Contact"
                    className="btn-forge btn-forge-primary w-full"
                  >
                    <Send size={16} />
                    Email the team
                  </a>
                  <a
                    href="https://chat.whatsapp.com/JRZ1FLhxZ1I6ACicIx06Jr"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-forge btn-forge-outline w-full"
                  >
                    <MessageCircle size={16} />
                    Join WhatsApp community
                  </a>
                  <a
                    href="https://www.linkedin.com/company/alpha-forge26"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-forge btn-forge-outline w-full"
                  >
                    <Linkedin size={16} />
                    Follow on LinkedIn
                  </a>
                </div>
              </div>
            </div>
          </ScrollReveal>

          {/* Info + FAQ */}
          <div className="space-y-8">
            <ScrollReveal>
              <div className="space-y-4">
                <div className="flex items-center gap-3 text-forge-muted">
                  <Mail size={18} className="text-forge-accent" />
                  <span>events@alpha-forge.dev</span>
                </div>
                <div className="flex items-center gap-3 text-forge-muted">
                  <MapPin size={18} className="text-forge-accent" />
                  <span>India (Online + Offline Events)</span>
                </div>
              </div>
            </ScrollReveal>

            <ScrollReveal>
              <h2 className="font-display font-semibold text-xl text-forge-text">FAQ</h2>
              <div className="mt-4 space-y-4">
                {faqs.map((f, i) => (
                  <div key={i} className="p-4 rounded-xl border border-forge-border bg-forge-surface">
                    <p className="font-medium text-forge-text text-sm">{f.q}</p>
                    <p className="mt-1 text-forge-muted text-sm leading-relaxed">{f.a}</p>
                  </div>
                ))}
              </div>
            </ScrollReveal>
          </div>
        </div>
      </div>
    </div>
  )
}
