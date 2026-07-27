// ===========================================
// TEMPLATES - Page-level layout structures
// ===========================================
// Page-level objects that place components into
// a layout and articulate the design's structure
// Examples: Page layouts, Grids, Containers

// Container - Centered content wrapper (from legacy components)
export { Container } from '../components/ui/container';
export type { ContainerProps, ContainerSize } from '../components/ui/container';

// Stack - Flexbox layout helper (from legacy components)
export { Stack } from '../components/ui/stack';
export type { StackProps, StackDirection, StackAlign, StackJustify, StackSpacing } from '../components/ui/stack';

// Grid - CSS Grid layout
export { Grid } from '../components/ui/grid';
export type { GridProps } from '../components/ui/grid';

// PageLayout - Full page layout with header and sidebar
export { PageLayout } from '../components/ui/page-layout';
export type { PageLayoutProps } from '../components/ui/page-layout';

// EmptyState - Empty data placeholder
export { EmptyState } from '../components/ui/empty-state';
export type { EmptyStateProps } from '../components/ui/empty-state';

// ErrorState - Error display placeholder
export { ErrorState } from '../components/ui/error-state';
export type { ErrorStateProps } from '../components/ui/error-state';
