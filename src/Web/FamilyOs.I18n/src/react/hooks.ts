import { useContext } from 'react'
import { I18nContext, type I18nContextValue } from './I18nContext'

/**
 * Read the full i18n context. Throws if used outside an <I18nProvider>.
 */
export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext)
  if (!ctx) {
    throw new Error('useI18n must be used inside an <I18nProvider>.')
  }
  return ctx
}

/** Convenience hook returning only the `translate` function. */
export function useTranslate() {
  return useI18n().translate
}

/** Convenience hook returning the current locale + a setter. */
export function useLocale() {
  const { locale, setLocale } = useI18n()
  return { locale, setLocale } as const
}
