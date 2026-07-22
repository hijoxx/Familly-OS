import { useContext } from 'react'
import type { TranslationKey } from '@familyos/i18n'
// I18nContext is exported from @familyos/i18n through hooks, but we re-use the
// underlying context via the package's React glue. Importing from the same
// package guarantees a single React context instance.
import { useI18n } from '@familyos/i18n'

/**
 * Internal helper for library components that want to translate a key but
 * shouldn't crash when no <I18nProvider> is mounted around them.
 *
 * Returns a translate function that:
 *   - uses the active provider when available
 *   - falls back to the supplied default string otherwise
 */
export function useI18nIfAvailable(): {
  translate: (
    key: TranslationKey,
    fallback: string,
    placeholders?: ReadonlyArray<unknown> | Readonly<Record<string, unknown>>,
  ) => string
} {
  // Use try/catch around useI18n (throws if context is missing). React allows
  // calling hooks at the top level, so we wrap a hook-equivalent dance.
  // Since hooks must be called unconditionally, we use a stable check:
  // try the context read, swallow the throw, and synthesize a fallback function.
  let ctx: ReturnType<typeof useI18n> | null = null
  try {
    // Intentional: read the context via the hook and swallow the throw when no
    // <I18nProvider> is mounted, so library components degrade to fallbacks.
    // eslint-disable-next-line react-hooks/rules-of-hooks
    ctx = useI18n()
  } catch {
    ctx = null
  }

  return {
    translate: (key, fallback, placeholders) => {
      if (!ctx) return fallback
      const translated = placeholders === undefined
        ? ctx.translate(key)
        : ctx.translate(key, placeholders)
      // If the provider didn't have a registration for this key, it returns key.value.
      return translated === key.value ? fallback : translated
    },
  }
}

// Re-export the underlying context check helper for components that want
// raw access; intentionally not exposed in the public lib API.
export { useContext }
