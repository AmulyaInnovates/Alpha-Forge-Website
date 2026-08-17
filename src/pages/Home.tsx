import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Zap, Users, Calendar, Trophy, BookOpen, Code2, ExternalLink, Bot, Cpu, ChevronDown } from 'lucide-react'
import Particles from '../components/Particles'
import ScrollReveal from '../components/ScrollReveal'
import ScrollBlur from '../components/ScrollBlur'
import { getEvents, type EventRecord } from '../data/events'

const stats = [
  { label: 'Events Hosted', value: '12+', icon: Calendar },
  { label: 'Workshops', value: '8+', icon: BookOpen },
  { label: 'Challenges', value: '3+', icon: Trophy },
  { label: 'Communities', value: '6+', icon: Users },
  { label: 'Tech Sessions', value: '8+', icon: Code2 },
  { label: 'Hackathons', value: '1+', icon: Zap },
]

const communityBenefits = [
  { title: 'Hackathons', desc: 'Compete in hackathons with prizes and recognition.' },
  { title: 'Mentorship', desc: 'Get guided by industry professionals and experienced developers.' },
  { title: 'Networking', desc: 'Connect with founders, engineers, and fellow builders.' },
  { title: 'Career Growth', desc: 'Access internships, jobs, and exclusive opportunities.' },
]

const tagColors: Record<string, string> = {
  'Hackathon': 'bg-forge-accent/10 text-forge-accent',
  'AI': 'bg-blue-500/10 text-blue-400',
  'Challenges': 'bg-green-500/10 text-green-400',
  'Collaboration': 'bg-yellow-500/10 text-yellow-400',
  'Tech Sessions': 'bg-purple-500/10 text-purple-400',
  'Community': 'bg-forge-flame/10 text-forge-flame',
}

export default function Home() {
  const [events, setEvents] = useState<EventRecord[]>(() => getEvents())

  useEffect(() => {
    let alive = true

    async function loadEvents() {
      try {
        const response = await fetch('/api/events')
        if (!response.ok) {
          throw new Error(`Failed to load events (${response.status})`)
        }

        const payload: { events: EventRecord[] } = await response.json()
        if (alive) {
          setEvents(payload.events)
        }
      } catch {
        // Keep the local fallback data when the API is unavailable.
      }
    }

    loadEvents()

    return () => {
      alive = false
    }
  }, [])

  const aethosEvent = events.find((event) => event.slug === 'aethos-hackathon')
  const robocraftEvent = events.find((event) => event.slug === 'robocraft-1')
  const pastHighlights = useMemo(
    () => events.filter((event) => event.status === 'past').map((event) => ({ title: event.title, date: event.date, tag: event.tag })),
    [events],
  )

  return (
    <>
      {/* Grain texture overlay for premium feel */}
      <div className="grain" />

      {/* Hero */}
      <section className="relative min-h-[85vh] sm:min-h-screen flex flex-col items-center justify-center overflow-hidden pt-20 pb-28 sm:pb-20">
        <Particles count={40} />
        <div className="relative z-10 max-w-5xl mx-auto px-5 sm:px-6 lg:px-8 text-center">
          <ScrollReveal variant="scale">
            <h1 className="font-display font-bold text-4xl sm:text-6xl md:text-7xl lg:text-8xl leading-none tracking-tight">
              <span className="text-forge-flame">Forge</span>{' '}
              <span className="text-forge-text">Your Future.</span>
            </h1>
          </ScrollReveal>
          <ScrollReveal delay={0.12} variant="up">
            <p className="mt-5 sm:mt-6 text-base sm:text-xl text-forge-muted max-w-2xl mx-auto leading-relaxed">
              Join India's next generation of builders through hackathons, workshops,
              AI, robotics, coding competitions, networking, and innovation.
            </p>
          </ScrollReveal>
          <ScrollReveal delay={0.24}>
            <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
              <a
                href="https://chat.whatsapp.com/JRZ1FLhxZ1I6ACicIx06Jr"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-forge btn-forge-primary"
              >
                Join Community <ArrowRight size={18} />
              </a>
              <Link
                to="/events"
                className="btn-forge btn-forge-outline"
              >
                Explore Events
              </Link>
            </div>
          </ScrollReveal>
        </div>

        {/* Scroll indicator */}
        <button
          onClick={() => {
            const nextSection = document.getElementById('explore')
            if (nextSection) {
              nextSection.scrollIntoView({ behavior: 'smooth' })
            }
          }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1.5 cursor-pointer opacity-75 hover:opacity-100 transition-opacity select-none group border-0 bg-transparent focus:outline-none"
          aria-label="Scroll down to content"
        >
          <span className="text-[10px] sm:text-xs font-mono font-bold tracking-[0.25em] text-forge-accent uppercase transition-all duration-300 group-hover:text-forge-accent-hover">
            Start Exploring
          </span>
          <ChevronDown
            className="w-5 h-5 text-forge-accent animate-bounce transition-all duration-300 group-hover:text-forge-accent-hover"
          />
        </button>
      </section>

      {/* Scroll Target */}
      <div id="explore" />

      {/* 🔥 Featured Events — auto-status from shared data */}
      {aethosEvent && aethosEvent.status !== 'past' && (
        <section className="py-8 sm:py-12">
          <div className="max-w-5xl mx-auto px-5 sm:px-6 lg:px-8">
            <ScrollReveal variant="right">
              <div className="relative rounded-3xl overflow-hidden border-2 border-forge-flame/40 bg-gradient-to-br from-forge-flame/10 via-forge-surface to-forge-accent/5 p-6 sm:p-10 md:p-12 card-shine">
                <div className="relative z-10">
                  <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="inline-block px-3 py-1 text-xs font-mono font-medium rounded-full bg-forge-flame/20 text-forge-flame whitespace-nowrap">
                        🚀 Our First Hackathon
                      </span>
                      <span className="inline-block px-3 py-1 text-xs font-mono font-medium rounded-full bg-yellow-500/10 text-yellow-400 whitespace-nowrap">
                        × TWS
                      </span>
                      <span className="inline-block px-3 py-1 text-xs font-mono font-medium rounded-full bg-forge-accent/10 text-forge-accent whitespace-nowrap">
                        September 2026
                      </span>
                    </div>

                    {/* Live indicator */}
                    <div className="flex items-center gap-2 self-start sm:self-auto">
                      <span className="w-2.5 h-2.5 rounded-full bg-forge-flame animate-pulse animate-duration-1000" />
                      <span className="text-xs font-mono font-medium text-forge-flame uppercase tracking-wider whitespace-nowrap">Registrations Open</span>
                    </div>
                  </div>

                  <h2 className="font-display font-bold text-4xl sm:text-5xl md:text-6xl">
                    <span className="text-forge-text">ÆTH</span>
                    <span className="text-forge-flame">ØS</span>
                  </h2>
                  <p className="mt-1 font-display text-lg text-forge-accent tracking-widest uppercase">Day Zero</p>

                  <p className="mt-4 text-forge-muted max-w-xl leading-relaxed text-lg">
                    {aethosEvent.description}
                  </p>

                  {/* Tags */}
                  <div className="mt-6 flex flex-wrap gap-3">
                    {['Reunite', 'Rebuild', 'Restore', 'Rise'].map((tag) => (
                      <span key={tag} className="px-3 py-1 text-xs font-mono font-medium rounded-full border border-forge-flame/30 text-forge-flame">
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row gap-3 sm:gap-4">
                    {aethosEvent.registerLink && (
                      <a
                        href={aethosEvent.registerLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-forge btn-forge-flame"
                      >
                        Register on UnStop <ExternalLink size={16} />
                      </a>
                    )}
                    {aethosEvent.whatsappLink && (
                      <a
                        href={aethosEvent.whatsappLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-forge btn-forge-outline"
                      >
                        Join WhatsApp Group
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </section>
      )}

      {/* 🤖 RoboCraft 1.0 — Featured Event (auto-status from shared data) */}
      {robocraftEvent && robocraftEvent.status !== 'past' && (
        <section className="py-8 sm:py-12">
          <div className="max-w-5xl mx-auto px-5 sm:px-6 lg:px-8">
            <ScrollReveal variant="left">
              <div className="rounded-3xl overflow-hidden border border-forge-border bg-forge-surface p-6 sm:p-8 md:p-10 card-shine">
                <div className="flex flex-wrap items-center gap-3 mb-4">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-mono font-medium rounded-full bg-blue-500/10 text-blue-400 whitespace-nowrap">
                    <Bot size={14} /> Workshop
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-mono font-medium rounded-full bg-green-500/10 text-green-400 whitespace-nowrap">
                    <Cpu size={14} /> Arduino
                  </span>
                  <span className="inline-block px-3 py-1 text-xs font-mono font-medium rounded-full bg-yellow-500/10 text-yellow-400 whitespace-nowrap">
                    × TriCode × TWS
                  </span>
                  <span className="text-xs text-forge-muted font-mono whitespace-nowrap">Aug 7–19</span>
                </div>

                <h2 className="font-display font-bold text-3xl sm:text-4xl text-forge-text">
                  RoboCraft <span className="text-forge-accent">1.0</span>
                </h2>
                <p className="mt-1 font-display text-forge-muted text-sm tracking-wide uppercase">
                  Build. Learn. Compete. Conquer.
                </p>

                <div className="mt-6 grid sm:grid-cols-2 gap-4">
                  <div className="rounded-xl border border-forge-border bg-forge-bg p-4">
                    <h3 className="font-display font-semibold text-forge-text text-sm">Workshop — 2 Days</h3>
                    <p className="text-forge-accent font-mono text-sm mt-1">Aug 7 – 8</p>
                    <p className="mt-2 text-xs text-forge-muted leading-relaxed">
                      Day 1: Arduino Basics, IDE Setup, Components & First Circuit<br/>
                      Day 2: Sensors, Coding, Mini Projects & Debugging
                    </p>
                  </div>
                  <div className="rounded-xl border border-forge-border bg-forge-bg p-4">
                    <h3 className="font-display font-semibold text-forge-text text-sm">Online Quiz — 4 Days</h3>
                    <p className="text-forge-accent font-mono text-sm mt-1">Aug 16 – 19</p>
                    <p className="mt-2 text-xs text-forge-muted leading-relaxed">
                      Test your knowledge & compete on UnStop
                    </p>
                  </div>
                </div>

                <div className="mt-4 p-3 rounded-xl bg-forge-accent/5 border border-forge-accent/15">
                  <p className="text-sm text-forge-text font-medium">
                    🏆 Top 30 participants win a <span className="text-forge-accent">FREE Domain!</span>
                  </p>
                </div>

                <div className="mt-5 sm:mt-6 flex flex-col sm:flex-row gap-3">
                  {robocraftEvent.registerLink && (
                    <a
                      href={robocraftEvent.registerLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-forge btn-forge-primary"
                    >
                      Register Now <ExternalLink size={16} />
                    </a>
                  )}
                  {robocraftEvent.whatsappLink && (
                    <a
                      href={robocraftEvent.whatsappLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-forge btn-forge-outline"
                    >
                      Join WhatsApp Group
                    </a>
                  )}
                </div>
              </div>
            </ScrollReveal>
          </div>
        </section>
      )}

      {/* Stats */}
      <ScrollBlur>
        <section className="py-16 relative">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="glass rounded-2xl p-8">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-8">
                {stats.map((stat, i) => (
                  <ScrollReveal key={stat.label} delay={i * 0.08}>
                    <div className="text-center">
                      <stat.icon className="mx-auto mb-3 text-forge-accent" size={24} />
                      <div className="counter font-display font-bold text-2xl sm:text-3xl text-forge-text">
                        {stat.value}
                      </div>
                      <div className="mt-1 text-sm text-forge-muted">{stat.label}</div>
                    </div>
                  </ScrollReveal>
                ))}
              </div>
            </div>
          </div>
        </section>
      </ScrollBlur>

      {/* Glow divider */}
      <div className="glow-line mx-auto max-w-4xl" />

      {/* Past Event Highlights */}
      <ScrollBlur>
        <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-center">
              Past <span className="text-forge-accent">Highlights</span>
            </h2>
            <p className="mt-4 text-forge-muted text-center max-w-xl mx-auto">
              Workshops, sessions, and challenges we've hosted.
            </p>
          </ScrollReveal>
          <div className="mt-10 grid sm:grid-cols-2 gap-4 stagger">
            {pastHighlights.map((event) => (
              <ScrollReveal key={event.title}>
                <div className="flex items-center gap-4 rounded-xl border border-forge-border bg-forge-surface p-4 hover:border-forge-accent/50 transition-all">
                  <span className={`flex-shrink-0 inline-block px-2.5 py-1 text-xs font-mono font-medium rounded-full ${tagColors[event.tag] || 'bg-forge-surface text-forge-muted'}`}>
                    {event.tag}
                  </span>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-display font-medium text-sm text-forge-text whitespace-normal break-words">{event.title}</h3>
                    <p className="text-xs text-forge-muted font-mono">{event.date}</p>
                  </div>
                  <span className="text-xs text-forge-muted">✓ Done</span>
                </div>
              </ScrollReveal>
            ))}
          </div>
          <ScrollReveal>
            <div className="mt-8 text-center">
              <Link to="/events" className="inline-flex items-center gap-2 text-forge-accent font-medium hover:gap-3 transition-all">
                View all events <ArrowRight size={16} />
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>
      </ScrollBlur>

      {/* Community Partner Events */}
      <ScrollBlur>
        <section className="py-20 border-y border-forge-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-center">
              Community <span className="text-forge-accent">Partners</span>
            </h2>
            <p className="mt-4 text-forge-muted text-center max-w-xl mx-auto">
              Events where we're official community partners — coming soon.
            </p>
          </ScrollReveal>
          <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-6 stagger">
            {[
              {
                title: 'BrainOff 2026',
                subtitle: 'India\'s Biggest AI Quiz',
                partner: 'Campus Unite',
                date: 'Aug 30, 2026 • 7:00 PM IST',
                format: 'Online',
                prize: 'Top 50 get ₹7,500+ AI courses',
                register: 'https://tinyurl.com/Brainoff26',
                whatsapp: 'https://chat.whatsapp.com/KR2DoQLk8d6A7agskS8oP4',
                accent: 'blue',
              },
              {
                title: 'CODE BUILD 1.0',
                subtitle: 'Where Ideas Find Builders',
                partner: 'CoBuild',
                date: 'Sep 12, 2026',
                format: 'IGDTUW, New Delhi',
                prize: 'Team 2-4 • Top 3 → Internship at Red Hawk • Powered by RedBull, CodeCrafters, .xyz, n8n, CertifyX, Unstop',
                register: 'https://unstop.com/o/TzeikHK?1b=use3ljG8',
                whatsapp: 'https://chat.whatsapp.com/EelRt8CGKeU09pl7OBNC9F',
                accent: 'flame',
              },
              {
                title: 'Grand Hack IPEC 2026',
                subtitle: '24-hour Offline Hackathon',
                partner: 'IPEC Ghaziabad',
                date: 'Sep 26–27, 2026 • Ideas close Sep 15',
                format: 'IPEC, Ghaziabad',
                prize: 'Team Size 2-4 • Open to all UG & PG students',
                register: 'https://unstop.com/competitions/1704703/register?ref=cp9ZKo31',
                whatsapp: 'https://chat.whatsapp.com/KYayQzqqp3HJ5XGkDleJuH',
                accent: 'green',
              },
              {
                title: 'ORVIX HACKATHON 2026',
                subtitle: 'Build. Innovate. Impact.',
                partner: 'NIMBLUX',
                date: '2026 • Limited-time registrations',
                format: 'Online | Open to all students',
                prize: 'Team Size 1-4 • Winner, Runner-up, 3rd Place • Unstop goodies • MeDo AI credits • InterviewBuddy premium credits • Free .xyz domain for top 20 • Certificates and sponsor rewards',
                register: 'https://unstop.com/o/ZtxBdu7',
                whatsapp: 'https://chat.whatsapp.com/JRZ1FLhxZ1I6ACicIx06Jr',
                accent: 'blue',
              },
            ].map((event) => (
              <ScrollReveal key={event.title}>
                <div className={`rounded-2xl border bg-forge-surface p-6 hover:-translate-y-1 transition-all duration-300 h-full flex flex-col ${
                  event.accent === 'flame'
                    ? 'border-forge-flame/30 hover:border-forge-flame/60'
                    : event.accent === 'green'
                    ? 'border-green-500/20 hover:border-green-500/50'
                    : 'border-blue-500/20 hover:border-blue-500/50'
                }`}>
                  <div className="flex flex-wrap items-center gap-2 mb-3">
                    <span className={`inline-block px-3 py-1 text-xs font-mono font-medium rounded-full whitespace-nowrap ${
                      event.accent === 'flame'
                        ? 'bg-forge-flame/10 text-forge-flame'
                        : event.accent === 'green'
                        ? 'bg-green-500/10 text-green-400'
                        : 'bg-blue-500/10 text-blue-400'
                    }`}>
                      × {event.partner}
                    </span>
                    <span className="text-xs text-forge-muted font-mono whitespace-nowrap">Community Partner</span>
                  </div>
                  <h3 className="font-display font-semibold text-lg text-forge-text">{event.title}</h3>
                  <p className="text-sm text-forge-accent font-display mt-0.5">{event.subtitle}</p>
                  <div className="mt-3 flex items-center gap-2 text-sm text-forge-muted font-mono">
                    <Calendar size={14} /> {event.date}
                  </div>
                  <div className="mt-1 text-sm text-forge-muted">{event.format}</div>
                  <p className="mt-3 text-sm text-forge-muted leading-relaxed flex-1">
                    {event.prize}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <a
                      href={event.register}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center gap-1 px-4 py-2 text-sm font-medium rounded-lg transition-all ${
                        event.accent === 'flame'
                          ? 'bg-forge-flame text-white hover:bg-forge-flame-hover'
                          : event.accent === 'green'
                          ? 'bg-green-500 text-white hover:bg-green-600'
                          : 'bg-blue-500 text-white hover:bg-blue-600'
                      }`}
                    >
                      Register <ExternalLink size={14} />
                    </a>
                    <a
                      href={event.whatsapp}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-4 py-2 text-sm font-medium rounded-lg border border-forge-border text-forge-muted hover:border-forge-accent hover:text-forge-accent transition-all"
                    >
                      WhatsApp
                    </a>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>
      </ScrollBlur>

      {/* Community Benefits */}
      <ScrollBlur>
        <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-center">
              Why <span className="text-forge-accent">Alpha Forge</span>?
            </h2>
          </ScrollReveal>
          <div className="mt-10 sm:mt-12 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 stagger">
            {communityBenefits.map((b) => (
              <ScrollReveal key={b.title}>
                <div className="card-forge h-full">
                  <h3 className="font-display font-semibold text-forge-text">{b.title}</h3>
                  <p className="mt-2 text-sm text-forge-muted leading-relaxed">{b.desc}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>
      </ScrollBlur>

      {/* CTA */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <div className="rounded-3xl bg-forge-accent/5 border border-forge-accent/15 p-8 sm:p-12 text-center">
              <h2 className="font-display font-bold text-3xl sm:text-4xl text-forge-text">
                Ready to build the future?
              </h2>
              <p className="mt-4 text-forge-muted max-w-lg mx-auto">
                Join students, developers, and innovators across India. Your journey starts here.
              </p>
              <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
                <a
                  href="https://chat.whatsapp.com/JRZ1FLhxZ1I6ACicIx06Jr"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-forge btn-forge-primary"
                >
                  Get Started <ArrowRight size={18} />
                </a>
                <Link
                  to="/contact"
                  className="btn-forge btn-forge-outline"
                >
                  Contact Us
                </Link>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </>
  )
}
