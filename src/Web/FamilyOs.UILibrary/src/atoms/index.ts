// ===========================================
// ATOMS - Basic building blocks
// ===========================================
// The foundational elements of the design system
// Cannot be broken down further without losing meaning

// Interactive
export { Button } from '../components/ui/button';
export type { ButtonProps, ButtonVariant, ButtonSize } from '../components/ui/button';

export { IconButton } from '../components/ui/icon-button';
export type { IconButtonProps } from '../components/ui/icon-button';

// Form Elements
export { Input } from '../components/ui/input';
export type { InputProps } from '../components/ui/input';

export { Textarea } from '../components/ui/textarea';
export type { TextareaProps } from '../components/ui/textarea';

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
} from '../components/ui/select';
export type { SelectProps, SelectOption } from '../components/ui/select';

export { Checkbox, CheckboxRoot, CheckboxIndicator } from '../components/ui/checkbox';
export type { CheckboxProps } from '../components/ui/checkbox';

export { Switch, SwitchRoot, SwitchThumb } from '../components/ui/switch';
export type { SwitchProps } from '../components/ui/switch';

export { Label, LabelRoot } from '../components/ui/label';
export type { LabelProps } from '../components/ui/label';

// Display
export { Avatar } from '../components/ui/avatar';
export type { AvatarProps, AvatarSize } from '../components/ui/avatar';

export { Badge } from '../components/ui/badge';
export type { BadgeProps, BadgeVariant, BadgeSize } from '../components/ui/badge';

export { Tag } from '../components/ui/tag';
export type { TagProps, TagVariant } from '../components/ui/tag';

export { Icon } from '../components/ui/icon';
export type { IconProps, IconName } from '../components/ui/icon';

// Layout
export { Divider } from '../components/ui/divider';
export type { DividerProps } from '../components/ui/divider';

export { Spacer } from '../components/ui/spacer';

// Disclosure
export { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '../components/ui/accordion';
export type { AccordionProps, AccordionItemProps, AccordionTriggerProps, AccordionContentProps } from '../components/ui/accordion';

// InputGroup - Input with addons/elements
export { InputGroup } from '../components/ui/input-group';
export type { InputGroupProps } from '../components/ui/input-group';

// OtpInput - Verification code input
export { OtpInput } from '../components/ui/otp-input';
export type { OtpInputProps } from '../components/ui/otp-input';

// Radio - Radio buttons and groups
export {
  Radio,
  RadioGroup,
  RadioGroupRoot,
  RadioGroupItem,
  RadioGroupIndicator,
} from '../components/ui/radio';
export type { RadioProps, RadioGroupProps } from '../components/ui/radio';

// Kbd - Keyboard key display
export { Kbd, KeySymbols } from '../components/ui/kbd';
export type { KbdProps, KeySymbol } from '../components/ui/kbd';
export type { SpacerProps } from '../components/ui/spacer';

// Feedback
export { Loader } from '../components/ui/loader';
export type { LoaderProps } from '../components/ui/loader';

export { Skeleton } from '../components/ui/skeleton';
export type { SkeletonProps } from '../components/ui/skeleton';
