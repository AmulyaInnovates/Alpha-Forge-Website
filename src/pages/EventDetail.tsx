import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import ScrollReveal from '../components/ScrollReveal'
import { Calendar, MapPin, ArrowLeft, Clock, Trophy, Users, FileText } from 'lucide-react'
import { getEventBySlug, type EventRecord } from '../data/events'

type DetailedEvent = EventRecord & {
  agenda: string[]
  prizes: string[]
  rules: string[]
  faq: { q: string; a: string }[]
}

const fallback: DetailedEvent = {
  slug: 'unknown',
  title: 'Event Details',
  date: 'TBA',
  startDate: '1970-01-01',
  endDate: '1970-01-01',
  time: '',
  venue: 'TBA',
  tag: 'Event',
  description: 'Event details coming soon. Stay tuned for updates.',
  status: 'past',
  agenda: [],
  prizes: [],
  rules: [],
  faq: [],
}

export default function EventDetail() {
  const { slug } = useParams()
  const [event, setEvent] = useState<DetailedEvent>({
    ...(getEventBySlug(slug || '') || fallback),
    title: getEventBySlug(slug || '')?.title || slug?.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase()) || 'Event',
    agenda: [],
    prizes: [],
    rules: [],
    faq: [],
  })

  useEffect(() => {
    let alive = true

    async function loadEvent() {
      if (!slug) {
        return
      }

      try {
        const response = await fetch(`/api/events/${slug}`)
        if (!response.ok) {
          return
        }

        const payload: { event: DetailedEvent } = await response.json()
        if (alive) {
          setEvent({
            ...fallback,
            ...payload.event,
            agenda: payload.event.agenda ?? [],
            prizes: payload.event.prizes ?? [],
            rules: payload.event.rules ?? [],
            faq: payload.event.faq ?? [],
          })
        }
      } catch {
        // Keep fallback content when the API is unavailable.
      }
    }

    loadEvent()

    return () => {
      alive = false
    }
  }, [slug])

  return (
    <div className="pt-24 pb-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/events" className="inline-flex items-center gap-1 text-sm text-forge-muted hover:text-forge-accent transition-colors mb-8">
          <ArrowLeft size={14} /> Back to Events
        </Link>

        <ScrollReveal>
          <span className="inline-block px-3 py-1 text-xs font-mono font-medium rounded-full bg-forge-accent/10 text-forge-accent mb-4">
            {event.tag}
          </span>
          <h1 className="font-display font-bold text-4xl sm:text-5xl text-forge-text">{event.title}</h1>
          <div className="mt-4 flex flex-wrap gap-4 text-sm text-forge-muted">
            <span className="flex items-center gap-1"><Calendar size={14} /> {event.date}</span>
            <span className="flex items-center gap-1"><MapPin size={14} /> {event.venue}</span>
          </div>
          <p className="mt-6 text-forge-muted leading-relaxed text-lg">{event.description}</p>
        </ScrollReveal>

        <div className="mt-12 space-y-12">
          {event.agenda.length > 0 && (
            <ScrollReveal>
              <h2 className="font-display font-semibold text-2xl text-forge-text flex items-center gap-2">
                <Clock size={20} className="text-forge-accent" /> Agenda
              </h2>
              <div className="mt-4 space-y-3">
                {event.agenda.map((item, i) => (
                  <div key={i} className="flex items-start gap-3 text-forge-muted">
                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-forge-accent/10 flex items-center justify-center text-xs font-mono text-forge-accent">{i + 1}</span>
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </ScrollReveal>
          )}

          {event.prizes.length > 0 && (
            <ScrollReveal>
              <h2 className="font-display font-semibold text-2xl text-forge-text flex items-center gap-2">
                <Trophy size={20} className="text-forge-accent" /> Prizes
              </h2>
              <div className="mt-4 space-y-3">
                {event.prizes.map((p, i) => (
                  <div key={i} className="p-4 rounded-xl border border-forge-border bg-forge-surface text-forge-muted">{p}</div>
                ))}
              </div>
            </ScrollReveal>
          )}

          {event.rules.length > 0 && (
            <ScrollReveal>
              <h2 className="font-display font-semibold text-2xl text-forge-text flex items-center gap-2">
                <FileText size={20} className="text-forge-accent" /> Rules
              </h2>
              <ul className="mt-4 space-y-2">
                {event.rules.map((r, i) => (
                  <li key={i} className="flex items-start gap-2 text-forge-muted">
                    <span className="text-forge-accent mt-1">→</span> {r}
                  </li>
                ))}
              </ul>
            </ScrollReveal>
          )}

          {event.faq.length > 0 && (
            <ScrollReveal>
              <h2 className="font-display font-semibold text-2xl text-forge-text">FAQ</h2>
              <div className="mt-4 space-y-4">
                {event.faq.map((f, i) => (
                  <div key={i}>
                    <p className="font-medium text-forge-text">{f.q}</p>
                    <p className="mt-1 text-forge-muted">{f.a}</p>
                  </div>
                ))}
              </div>
            </ScrollReveal>
          )}
        </div>

        <ScrollReveal>
          <div className="mt-12 p-8 rounded-2xl bg-forge-accent/10 border border-forge-accent/20 text-center">
            <h3 className="font-display font-semibold text-xl text-forge-text">Ready to register?</h3>
            <p className="mt-2 text-forge-muted">Spots are limited. Secure your place now.</p>
            <button className="mt-6 px-8 py-3 rounded-xl bg-forge-accent text-white font-display font-semibold hover:bg-forge-accent-hover transition-all">
              Register Now
            </button>
          </div>
        </ScrollReveal>
      </div>
    </div>
  )
}
