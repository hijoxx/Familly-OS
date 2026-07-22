/**
 * Supported UI locale — mirrors SharedKernel.Localization.Locale.
 * Frontend uses BCP-47 codes that map 1-1 to backend codes.
 */
export class Locale {
  readonly code: string
  readonly name: string

  private constructor(code: string, name: string) {
    this.code = code
    this.name = name
  }

  /** French (default). */
  static readonly French = new Locale('fr-FR', 'Français')
  /** English (US). */
  static readonly English = new Locale('en-US', 'English')

  /** Default fallback when an unknown locale is requested. */
  static readonly Default: Locale = Locale.French

  /** All locales the UI ships with (used to build a switcher). */
  static readonly All: readonly Locale[] = [Locale.French, Locale.English]

  /** Tolerant parser: "fr", "fr-FR", "fr-CA" → French; "en", "en-US", … → English. */
  static fromCode(code: string | null | undefined): Locale {
    if (!code) return Locale.Default
    const normalized = code.trim().toLowerCase()
    if (!normalized) return Locale.Default
    switch (normalized) {
      case 'fr':
      case 'fr-fr':
      case 'fr-ca':
      case 'fr-be':
        return Locale.French
      case 'en':
      case 'en-us':
      case 'en-gb':
      case 'en-au':
        return Locale.English
      default:
        return Locale.Default
    }
  }

  equals(other: Locale): boolean {
    return this.code === other.code
  }

  toString(): string {
    return this.code
  }
}
