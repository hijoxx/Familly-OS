/**
 * Strongly-typed translation key — mirrors SharedKernel.Localization.TranslationKey.
 *
 * Use this everywhere a string identifier for a translation is needed, so the
 * compiler can prevent magic strings.
 */
export class TranslationKey {
  readonly value: string

  constructor(value: string) {
    if (!value || value.trim().length === 0) {
      throw new Error('TranslationKey value cannot be null or whitespace.')
    }
    this.value = value
  }

  toString(): string {
    return this.value
  }

  equals(other: TranslationKey): boolean {
    return this.value === other.value
  }
}

/** Convenience helper to construct keys with one-line syntax. */
export function key(value: string): TranslationKey {
  return new TranslationKey(value)
}
