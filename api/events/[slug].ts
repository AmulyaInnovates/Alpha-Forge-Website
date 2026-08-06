import { getEventBySlug } from '../../src/data/events'

export default function handler(request: { query?: { slug?: string | string[] } }, response: { status: (code: number) => { json: (body: unknown) => void } }) {
  const rawSlug = request.query?.slug
  const slug = Array.isArray(rawSlug) ? rawSlug[0] : rawSlug
  const event = getEventBySlug(slug || '')

  if (!event) {
    response.status(404).json({ error: 'Event not found' })
    return
  }

  response.status(200).json({ event })
}