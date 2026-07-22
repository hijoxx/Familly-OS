// ===========================================
// FAMILYOS UI LIBRARY — ATOMIC DESIGN
// ===========================================
// Brad Frost's hierarchy: Atoms → Molecules → Organisms → Templates → Blocks.
// Consumers should NOT need to know which primitive (shadcn, radix, motion,
// recharts, …) backs a component. Always import from `@familyos/ui-library`.

import './styles/tokens.css';
import './styles/globals.css';

// Utilities
export { cn } from './lib/utils';

// ===========================================
// ATOMS
// ===========================================

export { Button } from './components/ui/button';
export type { ButtonProps, ButtonVariant, ButtonSize } from './components/ui/button';
export { buttonVariants } from './components/ui/button-variants';

export { IconButton } from './components/ui/icon-button';
export type { IconButtonProps } from './components/ui/icon-button';

export { RippleButton } from './components/ui/ripple-button';
export type { RippleButtonProps } from './components/ui/ripple-button';

export { FlipButton } from './components/ui/flip-button';
export type { FlipButtonProps } from './components/ui/flip-button';

export { Avatar, AvatarRoot, AvatarImage, AvatarFallback } from './components/ui/avatar';
export type { AvatarProps, AvatarSize } from './components/ui/avatar';

export { Badge } from './components/ui/badge';
export type { BadgeProps, BadgeVariant, BadgeSize } from './components/ui/badge';

export { Input } from './components/ui/input';
export type { InputProps } from './components/ui/input';

export { OtpInput } from './components/ui/otp-input';
export type { OtpInputProps } from './components/ui/otp-input';

export { Textarea } from './components/ui/textarea';
export type { TextareaProps } from './components/ui/textarea';

export {
  Select,
  SelectRoot,
  SelectGroup,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectLabel,
  SelectItem,
  SelectSeparator,
  SelectScrollUpButton,
  SelectScrollDownButton,
} from './components/ui/select';
export type { SelectProps, SelectOption } from './components/ui/select';

export { Checkbox, CheckboxRoot, CheckboxIndicator } from './components/ui/checkbox';
export type { CheckboxProps } from './components/ui/checkbox';

export { Switch, SwitchRoot, SwitchThumb } from './components/ui/switch';
export type { SwitchProps } from './components/ui/switch';

export {
  Radio,
  RadioGroup,
  RadioGroupRoot,
  RadioGroupItem,
  RadioGroupIndicator,
} from './components/ui/radio';
export type { RadioProps, RadioGroupProps } from './components/ui/radio';

export { Label, LabelRoot } from './components/ui/label';
export type { LabelProps } from './components/ui/label';

export { Icon } from './components/ui/icon';
export type { IconProps, IconName } from './components/ui/icon';

export { Tag } from './components/ui/tag';
export type { TagProps, TagVariant } from './components/ui/tag';

export { Kbd, KeySymbols } from './components/ui/kbd';
export type { KbdProps, KeySymbol } from './components/ui/kbd';

export { Divider } from './components/ui/divider';
export type { DividerProps } from './components/ui/divider';

export { Spacer } from './components/ui/spacer';
export type { SpacerProps } from './components/ui/spacer';

export { Separator } from './components/ui/separator';

export { Loader } from './components/ui/loader';
export type { LoaderProps } from './components/ui/loader';

export { Skeleton } from './components/ui/skeleton';
export type { SkeletonProps } from './components/ui/skeleton';

export { Progress } from './components/ui/progress';

export {
  Stepper,
  StepperItem,
  StepperTrigger,
  StepperIndicator,
  StepperSeparator,
  StepperTitle,
  StepperDescription,
} from './components/ui/stepper';
export type {
  StepperProps,
  StepperItemProps,
  StepperTriggerProps,
  StepperIndicatorProps,
  StepperSeparatorProps,
  StepperOrientation,
  StepperItemState,
} from './components/ui/stepper';

export { Slider } from './components/ui/slider';

export { AspectRatio } from './components/ui/aspect-ratio';

export { Toggle, toggleVariants } from './components/ui/toggle';

// ===========================================
// MOLECULES
// ===========================================

export { Alert } from './components/ui/alert';
export type { AlertProps, AlertVariant } from './components/ui/alert';

export { Breadcrumbs, BreadcrumbItem } from './components/ui/breadcrumbs';
export type { BreadcrumbsProps, BreadcrumbItemProps } from './components/ui/breadcrumbs';

export { SearchBar } from './components/ui/search-bar';
export type { SearchBarProps, SearchBarVariant } from './components/ui/search-bar';

export { DesktopAppCta } from './components/ui/desktop-app-cta';
export type { DesktopAppCtaProps } from './components/ui/desktop-app-cta';

export { StatsCard } from './components/ui/stats-card';
export type { StatsCardProps, StatsCardVariant } from './components/ui/stats-card';

export { InputGroup } from './components/ui/input-group';
export type { InputGroupProps } from './components/ui/input-group';

export { Card } from './components/ui/card';
export type { CardProps } from './components/ui/card';

export { ToggleGroup, ToggleGroupItem } from './components/ui/toggle-group';

export {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from './components/ui/tooltip';

export {
  Popover,
  PopoverAnchor,
  PopoverContent,
  PopoverTrigger,
} from './components/ui/popover';

export { HoverCard, HoverCardContent, HoverCardTrigger } from './components/ui/hover-card';

export { DatePicker } from './components/ui/date-picker';
export type { DatePickerProps } from './components/ui/date-picker';
export { DateTimePicker } from './components/ui/date-time-picker';
export type { DateTimePickerProps } from './components/ui/date-time-picker';

export { Combobox } from './components/ui/combobox';
export type { ComboboxOption, ComboboxProps } from './components/ui/combobox';

export {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from './components/ui/pagination';

export { AvatarGroup } from './components/ui/avatar-group';
export type { AvatarGroupProps } from './components/ui/avatar-group';

// ===========================================
// ORGANISMS
// ===========================================

export {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from './components/ui/accordion';
export type {
  AccordionContentProps,
  AccordionItemProps,
  AccordionProps,
  AccordionTriggerProps,
} from './components/ui/accordion';

export {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from './components/ui/collapsible';

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
} from './components/ui/dialog';

export {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogOverlay,
  AlertDialogPortal,
  AlertDialogTitle,
  AlertDialogTrigger,
} from './components/ui/alert-dialog';

export {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetOverlay,
  SheetPortal,
  SheetTitle,
  SheetTrigger,
} from './components/ui/sheet';

export {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerOverlay,
  DrawerPortal,
  DrawerTitle,
  DrawerTrigger,
} from './components/ui/drawer';

export { Sidebar } from './components/ui/sidebar';
export type { SidebarProps, SidebarSection, SidebarNavItem } from './components/ui/sidebar';

export { Navbar, NavItem } from './components/ui/navbar';
export type { NavbarProps, NavItemProps } from './components/ui/navbar';

export {
  Tabs,
  Tabs as TabsRoot,
  TabsContent,
  TabsList,
  TabsTrigger,
} from './components/ui/tabs';

export {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuTrigger,
} from './components/ui/dropdown-menu';
export type {
  DropdownMenuCheckboxItemProps,
  DropdownMenuContentProps,
  DropdownMenuGroupProps,
  DropdownMenuItemProps,
  DropdownMenuLabelProps,
  DropdownMenuProps,
  DropdownMenuSeparatorProps,
  DropdownMenuTriggerProps,
} from './components/ui/dropdown-menu';

export {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuPortal,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from './components/ui/context-menu';

export {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarGroup,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarPortal,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from './components/ui/menubar';

export {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuIndicator,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  NavigationMenuViewport,
  navigationMenuTriggerStyle,
} from './components/ui/navigation-menu';

export {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  useFormField,
} from './components/ui/form';

export { Calendar } from './components/ui/calendar';
export type { CalendarProps } from './components/ui/calendar';

export {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from './components/ui/carousel';

export {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from './components/ui/command';

export { Table } from './components/ui/table';
export type { TableProps, TableColumn, TableRow } from './components/ui/table';

export { DataTable, type ColumnDef } from './components/ui/data-table';

export { ScrollArea, ScrollBar } from './components/ui/scroll-area';

export {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from './components/ui/resizable';

export {
  Toaster,
  toast,
  ToastProvider,
  ToastViewport,
  ToastRoot,
  ToastTitle,
  ToastDescription,
  ToastAction,
  ToastClose,
  type ToastVariant,
} from './components/ui/toast';
export { useToast } from './components/ui/use-toast';
export type { ToasterToast, ToastOptions, ToastHandle } from './components/ui/use-toast';

export { NotificationList } from './components/ui/notification-list';
export type { NotificationListProps, NotificationItem } from './components/ui/notification-list';

export { FlipCard } from './components/ui/flip-card';
export type { FlipCardProps } from './components/ui/flip-card';

// Charts (recharts-backed shadcn chart primitive)
export {
  ChartContainer,
  ChartLegend,
  ChartStyle,
  ChartTooltip,
  ChartTooltipContent,
} from './components/ui/chart';
export type { ChartConfig, ChartConfigItem } from './components/ui/chart';

// ===========================================
// TEMPLATES
// ===========================================

export { Container } from './components/ui/container';
export type { ContainerProps, ContainerSize } from './components/ui/container';

export { Stack } from './components/ui/stack';
export type { StackProps, StackDirection, StackAlign, StackJustify, StackSpacing } from './components/ui/stack';

export { Grid, GridItem } from './components/ui/grid';
export type { GridProps, GridItemProps } from './components/ui/grid';

export { PageLayout } from './components/ui/page-layout';
export type { PageLayoutProps } from './components/ui/page-layout';

export { AppShell } from './components/ui/app-shell';
export type { AppShellProps } from './components/ui/app-shell';

export { EmptyState } from './components/ui/empty-state';
export type { EmptyStateProps } from './components/ui/empty-state';

export { ErrorState } from './components/ui/error-state';
export type { ErrorStateProps } from './components/ui/error-state';

export { UnauthorizedPage } from './components/ui/unauthorized-page';
export type { UnauthorizedPageProps, UnauthorizedKind } from './components/ui/unauthorized-page';

export { ErrorBoundary } from './components/ui/error-boundary';

export { GradientBackground } from './components/ui/gradient-background';
export type { GradientBackgroundProps } from './components/ui/gradient-background';

export { StarsBackground } from './components/ui/stars-background';
export type { StarsBackgroundProps } from './components/ui/stars-background';

// ===========================================
// BLOCKS — full compositional UIs
// ===========================================

export { LoginBlock } from './components/blocks/login-block';
export type { LoginBlockProps } from './components/blocks/login-block';

export { SidebarLayoutBlock } from './components/blocks/sidebar-layout-block';
export type { SidebarLayoutBlockProps } from './components/blocks/sidebar-layout-block';

export { SidebarInsetBlock } from './components/blocks/sidebar-inset-block';
export type { SidebarInsetBlockProps } from './components/blocks/sidebar-inset-block';

export { DashboardLayoutBlock } from './components/blocks/dashboard-layout-block';
export type {
  DashboardLayoutBlockProps,
  DashboardCrumb,
} from './components/blocks/dashboard-layout-block';

export { AreaChartBlock } from './components/blocks/area-chart-block';
export type { AreaChartBlockProps } from './components/blocks/area-chart-block';

export { BarChartBlock } from './components/blocks/bar-chart-block';
export type { BarChartBlockProps } from './components/blocks/bar-chart-block';

export { LineChartBlock } from './components/blocks/line-chart-block';
export type { LineChartBlockProps } from './components/blocks/line-chart-block';

export { PieChartBlock } from './components/blocks/pie-chart-block';
export type { PieChartBlockProps } from './components/blocks/pie-chart-block';

export { RadarChartBlock } from './components/blocks/radar-chart-block';
export type { RadarChartBlockProps } from './components/blocks/radar-chart-block';

export { RadialChartBlock } from './components/blocks/radial-chart-block';
export type { RadialChartBlockProps } from './components/blocks/radial-chart-block';

// ===========================================
// THEMING
// ===========================================

export { ThemeProvider, useTheme, ThemeToggle } from './theme';
export type {
  AppName,
  ThemeMode,
  ResolvedTheme,
  ThemeContextValue,
  ThemeProviderProps,
  ThemeToggleProps,
} from './theme';

// ===========================================
// I18N
// ===========================================

export { UiKeys, uiLibraryTranslations, LocaleSwitcher } from './i18n';
export type { UiKey, LocaleSwitcherProps } from './i18n';
