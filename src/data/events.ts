export type EventStatus = 'upcoming' | 'ongoing' | 'past'

export type EventRecord = {
  slug: string
  title: string
  date: string
  startDate: string
  endDate: string
  time: string
  venue: string
  tag: string
  description: string
  collaboration?: string
  registerLink?: string
  whatsappLink?: string
  status: EventStatus
}

type EventSeed = Omit<EventRecord, 'status'>

const events: EventSeed[] = [
  {
    slug: 'aethos-hackathon',
    title: 'ÆTHØS — Day Zero Hackathon',
    date: 'September 2026',
    startDate: '2026-09-01',
    endDate: '2026-09-30',
    time: '',
    venue: 'Online',
    tag: 'Hackathon',
    collaboration: 'TWS',
    description: 'Our first ever hackathon. Tomorrow begins. Humanity rises. We rebuild. An online engineering hackathon where builders unite to solve real problems.',
    registerLink: 'https://tinyurl.com/AETHOS-UnStop',
    whatsappLink: 'https://tinyurl.com/AETHOS-Group',
  },
  {
    slug: 'robocraft-1',
    title: 'RoboCraft 1.0 — Robotics & Arduino Workshop',
    date: 'Aug 7–19',
    startDate: '2026-08-07',
    endDate: '2026-08-19',
    time: '',
    venue: 'Online',
    tag: 'Workshop',
    collaboration: 'TriCode × TWS',
    description: '2-day hands-on robotics & Arduino workshop + 4-day online quiz. Top 30 participants win a FREE domain!',
    registerLink: 'https://tinyurl.com/RoboCraft-Register',
    whatsappLink: 'https://tinyurl.com/RoboCraft-Group',
  },
  {
    slug: 'cosmic-conversations',
    title: 'Cosmic Conversations: A Community Space Discussion',
    date: 'Jul 19',
    startDate: '2026-07-19',
    endDate: '2026-07-19',
    time: '7:00 PM',
    venue: 'Virtual',
    tag: 'Community',
    description: 'A community space discussion on tech, space, and the future.',
  },
  {
    slug: 'trending-technologies',
    title: 'Trending Technologies Session',
    date: 'Jul 14',
    startDate: '2026-07-14',
    endDate: '2026-07-14',
    time: '6:30 PM',
    venue: 'Google Meet',
    tag: 'Tech Sessions',
    description: "Exploring the latest trends in technology and what's next.",
  },
  {
    slug: 'linkedin-profile-building',
    title: 'LinkedIn Profile Building Session',
    date: 'Jun 30',
    startDate: '2026-06-30',
    endDate: '2026-06-30',
    time: '4:00 PM',
    venue: 'Google Meet',
    tag: 'Tech Sessions',
    description: 'Build a profile that gets you noticed by recruiters and companies.',
  },
  {
    slug: 'fortex-tech-challenge',
    title: 'FORTEX — The Ultimate Tech Challenge',
    date: 'Jun 29',
    startDate: '2026-06-29',
    endDate: '2026-06-29',
    time: '1:00 PM',
    venue: 'Virtual',
    tag: 'Challenges',
    description: 'A multi-round tech challenge testing coding, problem-solving, and innovation.',
    collaboration: 'DETOX',
  },
  {
    slug: 'fun-coding-with-ai',
    title: 'Fun Coding with AI — Hands-on Session',
    date: 'Jun 26',
    startDate: '2026-06-26',
    endDate: '2026-06-26',
    time: '12:00 PM',
    venue: 'Google Meet',
    tag: 'Tech Sessions',
    description: 'Hands-on coding session with AI tools, led by Aarav Jhamb.',
  },
  {
    slug: 'ai-uiux-masterclass',
    title: 'AI Assisted UI/UX Design Masterclass',
    date: 'Jun 25',
    startDate: '2026-06-25',
    endDate: '2026-06-25',
    time: '4:00 PM',
    venue: 'Google Meet',
    tag: 'Tech Sessions',
    description: 'Learn how AI is transforming UI/UX design workflows.',
  },
  {
    slug: 'github-beginners',
    title: 'GitHub for Beginners & Profile Building Session',
    date: 'Jun 17',
    startDate: '2026-06-17',
    endDate: '2026-06-17',
    time: '1:30 PM',
    venue: 'Google Meet',
    tag: 'Tech Sessions',
    description: 'Get started with GitHub and build a profile that stands out.',
  },
  {
    slug: 'ai-productivity',
    title: 'AI Productivity & Practical Intelligence Session',
    date: 'Jun 15',
    startDate: '2026-06-15',
    endDate: '2026-06-15',
    time: '4:00 PM',
    venue: 'Google Meet',
    tag: 'Tech Sessions',
    description: 'Practical AI techniques to boost your productivity.',
  },
  {
    slug: 'falcon-sphere-poster-design',
    title: 'Alpha Forge × Falcon Sphere Poster Design Challenge',
    date: 'Jun 12',
    startDate: '2026-06-12',
    endDate: '2026-06-12',
    time: '8:30 AM',
    venue: 'Virtual',
    tag: 'Collaboration',
    description: 'A poster design challenge in collaboration with Falcon Sphere.',
    collaboration: 'FalconSphere',
  },
  {
    slug: 'intro-session',
    title: 'Alpha Forge: Introductory Session & Community Kickoff',
    date: 'Jun 9',
    startDate: '2026-06-09',
    endDate: '2026-06-09',
    time: '11:00 AM',
    venue: 'Google Meet',
    tag: 'Tech Sessions',
    description: 'Where it all began — our first introductory session and community kickoff.',
  },
]

function parseDate(input: string) {
  if (/^\d{4}-\d{2}/.test(input)) {
    return new Date(input)
  }

  const match = input.match(/^([A-Za-z]+)\s+(\d{1,2})$/)
  if (match) {
    const parsed = new Date(`${match[1]} ${match[2]}, 2026`)
    if (!Number.isNaN(parsed.getTime())) {
      return parsed
    }
  }

  const monthOnly = input.match(/^([A-Za-z]+)\s+(\d{4})$/)
  if (monthOnly) {
    return new Date(`${monthOnly[1]} 1, ${monthOnly[2]}`)
  }

  return new Date(input)
}

export function computeStatus(startDate: string, endDate: string): EventStatus {
  const now = new Date()
  const start = parseDate(startDate)
  const end = parseDate(endDate)
  const startOfDay = new Date(start)
  startOfDay.setHours(0, 0, 0, 0)
  const endOfDay = new Date(end)
  endOfDay.setHours(23, 59, 59, 999)

  if (now < startOfDay) return 'upcoming'
  if (now > endOfDay) return 'past'
  return 'ongoing'
}

export function getEvents(): EventRecord[] {
  return events.map((event) => ({
    ...event,
    status: computeStatus(event.startDate, event.endDate),
  }))
}

export function getEventBySlug(slug: string): EventRecord | null {
  const event = events.find((item) => item.slug === slug)
  return event
    ? {
        ...event,
        status: computeStatus(event.startDate, event.endDate),
      }
    : null
}