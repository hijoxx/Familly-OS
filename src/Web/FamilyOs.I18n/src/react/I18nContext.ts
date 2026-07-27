import { createContext } from 'react'
import type { Locale } from '../Locale'
import type { IMutableTranslationProvider } from '../ITranslationProvider'
import type { TranslationKey } from '../TranslationKey'

export interface I18nContextValue {
  /** Underlying provider (for advanced cases — most code should use the hooks below). */
  provider: IMutableTranslationProvider
  /** Current locale, kept in React state so renders stay in sync. */
  locale: Locale
  /** Switch the active locale (notifies all subscribers). */
  setLocale: (locale: Locale) => void
  /** Translate helper bound to the current locale. */
  translate: (
    key: TranslationKey,
    placeholders?: ReadonlyArray<unknown> | Readonly<Record<string, unknown>>,
  ) => string
}

export const I18nContext = createContext<I18nContextValue | null>(null)
