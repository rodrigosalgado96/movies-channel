import { createCookie } from 'react-router'

/**
 * TMDB guest session id. `httpOnly` hides it from JavaScript in the page,
 * unlike localStorage, which any script there can read.
 */
export const guestSessionCookie = createCookie('guest_session', {
  httpOnly: true,
  sameSite: 'lax',
  path: '/',
  secure: process.env.NODE_ENV === 'production',
})
