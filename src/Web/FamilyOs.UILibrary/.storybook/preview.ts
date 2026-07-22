import type { Preview } from "@storybook/react";
import '../src/styles/globals.css';
import '../src/styles/tokens.css';

const preview: Preview = {
  parameters: {
    a11y: { test: 'todo' },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    backgrounds: {
      default: 'light',
      values: [
        { name: 'light', value: '#F4F3F2' },
        { name: 'dark', value: '#0F172A' },
        { name: 'white', value: '#FFFFFF' },
      ],
    },
    layout: 'centered',
    options: {
      storySort: {
        method: 'alphabetical',
        order: [
          'Introduction',
          'Design Tokens',
          'Atoms',
          [
            'Button',
            'IconButton',
            'RippleButton',
            'FlipButton',
            'Input',
            'InputGroup',
            'OtpInput',
            'Textarea',
            'Select',
            'Checkbox',
            'Radio',
            'Switch',
            'Toggle',
            'Slider',
            'Label',
            'Avatar',
            'Badge',
            'Tag',
            'Icon',
            'Kbd',
            'Divider',
            'Spacer',
            'Separator',
            'Loader',
            'Skeleton',
            'Progress',
          ],
          'Molecules',
          [
            'Alert',
            'Breadcrumbs',
            'SearchBar',
            'DatePicker',
            'Combobox',
            'Card',
            'StatsCard',
            'Tooltip',
            'Popover',
            'HoverCard',
            'Pagination',
            'AvatarGroup',
          ],
          'Organisms',
          [
            'Sidebar',
            'Navbar',
            'Tabs',
            'Accordion',
            'Collapsible',
            'Dialog',
            'AlertDialog',
            'Drawer',
            'Sheet',
            'DropdownMenu',
            'ContextMenu',
            'Menubar',
            'NavigationMenu',
            'Calendar',
            'Carousel',
            'Command',
            'Form',
            'Table',
            'DataTable',
            'Chart',
            'ScrollArea',
            'Resizable',
          ],
          'Templates',
          [
            'Container',
            'Stack',
            'Grid',
            'PageLayout',
            'AppShell',
            'EmptyState',
            'ErrorState',
            'UnauthorizedPage',
            'ErrorBoundary',
            'GradientBackground',
            'StarsBackground',
          ],
          'Blocks',
          [
            'LoginBlock',
            'SidebarLayoutBlock',
            'SidebarInsetBlock',
            'DashboardLayoutBlock',
            'AreaChartBlock',
            'BarChartBlock',
            'LineChartBlock',
            'PieChartBlock',
            'RadarChartBlock',
            'RadialChartBlock',
          ],
          'Pages',
        ],
      },
    },
  },
  globalTypes: {
    theme: {
      description: 'Theme',
      defaultValue: 'light',
      toolbar: {
        title: 'Theme',
        icon: 'paintbrush',
        items: [
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' },
        ],
        dynamicTitle: true,
      },
    },
  },
  decorators: [
    (Story, context) => {
      const theme = context.globals.theme ?? 'light';
      if (typeof document !== 'undefined') {
        document.documentElement.dataset.theme = theme;
      }
      return Story();
    },
  ],
  tags: ['autodocs'],
};

export default preview;
