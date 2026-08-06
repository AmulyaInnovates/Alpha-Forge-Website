import { createServer } from 'node:http'
import { getEventBySlug, getEvents } from './events.mjs'

const port = Number(process.env.PORT || 8787)

function sendJson(response, statusCode, body) {
  response.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
  })
  response.end(JSON.stringify(body))
}

const server = createServer((request, response) => {
  if (request.method === 'OPTIONS') {
    response.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    })
    response.end()
    return
  }

  const requestUrl = new URL(request.url || '/', `http://${request.headers.host || '127.0.0.1'}`)

  if (request.method === 'GET' && requestUrl.pathname === '/api/health') {
    sendJson(response, 200, { ok: true })
    return
  }

  if (request.method === 'GET' && requestUrl.pathname === '/api/events') {
    sendJson(response, 200, { events: getEvents() })
    return
  }

  if (request.method === 'GET' && requestUrl.pathname.startsWith('/api/events/')) {
    const slug = decodeURIComponent(requestUrl.pathname.replace('/api/events/', ''))
    const event = getEventBySlug(slug)

    if (!event) {
      sendJson(response, 404, { error: 'Event not found' })
      return
    }

    sendJson(response, 200, { event })
    return
  }

  sendJson(response, 404, { error: 'Not found' })
})

server.listen(port, '127.0.0.1', () => {
  console.log(`Event API running at http://127.0.0.1:${port}`)
})