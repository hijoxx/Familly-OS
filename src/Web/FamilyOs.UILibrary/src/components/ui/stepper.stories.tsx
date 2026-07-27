import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';
import {
  Stepper,
  StepperDescription,
  StepperIndicator,
  StepperItem,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from './stepper';

const STEPS = [
  { title: 'Account', description: 'Your details' },
  { title: 'Install', description: 'Find FamilyOs' },
  { title: 'Logging', description: 'Enable document' },
  { title: 'Done', description: 'Start uploading' },
] as const;

function StepperDemo({
  value,
  orientation,
  onValueChange,
}: {
  value: number;
  orientation?: 'horizontal' | 'vertical';
  onValueChange?: (step: number) => void;
}) {
  return (
    <Stepper value={value} orientation={orientation} onValueChange={onValueChange} aria-label="Setup">
      {STEPS.map((s, i) => (
        <StepperItem key={s.title} step={i}>
          <StepperTrigger>
            <StepperIndicator />
            <span className="flex flex-col">
              <StepperTitle>{s.title}</StepperTitle>
              <StepperDescription>{s.description}</StepperDescription>
            </span>
          </StepperTrigger>
          {i < STEPS.length - 1 && <StepperSeparator />}
        </StepperItem>
      ))}
    </Stepper>
  );
}

const meta: Meta<typeof Stepper> = {
  title: 'Molecules/Stepper',
  component: Stepper,
  parameters: { layout: 'padded' },
  argTypes: {
    orientation: { control: 'radio', options: ['horizontal', 'vertical'] },
    value: { control: { type: 'number', min: 0, max: 3 } },
  },
};
export default meta;
type Story = StoryObj<typeof Stepper>;

export const Horizontal: Story = {
  render: () => (
    <div className="w-[640px]">
      <StepperDemo value={1} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // The active step exposes aria-current="step".
    await expect(canvas.getByText('Install').closest('button')).toHaveAttribute('aria-current', 'step');
  },
};

export const Vertical: Story = {
  render: () => (
    <div className="w-[320px]">
      <StepperDemo value={2} orientation="vertical" />
    </div>
  ),
};

export const FirstStep: Story = {
  render: () => (
    <div className="w-[640px]">
      <StepperDemo value={0} />
    </div>
  ),
};

export const AllCompleted: Story = {
  render: () => (
    <div className="w-[640px]">
      <StepperDemo value={4} />
    </div>
  ),
};

export const Interactive: Story = {
  render: () => {
    const Demo = () => {
      const [step, setStep] = useState(0);
      return (
        <div className="flex w-[640px] flex-col gap-6">
          <StepperDemo value={step} onValueChange={setStep} />
          <p className="text-sm text-muted-foreground">Active step: {step + 1} / 4</p>
        </div>
      );
    };
    return <Demo />;
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText('Logging'));
    await expect(canvas.getByText('Active step: 3 / 4')).toBeInTheDocument();
    await expect(canvas.getByText('Logging').closest('button')).toHaveAttribute('aria-current', 'step');
  },
};
