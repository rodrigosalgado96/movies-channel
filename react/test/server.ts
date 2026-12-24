import { setupServer } from 'msw/node'

/** Fake network. Each test registers the endpoints it needs with `server.use()`. */
export const server = setupServer()
