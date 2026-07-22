import { Locale } from '../Locale'
import type { TranslationKey } from '../TranslationKey'
import type { ITranslationBuilder, ITranslationKeyBuilder } from './ITranslationBuilder'

/**
 * Fluent implementation — mirrors SharedKernel.Localization.Builder.FluentTranslationBuilder.
 *
 * Internal storage uses keyed-by-string maps (TranslationKey.value) to play nicely
 * with structural-equality-free Map<K,V>.
 */
export class FluentTranslationBuilder implements ITranslationBuilder, ITranslationKeyBuilder {
  private readonly _translations = new Map<string, Map<string, string>>()
  private _currentKey: TranslationKey | null = null

  static create(): FluentTranslationBuilder {
    return new FluentTranslationBuilder()
  }

  forKey(key: TranslationKey): ITranslationKeyBuilder {
    this._currentKey = key
    if (!this._translations.has(key.value)) {
      this._translations.set(key.value, new Map())
    }
    return this
  }

  fr(text: string): ITranslationKeyBuilder {
    return this.in(Locale.French, text)
  }

  en(text: string): ITranslationKeyBuilder {
    return this.in(Locale.English, text)
  }

  in(locale: Locale, text: string): ITranslationKeyBuilder {
    if (!this._currentKey) {
      throw new Error('Call forKey() before adding translations.')
    }
    this._translations.get(this._currentKey.value)!.set(locale.code, text)
    return this
  }

  build(): ReadonlyMap<string, ReadonlyMap<string, string>> {
    return this._translations
  }
}
