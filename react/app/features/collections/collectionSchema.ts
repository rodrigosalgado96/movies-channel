import { z } from 'zod'

export const MAX_TITLE_LENGTH = 120
export const MAX_DESCRIPTION_LENGTH = 500

export const collectionSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Enter a title.')
    .max(MAX_TITLE_LENGTH, `Use at most ${MAX_TITLE_LENGTH} characters.`),
  description: z
    .string()
    .trim()
    .max(MAX_DESCRIPTION_LENGTH, `Use at most ${MAX_DESCRIPTION_LENGTH} characters.`),
})

/** The form type comes from the schema, so rules and types cannot drift apart. */
export type CollectionForm = z.infer<typeof collectionSchema>
