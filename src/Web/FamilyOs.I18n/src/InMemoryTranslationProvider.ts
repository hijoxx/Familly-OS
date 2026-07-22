import { Locale } from './Locale'
import type { TranslationKey } from './TranslationKey'
import type { IMutableTranslationProvider } from './ITranslationProvider'
import { FluentTranslationBuilder } from './builder/FluentTranslationBuilder'
import type { TranslationRegistration } from './builder/ITranslationBuilder'

const PLACEHOLDER_REGEX = /\{(\w+)\}/g

/**
 * In-memory translation provider — mirrors SharedKernel.Localization.InMemoryTranslationProvider.
 *
 * Listeners are notified on locale changes; consumers wire React state updates
 * to these notifications through the I18nProvider.
 */
export class InMemoryTranslationProvider implements IMutableTranslationProvider {
  private readonly _translations: ReadonlyMap<string, ReadonlyMap<string, string>>
  private _currentLocale: Locale
  private readonly _listeners = new Set<() => void>()

  constructor(
    translations: ReadonlyMap<string, ReadonlyMap<string, string>>,
    initialLocale: Locale = Locale.Default,
  ) {
    this._translations = translations
    this._currentLocale = initialLocale
  }

  /** Create a provider from one or more registration delegates. */
  static create(
    ...registrations: ReadonlyArray<TranslationRegistration>
  ): InMemoryTranslationProvider {
    const builder = FluentTranslationBuilder.create()
    for (const reg of registrations) reg(builder)
    return new InMemoryTranslationProvider(builder.build())
  }

  get currentLocale(): Locale {
    return this._currentLocale
  }

  setLocale(locale: Locale): void {
    if (this._currentLocale.equals(locale)) return
    this._currentLocale = locale
    for (const listener of this._listeners) listener()
  }

  subscribe(listener: () => void): () => void {
    this._listeners.add(listener)
    return () => this._listeners.delete(listener)
  }

  translate(
    key: TranslationKey,
    placeholdersOrArgs?: ReadonlyArray<unknown> | Readonly<Record<string, unknown>>,
  ): string {
    const template = this.getTemplate(key)
    if (template === null) return key.value
    if (placeholdersOrArgs == null) return template

    return Array.isArray(placeholdersOrArgs)
      ? formatPositional(template, placeholdersOrArgs as ReadonlyArray<unknown>)
      : formatNamed(template, placeholdersOrArgs as Readonly<Record<string, unknown>>)
  }

  hasTranslation(key: TranslationKey): boolean {
    return this._translations.has(key.value)
  }

  private getTemplate(key: TranslationKey): string | null {
    const perLocale = this._translations.get(key.value)
    if (!perLocale) return null

    const current = perLocale.get(this._currentLocale.code)
    if (current !== undefined) return current

    const fallback = perLocale.get(Locale.Default.code)
    if (fallback !== undefined) return fallback

    const [first] = perLocale.values()
    return first ?? null
  }
}

function formatPositional(template: string, args: ReadonlyArray<unknown>): string {
  return template.replace(/\{(\d+)\}/g, (_match, index: string) => {
    const value = args[Number(index)]
    return value == null ? '' : String(value)
  })
}

function formatNamed(template: string, placeholders: Readonly<Record<string, unknown>>): string {
  return template.replace(PLACEHOLDER_REGEX, (match, name: string) => {
    // Use Object.hasOwn to avoid leaking values from the prototype chain
    // (e.g. `constructor`, `toString`) when the placeholder bag is a generic
    // record built from untrusted input.
    if (Object.hasOwn(placeholders, name)) {
      const value = placeholders[name]
      return value == null ? '' : String(value)
    }
    return match
  })
}
