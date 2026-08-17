export type EventStatus = 'upcoming' | 'ongoing' | 'past'

export type EventRecord = {
  slug: string
  title: string
  date: string
  startDate: string
  endDate: string
  time: string
  endTime?: string
  venue: string
  tag: string
  description: string
  isPartnered?: boolean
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
  {
    slug: 'brainoff-2026',
    title: 'BrainOff 2026',
    date: 'Aug 30, 2026',
    startDate: '2026-08-30',
    endDate: '2026-08-30',
    time: '7:00 PM',
    venue: 'Online',
    tag: 'AI',
    isPartnered: true,
    collaboration: 'Campus Unite',
    description: "India's biggest AI quiz. Top 50 participants get ₹7,500+ AI courses.",
    registerLink: 'https://tinyurl.com/Brainoff26',
    whatsappLink: 'https://chat.whatsapp.com/KR2DoQLk8d6A7agskS8oP4',
  },
  {
    slug: 'code-build-1',
    title: 'CODE BUILD 1.0',
    date: 'Sep 12, 2026',
    startDate: '2026-09-12',
    endDate: '2026-09-12',
    time: '',
    venue: 'IGDTUW, New Delhi',
    tag: 'Collaboration',
    isPartnered: true,
    collaboration: 'CoBuild',
    description: 'Where ideas find builders. Team size 2-4 with top 3 internship opportunities at Red Hawk.',
    registerLink: 'https://unstop.com/o/TzeikHK?1b=use3ljG8',
    whatsappLink: 'https://chat.whatsapp.com/EelRt8CGKeU09pl7OBNC9F',
  },
  {
    slug: 'grand-hack-ipec-2026',
    title: 'Grand Hack IPEC 2026',
    date: 'Sep 26-27, 2026',
    startDate: '2026-09-26',
    endDate: '2026-09-27',
    time: '',
    venue: 'IPEC, Ghaziabad',
    tag: 'Hackathon',
    isPartnered: true,
    collaboration: 'IPEC Ghaziabad',
    description: '24-hour offline hackathon open to UG and PG students. Ideas close on Sep 15.',
    registerLink: 'https://unstop.com/competitions/1704703/register?ref=cp9ZKo31',
    whatsappLink: 'https://chat.whatsapp.com/KYayQzqqp3HJ5XGkDleJuH',
  },
  {
    slug: 'orvix-hackathon-2026',
    title: 'ORVIX HACKATHON 2026',
    date: 'Oct 2026',
    startDate: '2026-10-01',
    endDate: '2026-10-20',
    time: '',
    venue: 'Online',
    tag: 'Hackathon',
    isPartnered: true,
    collaboration: 'NIMBLUX',
    description: 'Build. Innovate. Impact. Nationwide online hackathon for students to solve real-world problems.',
    registerLink: 'https://unstop.com/o/ZtxBdu7',
    whatsappLink: 'https://chat.whatsapp.com/JRZ1FLhxZ1I6ACicIx06Jr',
  },
]

function parseTime(input: string): { hours: number; minutes: number } | null {
  const match = input.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i)
  if (!match) return null

  let hours = Number(match[1])
  const minutes = Number(match[2])
  const ampm = match[3].toUpperCase()

  if (hours === 12) {
    hours = ampm === 'AM' ? 0 : 12
  } else if (ampm === 'PM') {
    hours += 12
  }

  return { hours, minutes }
}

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

export function computeStatus(startDate: string, endDate: string, startTime = '', endTime = ''): EventStatus {
  const now = new Date()
  const start = parseDate(startDate)
  const end = parseDate(endDate)
  const startMoment = new Date(start)
  const endMoment = new Date(end)
  const parsedStartTime = parseTime(startTime)
  const parsedEndTime = parseTime(endTime)

  if (parsedStartTime) {
    startMoment.setHours(parsedStartTime.hours, parsedStartTime.minutes, 0, 0)
  } else {
    startMoment.setHours(0, 0, 0, 0)
  }

  if (parsedEndTime) {
    endMoment.setHours(parsedEndTime.hours, parsedEndTime.minutes, 59, 999)
  } else {
    endMoment.setHours(23, 59, 59, 999)
  }

  if (now < startMoment) return 'upcoming'
  if (now > endMoment) return 'past'
  return 'ongoing'
}

export function getEvents(): EventRecord[] {
  return events.map((event) => ({
    ...event,
    status: computeStatus(event.startDate, event.endDate, event.time, event.endTime),
  }))
}

export function getEventBySlug(slug: string): EventRecord | null {
  const event = events.find((item) => item.slug === slug)
  return event
    ? {
        ...event,
        status: computeStatus(event.startDate, event.endDate, event.time, event.endTime),
      }
    : null
}