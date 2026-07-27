import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { Locale } from '../Locale'
import type { IMutableTranslationProvider } from '../ITranslationProvider'
import { InMemoryTranslationProvider } from '../InMemoryTranslationProvider'
import type { TranslationKey } from '../TranslationKey'
import type { TranslationRegistration } from '../builder/ITranslationBuilder'
import { I18nContext, type I18nContextValue } from './I18nContext'

export interface I18nProviderProps {
  /**
   * Translation registrations to install. Mirrors the backend pattern where each
   * BC exposes a `Register` delegate; the provider composes them.
   */
  registrations?: ReadonlyArray<TranslationRegistration>
  /** Optional ready-made provider. When supplied, `registrations` is ignored. */
  provider?: IMutableTranslationProvider
  /** Initial locale (used only when neither localStorage nor browser prefers another). */
  defaultLocale?: Locale
  /** Persist the chosen locale in localStorage under this key. */
  storageKey?: string
  /** Storage backend (mainly for tests/SSR). Defaults to window.localStorage. */
  storage?: Pick<Storage, 'getItem' | 'setItem'> | null
  children: ReactNode
}

function readStoredLocale(
  storage: Pick<Storage, 'getItem' | 'setItem'> | null,
  key: string,
): Locale | null {
  if (!storage) return null
  try {
    const value = storage.getItem(key)
    if (!value) return null
    return Locale.fromCode(value)
  } catch {
    return null
  }
}

function getBrowserLocale(): Locale {
  if (typeof navigator === 'undefined') return Locale.Default
  return Locale.fromCode(navigator.language)
}

export function I18nProvider({
  registrations,
  provider,
  defaultLocale,
  storageKey = 'familyos.i18n.locale',
  storage,
  children,
}: Readonly<I18nProviderProps>) {
  const resolvedStorage = useMemo<Pick<Storage, 'getItem' | 'setItem'> | null>(() => {
    if (storage !== undefined) return storage
    if (typeof window === 'undefined') return null
    return window.localStorage
  }, [storage])

  const resolvedProvider = useMemo<IMutableTranslationProvider>(() => {
    if (provider) return provider
    return InMemoryTranslationProvider.create(...(registrations ?? []))
  }, [provider, registrations])

  const initialLocale = useMemo<Locale>(() => {
    const stored = readStoredLocale(resolvedStorage, storageKey)
    if (stored) return stored
    if (defaultLocale) return defaultLocale
    return getBrowserLocale()
  }, [resolvedStorage, storageKey, defaultLocale])

  const [locale, setLocaleState] = useState<Locale>(initialLocale)

  // Sync provider with React state — set once on mount, then on each setLocale call.
  useEffect(() => {
    resolvedProvider.setLocale(initialLocale)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resolvedProvider])

  // Subscribe to external locale changes (e.g. another consumer set it).
  useEffect(() => {
    const unsubscribe = resolvedProvider.subscribe(() => {
      setLocaleState(resolvedProvider.currentLocale)
    })
    return unsubscribe
  }, [resolvedProvider])

  const setLocale = useCallback(
    (next: Locale) => {
      resolvedProvider.setLocale(next)
      setLocaleState(next)
      if (resolvedStorage) {
        try {
          resolvedStorage.setItem(storageKey, next.code)
        } catch {
          /* ignore quota / privacy errors */
        }
      }
    },
    [resolvedProvider, resolvedStorage, storageKey],
  )

  const translate = useCallback(
    (
      key: TranslationKey,
      placeholders?: ReadonlyArray<unknown> | Readonly<Record<string, unknown>>,
    ) => {
      // Reference `locale` so React re-renders consumers when it changes.
      void locale
      return placeholders === undefined
        ? resolvedProvider.translate(key)
        : Array.isArray(placeholders)
          ? resolvedProvider.translate(key, placeholders as ReadonlyArray<unknown>)
          : resolvedProvider.translate(key, placeholders as Readonly<Record<string, unknown>>)
    },
    [resolvedProvider, locale],
  )

  const value = useMemo<I18nContextValue>(
    () => ({
      provider: resolvedProvider,
      locale,
      setLocale,
      translate,
    }),
    [resolvedProvider, locale, setLocale, translate],
  )

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}
