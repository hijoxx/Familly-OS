import { IconButton } from '../components/ui/icon-button';
import { Icon, type IconName } from '../components/ui/icon';
import { useTheme, type ThemeMode } from './ThemeProvider';

export interface ThemeToggleProps {
  /** Cycle through "light → dark → system" instead of toggling 2 states. */
  cycleSystem?: boolean;
  /** Icon button size. */
  size?: 'sm' | 'md' | 'lg';
  /** Optional className for layout */
  className?: string;
}

const NEXT_MODE_3: Record<ThemeMode, ThemeMode> = {
  light: 'dark',
  dark: 'system',
  system: 'light',
};

const ICON_FOR_MODE: Record<ThemeMode, IconName> = {
  light: 'sun',
  dark: 'moon',
  system: 'monitor',
};

const LABEL_FOR_MODE: Record<ThemeMode, string> = {
  light: 'Theme: light',
  dark: 'Theme: dark',
  system: 'Theme: system preference',
};

export function ThemeToggle({
  cycleSystem = false,
  size = 'md',
  className,
}: Readonly<ThemeToggleProps>) {
  const { mode, setMode, toggleMode, resolvedTheme } = useTheme();

  const handleClick = () => {
    // 3-state cycle keys off `mode` because "system" is a visible, distinct state
    // (the monitor icon). The 2-state toggle must key off the *resolved* theme:
    // starting from "system" (resolving to light), mapping from `mode` would go
    // system → light — same resolved theme, no visible change — so the first click
    // appeared to do nothing and only the second flipped to dark. toggleMode()
    // flips against resolvedTheme, so one click always switches what you see.
    if (cycleSystem) {
      setMode(NEXT_MODE_3[mode]);
    } else {
      toggleMode();
    }
  };

  const iconName: IconName = mode === 'system' ? ICON_FOR_MODE.system : ICON_FOR_MODE[resolvedTheme];

  return (
    <IconButton
      aria-label={LABEL_FOR_MODE[mode]}
      aria-pressed={mode !== 'system' ? resolvedTheme === 'dark' : undefined}
      title={LABEL_FOR_MODE[mode]}
      icon={<Icon name={iconName} />}
      size={size}
      variant="ghost"
      className={className}
      onClick={handleClick}
    />
  );
}
