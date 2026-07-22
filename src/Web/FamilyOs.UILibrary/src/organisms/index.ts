// ===========================================
// ORGANISMS - Complex UI components
// ===========================================

// Table - Basic table display
export { Table } from '../components/ui/table';
export type { TableProps, TableColumn, TableRow } from '../components/ui/table';

// DropdownMenu - Contextual menu with actions
export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuGroup,
  DropdownMenuCheckboxItem,
} from '../components/ui/dropdown-menu';
export type {
  DropdownMenuProps,
  DropdownMenuTriggerProps,
  DropdownMenuContentProps,
  DropdownMenuItemProps,
  DropdownMenuLabelProps,
  DropdownMenuSeparatorProps,
  DropdownMenuGroupProps,
  DropdownMenuCheckboxItemProps,
} from '../components/ui/dropdown-menu';

// Dialog / Sheet — Radix-native compound API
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
} from '../components/ui/dialog';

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
} from '../components/ui/sheet';

// Navbar - Navigation header
export { Navbar, NavItem } from '../components/ui/navbar';
export type { NavbarProps, NavItemProps } from '../components/ui/navbar';

// Tabs (Radix-native)
export {
  Tabs,
  Tabs as TabsRoot,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '../components/ui/tabs';

// Card - Content container
export { Card } from '../components/ui/card';
export type { CardProps } from '../components/ui/card';

// Sidebar - Navigation sidebar
export { Sidebar } from '../components/ui/sidebar';
export type { SidebarProps, SidebarSection, SidebarNavItem } from '../components/ui/sidebar';
