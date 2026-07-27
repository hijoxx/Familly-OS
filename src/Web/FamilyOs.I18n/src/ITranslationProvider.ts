import type { Locale } from './Locale'
import type { TranslationKey } from './TranslationKey'

/**
 * Port for translation services — mirrors SharedKernel.Localization.ITranslationProvider.
 */
export interface ITranslationProvider {
  /** Returns the current locale. */
  get currentLocale(): Locale

  /** Translate a key to the current locale (falls back to default locale, then to the raw key). */
  translate(key: TranslationKey): string

  /** Translate a key with positional placeholders ({0}, {1}, …). */
  translate(key: TranslationKey, args: ReadonlyArray<unknown>): string

  /** Translate a key with named placeholders ({name}, {count}, …). */
  translate(key: TranslationKey, placeholders: Readonly<Record<string, unknown>>): string

  /** Whether a translation exists for the key. */
  hasTranslation(key: TranslationKey): boolean
}

/** Mutator extension — providers that allow locale changes implement this. */
export interface IMutableTranslationProvider extends ITranslationProvider {
  setLocale(locale: Locale): void
  /** Subscribe to locale changes. Returns an unsubscribe function. */
  subscribe(listener: () => void): () => void
}
