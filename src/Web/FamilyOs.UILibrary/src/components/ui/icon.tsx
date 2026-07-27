import {
  AlertCircle,
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BarChart3,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Download,
  Edit,
  Eye,
  EyeOff,
  File,
  Filter,
  Folder,
  HelpCircle,
  Home,
  Image as ImageIcon,
  Info,
  Link as LinkIcon,
  LogIn,
  LogOut,
  Mail,
  Map,
  Menu,
  Minus,
  Monitor,
  Moon,
  MoreHorizontal,
  MoreVertical,
  Phone,
  Plus,
  Search,
  Settings,
  Shield,
  Sun,
  Sword,
  Trash2,
  Trophy,
  Upload,
  User,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react';
import { forwardRef, type SVGAttributes } from 'react';
import { cn } from '../../lib/utils';

// Library-wide icon set is lucide-react. The `Icon` wrapper kept its
// `name` prop API so the ~50 consumers don't break; under the hood every
// name now resolves to a proper Lucide icon (professional set, kept in
// sync via npm, accessible by default). Consumers can also import any
// lucide icon directly when they need something not in the manifest.

export type IconName =
  | 'search' | 'filter' | 'plus' | 'minus' | 'check' | 'x'
  | 'chevron-left' | 'chevron-right' | 'chevron-up' | 'chevron-down'
  | 'arrow-left' | 'arrow-right' | 'arrow-up' | 'arrow-down'
  | 'menu' | 'more-vertical' | 'more-horizontal'
  | 'edit' | 'trash' | 'download' | 'upload'
  | 'user' | 'users' | 'settings' | 'calendar' | 'clock'
  | 'mail' | 'phone' | 'home' | 'folder' | 'file' | 'image' | 'link'
  | 'eye' | 'eye-off' | 'alert-circle' | 'alert-triangle' | 'info' | 'help-circle'
  | 'sun' | 'moon' | 'monitor' | 'log-in' | 'log-out'
  | 'trophy' | 'shield' | 'sword' | 'map' | 'bar-chart';

const REGISTRY: Record<IconName, LucideIcon> = {
  search: Search,
  filter: Filter,
  plus: Plus,
  minus: Minus,
  check: Check,
  x: X,
  'chevron-left': ChevronLeft,
  'chevron-right': ChevronRight,
  'chevron-up': ChevronUp,
  'chevron-down': ChevronDown,
  'arrow-left': ArrowLeft,
  'arrow-right': ArrowRight,
  'arrow-up': ArrowUp,
  'arrow-down': ArrowDown,
  menu: Menu,
  'more-vertical': MoreVertical,
  'more-horizontal': MoreHorizontal,
  edit: Edit,
  trash: Trash2,
  download: Download,
  upload: Upload,
  user: User,
  users: Users,
  settings: Settings,
  calendar: Calendar,
  clock: Clock,
  mail: Mail,
  phone: Phone,
  home: Home,
  folder: Folder,
  file: File,
  image: ImageIcon,
  link: LinkIcon,
  eye: Eye,
  'eye-off': EyeOff,
  'alert-circle': AlertCircle,
  'alert-triangle': AlertTriangle,
  info: Info,
  'help-circle': HelpCircle,
  sun: Sun,
  moon: Moon,
  monitor: Monitor,
  'log-in': LogIn,
  'log-out': LogOut,
  trophy: Trophy,
  shield: Shield,
  sword: Sword,
  map: Map,
  'bar-chart': BarChart3,
};

const sizeClasses = {
  xs: 'size-3',
  sm: 'size-4',
  md: 'size-5',
  lg: 'size-6',
  xl: 'size-8',
} as const;

export interface IconProps extends Omit<SVGAttributes<SVGSVGElement>, 'color'> {
  name: IconName;
  size?: keyof typeof sizeClasses;
  color?: string;
  /** Stroke width override (default 2). */
  strokeWidth?: number;
}

export const Icon = forwardRef<SVGSVGElement, IconProps>(
  ({ name, size = 'md', color, strokeWidth = 2, className, ...props }, ref) => {
    const LucideComp = REGISTRY[name];
    return (
      <LucideComp
        ref={ref}
        className={cn('inline-block shrink-0', sizeClasses[size], className)}
        stroke={color ?? 'currentColor'}
        strokeWidth={strokeWidth}
        aria-hidden={props['aria-label'] ? undefined : 'true'}
        {...props}
      />
    );
  },
);

Icon.displayName = 'Icon';
