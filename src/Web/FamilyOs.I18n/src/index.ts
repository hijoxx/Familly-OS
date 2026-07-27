// ===========================================
// FAMILYOS I18N — Frontend mirror of SharedKernel.Localization
// ===========================================

// Core primitives
export { TranslationKey, key } from './TranslationKey'
export { Locale } from './Locale'

// Provider contracts
export type {
  ITranslationProvider,
  IMutableTranslationProvider,
} from './ITranslationProvider'

// In-memory implementation
export { InMemoryTranslationProvider } from './InMemoryTranslationProvider'

// Builder
export { FluentTranslationBuilder } from './builder/FluentTranslationBuilder'
export type {
  ITranslationBuilder,
  ITranslationKeyBuilder,
  TranslationRegistration,
} from './builder/ITranslationBuilder'

// React glue
export { I18nProvider } from './react/I18nProvider'
export type { I18nProviderProps } from './react/I18nProvider'
export { useI18n, useTranslate, useLocale } from './react/hooks'
export { useDocumentTitle } from './react/useDocumentTitle'
export type { UseDocumentTitleOptions } from './react/useDocumentTitle'
export { Trans } from './react/Trans'
export type { TransProps } from './react/Trans'
export type { I18nContextValue } from './react/I18nContext'
