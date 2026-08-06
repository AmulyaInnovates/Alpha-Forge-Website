import { getEvents } from '../src/data/events'

export default function handler(_request: unknown, response: { status: (code: number) => { json: (body: unknown) => void } }) {
  response.status(200).json({ events: getEvents() })
}