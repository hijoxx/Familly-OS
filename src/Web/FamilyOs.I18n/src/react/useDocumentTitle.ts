import { useEffect } from 'react'
import type { TranslationKey } from '../TranslationKey'
import { useI18n } from './hooks'

export interface UseDocumentTitleOptions {
  /** Optional suffix appended after a separator (e.g. " — FamilyOs"). */
  suffix?: string
  /** Separator between page title and suffix. Default " — ". */
  separator?: string
  /** Named or positional placeholders forwarded to translate. */
  placeholders?: ReadonlyArray<unknown> | Readonly<Record<string, unknown>>
}

/**
 * Set `document.title` from a TranslationKey, re-applying when the active
 * locale changes. Mirrors the backend pattern: title intent lives as a key,
 * never as a literal string.
 *
 * Fixes WCAG 2.4.2 (Page Titled) for SPAs where the static <title> in
 * index.html never changes on route navigation.
 *
 * @example
 *   useDocumentTitle(PveWebKeys.player.eyebrow, { suffix: 'FamilyOs' })
 */
export function useDocumentTitle(
  key: TranslationKey | null | undefined,
  options: UseDocumentTitleOptions = {},
): void {
  const { translate, locale } = useI18n()
  const { suffix, separator = ' — ', placeholders } = options

  useEffect(() => {
    if (typeof document === 'undefined') return
    if (!key) return

    const base = placeholders === undefined
      ? translate(key)
      : translate(key, placeholders as ReadonlyArray<unknown> | Readonly<Record<string, unknown>>)

    document.title = suffix ? `${base}${separator}${suffix}` : base
    // `locale` is part of the dep set so a language switch re-runs the effect.
  }, [key, translate, locale, suffix, separator, placeholders])
}
