import type { ReactNode } from 'react'
import { Locale, useLocale, useTranslate } from '@familyos/i18n'
import {
  SelectRoot,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '../components/ui/select'
import { UiKeys } from './UiKeys'
import styles from './LocaleSwitcher.module.css'

// Inline SVG flags. Emoji flags (🇫🇷/🇺🇸) do not render on Windows — its system
// fonts ship no regional-indicator glyphs — so the picker showed no flag at all.
// SVGs render identically on every platform (incl. the desktop WebView2 shell).
function FlagFR() {
  return (
    <svg viewBox="0 0 3 2" className={styles.flag} aria-hidden="true">
      <rect width="3" height="2" fill="#fff" />
      <rect width="1" height="2" fill="#0055A4" />
      <rect width="1" height="2" x="2" fill="#EF4135" />
    </svg>
  )
}

function FlagUS() {
  return (
    <svg viewBox="0 0 19 10" className={styles.flag} aria-hidden="true">
      <rect width="19" height="10" fill="#fff" />
      {[0, 2, 4, 6, 8].map((y) => (
        <rect key={y} width="19" height="1" y={y} fill="#B22234" />
      ))}
      <rect width="8" height="5" fill="#3C3B6E" />
    </svg>
  )
}

const LOCALE_FLAGS: Record<string, () => ReactNode> = {
  'fr-FR': FlagFR,
  'en-US': FlagUS,
}

function Flag({ code }: { code: string }) {
  const Component = LOCALE_FLAGS[code]
  return Component ? <Component /> : null
}

export interface LocaleSwitcherProps {
  /** Locales offered to the user. Defaults to Locale.All. */
  locales?: ReadonlyArray<Locale>
  /** Prefix the trigger and each option with its flag. */
  flags?: boolean
  className?: string
}

export function LocaleSwitcher({
  locales = Locale.All,
  flags = false,
  className,
}: Readonly<LocaleSwitcherProps>) {
  const { locale, setLocale } = useLocale()
  const translate = useTranslate()
  const label = translate(UiKeys.locale.switcherLabel)

  return (
    <SelectRoot value={locale.code} onValueChange={(code) => setLocale(Locale.fromCode(code))}>
      <SelectTrigger
        aria-label={label}
        className={`${styles.trigger} ${className ?? ''}`.trim()}
      >
        {/* SelectValue already renders the selected item's content (flag + name); rendering
            another flag here would double it in the closed trigger. */}
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {locales.map((opt) => (
          <SelectItem key={opt.code} value={opt.code} textValue={opt.name}>
            <span className={styles.option}>
              {flags && <Flag code={opt.code} />}
              {opt.name}
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </SelectRoot>
  )
}
