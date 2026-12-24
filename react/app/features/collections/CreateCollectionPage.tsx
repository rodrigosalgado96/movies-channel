import { zodResolver } from '@hookform/resolvers/zod'
import { useId } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router'
import { BackLink } from '~/shared/BackLink'
import buttons from '~/shared/buttons.module.css'
import { useAppDispatch } from '~/store/hooks'
import {
  collectionSchema,
  MAX_DESCRIPTION_LENGTH,
  MAX_TITLE_LENGTH,
  type CollectionForm,
} from './collectionSchema'
import { collectionCreated } from './collectionsSlice'
import styles from './CreateCollectionPage.module.css'

export function CreateCollectionPage() {
  const id = useId()
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CollectionForm>({
    resolver: zodResolver(collectionSchema),
    defaultValues: { title: '', description: '' },
  })

  function create(form: CollectionForm) {
    const { payload: collection } = dispatch(collectionCreated(form))
    // `replace` keeps the browser's back button from returning to a form already sent.
    void navigate(`/collections/${collection.id}`, { replace: true })
  }

  return (
    <>
      <div className={styles.header}>
        <BackLink to="/collections">Back to collections</BackLink>
        <h1>Create Collection</h1>
      </div>

      {/* handleSubmit calls `create` only when the schema accepts the values. */}
      <form className={styles.form} onSubmit={handleSubmit(create)} noValidate>
        <label htmlFor={`${id}-title`}>Title</label>
        <input
          id={`${id}-title`}
          type="text"
          required
          maxLength={MAX_TITLE_LENGTH}
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title && `${id}-title-error`}
          {...register('title')}
        />
        {errors.title && (
          <p id={`${id}-title-error`} className={styles.error} role="alert">
            {errors.title.message}
          </p>
        )}

        <label htmlFor={`${id}-description`}>Description</label>
        <textarea
          id={`${id}-description`}
          rows={4}
          maxLength={MAX_DESCRIPTION_LENGTH}
          aria-invalid={Boolean(errors.description)}
          aria-describedby={errors.description && `${id}-description-error`}
          {...register('description')}
        />
        {errors.description && (
          <p id={`${id}-description-error`} className={styles.error} role="alert">
            {errors.description.message}
          </p>
        )}

        <div className={styles.actions}>
          <button type="submit" className={buttons.primary}>
            Create
          </button>
        </div>
      </form>
    </>
  )
}
