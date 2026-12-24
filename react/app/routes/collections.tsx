import { CollectionsPage } from '~/features/collections/CollectionsPage'
import type { Route } from './+types/collections'

export const meta: Route.MetaFunction = () => [{ title: 'Your Collections | MoviesChannel' }]

export default function CollectionsRoute() {
  return <CollectionsPage />
}
