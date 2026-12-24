import { useEffect, useState, type ReactNode } from 'react'
import { Provider } from 'react-redux'
import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useMatches,
} from 'react-router'
import type { Route } from './+types/root'
import './app.css'
import { connectCollectionsToStorage } from './features/collections/collectionsStorage'
import { Footer } from './layout/Footer'
import { Header } from './layout/Header'
import { useFocusMain } from './layout/useFocusMain'
import { getStore, type CacheSeed } from './store/store'

export const links: Route.LinksFunction = () => [
  { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
]

export const meta: Route.MetaFunction = () => [{ title: 'MoviesChannel' }]

/** The HTML document. It also wraps ErrorBoundary, so the header stays visible on errors. */
export function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body>
        <div className="app">
          <Header />
          <main id="main-content" className="main" tabIndex={-1}>
            {children}
          </main>
          <Footer />
        </div>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  )
}

/** Collects the `seeds` returned by the loaders of the current routes. */
function useCacheSeeds(): CacheSeed[] {
  return useMatches().flatMap(({ loaderData }) =>
    loaderData && typeof loaderData === 'object' && 'seeds' in loaderData
      ? (loaderData.seeds as CacheSeed[])
      : [],
  )
}

export default function App() {
  useFocusMain()
  const seeds = useCacheSeeds()
  // The function form runs only on the first render, so the store is created once.
  // Server and browser start from the same seeds, so both render the same HTML.
  const [store] = useState(() => getStore(seeds))

  // Effects run only in the browser and after hydration, so the first HTML still matches the server's.
  useEffect(() => connectCollectionsToStorage(store.dispatch), [store])

  return (
    <Provider store={store}>
      <Outlet />
    </Provider>
  )
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const isNotFound = isRouteErrorResponse(error) && error.status === 404

  return (
    <div role="alert">
      <h1>{isNotFound ? 'Page not found' : 'Something went wrong'}</h1>
      <p>
        {isNotFound ? 'This page does not exist.' : 'Please reload the page or try again later.'}
      </p>
    </div>
  )
}
