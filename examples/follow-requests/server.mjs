import { createServer } from 'node:http'
import { pathToFileURL } from 'node:url'
import { createFollowService } from './follow-service.mjs'
import { createNotifications } from './notifications.mjs'
import { createRoster } from './roster.mjs'

export function createFollowServer({ capacity = 2, deliver = console.log } = {}) {
  const notifications = createNotifications(deliver)
  const service = createFollowService({ roster: createRoster(), notifications, capacity })

  return createServer((request, response) => {
    const path = request.url?.split('?', 1)[0]
    const match = /^\/rabbits\/([\w-]+)\/followers\/([\w-]+)$/.exec(path ?? '')
    if (!match) {
      response.writeHead(404).end()
      return
    }

    const [, rabbit, follower] = match
    if (request.method === 'PUT') {
      const state = service.follow(rabbit, follower)
      notifications.flush()
      response.writeHead(state === 'waiting' ? 202 : 200, { 'content-type': 'application/json' })
      response.end(JSON.stringify({ state }))
    } else if (request.method === 'DELETE') {
      service.unfollow(rabbit, follower)
      notifications.flush()
      response.writeHead(204).end()
    } else {
      response.writeHead(405, { allow: 'PUT, DELETE' }).end()
    }
  })
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  createFollowServer().listen(3000, '127.0.0.1', () => {
    console.log('Follow requests listening on http://127.0.0.1:3000')
  })
}
