import { useEffect, useMemo, useState } from 'react'
import ScrollReveal from '../components/ScrollReveal'
import { Calendar, MapPin, ExternalLink } from 'lucide-react'
import { getEvents, type EventRecord, type EventStatus } from '../data/events'

type EventsTab = EventStatus | 'all' | 'partnered'

const tabs: { label: string; value: EventsTab }[] = [
  { label: 'All', value: 'all' },
  { label: 'Upcoming', value: 'upcoming' },
  { label: 'Ongoing', value: 'ongoing' },
  { label: 'Past', value: 'past' },
  { label: 'Partnered Events', value: 'partnered' },
]

const statusStyles: Record<EventStatus, { dot: string; badge: string }> = {
  upcoming: { dot: 'bg-green-400', badge: 'bg-green-500/10 text-green-400' },
  ongoing: { dot: 'bg-forge-flame animate-pulse', badge: 'bg-forge-flame/10 text-forge-flame' },
  past: { dot: 'bg-forge-muted', badge: 'bg-forge-muted/10 text-forge-muted' },
}

const tagColors: Record<string, string> = {
  'Hackathon': 'bg-forge-accent/10 text-forge-accent',
  'Workshop': 'bg-blue-500/10 text-blue-400',
  'AI': 'bg-blue-500/10 text-blue-400',
  'Tech Sessions': 'bg-purple-500/10 text-purple-400',
  'Challenges': 'bg-green-500/10 text-green-400',
  'Community': 'bg-forge-flame/10 text-forge-flame',
  'Collaboration': 'bg-yellow-500/10 text-yellow-400',
}

export default function Events() {
  const [activeTab, setActiveTab] = useState<EventsTab>('all')
  const [events, setEvents] = useState<EventRecord[]>(() => getEvents())
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let alive = true

    async function loadEvents() {
      try {
        setLoading(true)

        const response = await fetch('/api/events')
        if (!response.ok) {
          throw new Error(`Failed to load events (${response.status})`)
        }

        const payload: { events: EventRecord[] } = await response.json()
        if (alive) {
          setEvents(payload.events)
        }
      } catch (err) {
        console.warn(err)
      } finally {
        if (alive) {
          setLoading(false)
        }
      }
    }

    loadEvents()

    return () => {
      alive = false
    }
  }, [])

  const filtered = useMemo(() => {
    if (activeTab === 'all') {
      return events.filter((e) => !e.isPartnered)
    }

    if (activeTab === 'partnered') {
      return events.filter((e) => e.isPartnered)
    }

    return events.filter((e) => e.status === activeTab && !e.isPartnered)
  }, [activeTab, events])

  const counts = useMemo(() => ({
    all: events.filter((e) => !e.isPartnered).length,
    upcoming: events.filter((e) => e.status === 'upcoming' && !e.isPartnered).length,
    ongoing: events.filter((e) => e.status === 'ongoing' && !e.isPartnered).length,
    past: events.filter((e) => e.status === 'past' && !e.isPartnered).length,
    partnered: events.filter((e) => e.isPartnered).length,
  }), [events])

  return (
    <div className="pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <h1 className="font-display font-bold text-4xl sm:text-5xl text-center">
            <span className="text-forge-accent">Events</span>
          </h1>
          <p className="mt-4 text-forge-muted text-center max-w-xl mx-auto">
            Tech sessions, challenges, hackathons, and community events.
          </p>
        </ScrollReveal>

        {/* Tabs — counts auto-update from date logic */}
        <ScrollReveal delay={0.1}>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            {tabs.map((tab) => (
              <button
                key={tab.value}
                onClick={() => setActiveTab(tab.value)}
                className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  activeTab === tab.value
                    ? 'bg-forge-accent text-forge-bg'
                    : 'border border-forge-border text-forge-muted hover:border-forge-accent hover:text-forge-accent'
                }`}
              >
                {tab.label}
                {counts[tab.value] > 0 && (
                  <span className="ml-1.5 text-xs opacity-60">
                    ({counts[tab.value]})
                  </span>
                )}
              </button>
            ))}
          </div>
        </ScrollReveal>

        {/* Event Grid */}
        {loading && events.length === 0 && (
          <div className="mt-16 text-center text-forge-muted">
            Loading events from the backend...
          </div>
        )}

        <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-6 stagger">
          {filtered.map((event) => (
            <ScrollReveal key={event.slug}>
              <div className={`rounded-2xl border bg-forge-surface p-6 hover:border-forge-accent/50 transition-all hover:-translate-y-1 h-full flex flex-col ${
                event.status === 'upcoming' || event.status === 'ongoing'
                  ? 'border-forge-accent/30 ring-1 ring-forge-accent/10'
                  : 'border-forge-border'
              }`}>
                <div className="flex flex-wrap items-center gap-2 mb-4">
                  <span className={`inline-block px-3 py-1 text-xs font-mono font-medium rounded-full whitespace-nowrap ${tagColors[event.tag] || 'bg-forge-surface text-forge-muted'}`}>
                    {event.tag}
                  </span>
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-mono rounded-full whitespace-nowrap ${statusStyles[event.status].badge}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${statusStyles[event.status].dot}`} />
                    {event.status}
                  </span>
                  {event.collaboration && (
                    <span className="inline-block px-2 py-0.5 text-xs font-mono rounded-full bg-yellow-500/10 text-yellow-400 whitespace-nowrap">
                      × {event.collaboration}
                    </span>
                  )}
                  {event.isPartnered && (
                    <span className="inline-block px-2 py-0.5 text-xs font-mono rounded-full bg-blue-500/10 text-blue-300 whitespace-nowrap">
                      partnered
                    </span>
                  )}
                </div>
                <h3 className="font-display font-semibold text-lg text-forge-text">{event.title}</h3>
                <div className="mt-2 flex items-center gap-4 text-sm text-forge-muted font-mono">
                  <span className="flex items-center gap-1"><Calendar size={14} /> {event.date}{event.time ? `, ${event.time}` : ''}</span>
                </div>
                <div className="mt-1 flex items-center gap-1 text-sm text-forge-muted">
                  <MapPin size={14} /> {event.venue}
                </div>
                <p className="mt-3 text-sm text-forge-muted leading-relaxed flex-1">{event.description}</p>

                {/* Action buttons */}
                <div className="mt-4 flex flex-wrap gap-2">
                  {event.registerLink && (
                    <a
                      href={event.registerLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-4 py-2 text-sm font-medium rounded-lg bg-forge-accent text-forge-bg hover:bg-forge-accent-hover transition-all"
                    >
                      Register <ExternalLink size={14} />
                    </a>
                  )}
                  {event.whatsappLink && (
                    <a
                      href={event.whatsappLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-4 py-2 text-sm font-medium rounded-lg border border-forge-border text-forge-muted hover:border-forge-accent hover:text-forge-accent transition-all"
                    >
                      WhatsApp
                    </a>
                  )}
                  {!event.registerLink && !event.whatsappLink && (
                    <span className="text-sm text-forge-muted">
                      {event.status === 'past' ? '✓ Completed' : 'Coming Soon'}
                    </span>
                  )}
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="mt-16 text-center">
            <p className="text-forge-muted text-lg">{activeTab === 'partnered' ? 'No partnered events right now.' : `No ${activeTab} events right now.`}</p>
          </div>
        )}
      </div>
    </div>
  )
}
