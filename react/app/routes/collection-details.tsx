import { Outlet } from 'react-router'
import { CollectionDetailsPage } from '~/features/collections/CollectionDetailsPage'
import type { Route } from './+types/collection-details'

export const meta: Route.MetaFunction = () => [{ title: 'Collection | MoviesChannel' }]

export default function CollectionDetailsRoute({ params }: Route.ComponentProps) {
  return (
    <>
      <CollectionDetailsPage collectionId={params.collectionId} />
      <Outlet />
    </>
  )
}
