import type { ReactElement } from 'react'
import type { TranslationKey } from '../TranslationKey'
import { useTranslate } from './hooks'

export interface TransProps {
  /** Translation key to render. */
  k: TranslationKey
  /** Named or positional placeholders. */
  placeholders?: ReadonlyArray<unknown> | Readonly<Record<string, unknown>>
}

/**
 * Render a translated string. Equivalent to {@code useTranslate()(k, ph)}
 * but reads better in JSX.
 */
export function Trans({ k, placeholders }: Readonly<TransProps>): ReactElement {
  const translate = useTranslate()
  return <>{translate(k, placeholders)}</>
}
