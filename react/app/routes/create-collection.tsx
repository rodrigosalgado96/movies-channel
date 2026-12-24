import { CreateCollectionPage } from '~/features/collections/CreateCollectionPage'
import type { Route } from './+types/create-collection'

export const meta: Route.MetaFunction = () => [{ title: 'Create Collection | MoviesChannel' }]

export default function CreateCollectionRoute() {
  return <CreateCollectionPage />
}
