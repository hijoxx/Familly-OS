import type { Locale } from '../Locale'
import type { TranslationKey } from '../TranslationKey'

/**
 * Fluent builder for declaring translations — mirrors SharedKernel.Localization.Builder.
 *
 * Usage:
 *   builder
 *     .forKey(MyErrors.NotFound)
 *       .fr('Introuvable')
 *       .en('Not found')
 *     .forKey(MyErrors.Forbidden)
 *       .fr('Accès refusé')
 *       .en('Access denied');
 */
export interface ITranslationBuilder {
  forKey(key: TranslationKey): ITranslationKeyBuilder
  build(): ReadonlyMap<string, ReadonlyMap<string, string>>
}

export interface ITranslationKeyBuilder {
  /** French translation. */
  fr(text: string): ITranslationKeyBuilder
  /** English translation. */
  en(text: string): ITranslationKeyBuilder
  /** Translation for an arbitrary locale (escape hatch). */
  in(locale: Locale, text: string): ITranslationKeyBuilder
  /** Start a new key. */
  forKey(key: TranslationKey): ITranslationKeyBuilder
}

/** Registration entry-point delegate — each domain area exposes a `register` of this shape. */
export type TranslationRegistration = (builder: ITranslationBuilder) => void
