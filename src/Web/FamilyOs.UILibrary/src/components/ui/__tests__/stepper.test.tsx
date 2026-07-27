import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  Stepper,
  StepperIndicator,
  StepperItem,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from '../stepper';

const STEPS = ['One', 'Two', 'Three'];

function renderStepper(props: Partial<React.ComponentProps<typeof Stepper>> = {}) {
  return render(
    <Stepper aria-label="Setup" {...props}>
      {STEPS.map((title, i) => (
        <StepperItem key={title} step={i}>
          <StepperTrigger>
            <StepperIndicator />
            <StepperTitle>{title}</StepperTitle>
          </StepperTrigger>
          {i < STEPS.length - 1 && <StepperSeparator />}
        </StepperItem>
      ))}
    </Stepper>,
  );
}

describe('Stepper', () => {
  it('marks the active step with aria-current="step"', () => {
    renderStepper({ value: 1 });
    expect(screen.getByText('Two').closest('button')).toHaveAttribute('aria-current', 'step');
    expect(screen.getByText('One').closest('button')).not.toHaveAttribute('aria-current');
  });

  it('renders a check for completed steps and the number for upcoming ones', () => {
    const { container } = renderStepper({ value: 1 });
    // Step "One" (index 0) is completed -> check icon (svg), not the digit "1".
    const oneIndicator = screen.getByText('One').closest('button')!.querySelector('span');
    expect(oneIndicator!.querySelector('svg')).not.toBeNull();
    // Step "Three" (index 2) is upcoming -> shows its 1-based number.
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(container.querySelector('[data-state="completed"]')).not.toBeNull();
  });

  it('calls onValueChange with the clicked step index', () => {
    const onValueChange = vi.fn();
    renderStepper({ value: 0, onValueChange });
    fireEvent.click(screen.getByText('Three'));
    expect(onValueChange).toHaveBeenCalledWith(2);
  });

  it('advances on click when uncontrolled', () => {
    renderStepper({ defaultValue: 0 });
    fireEvent.click(screen.getByText('Two'));
    expect(screen.getByText('Two').closest('button')).toHaveAttribute('aria-current', 'step');
  });

  it('disables triggers when controlled without a change handler', () => {
    renderStepper({ value: 0 });
    expect(screen.getByText('Two').closest('button')).toBeDisabled();
  });

  it('reflects orientation on the root group', () => {
    const { container } = renderStepper({ value: 0, orientation: 'vertical' });
    expect(container.querySelector('[role="group"]')).toHaveAttribute('data-orientation', 'vertical');
  });

  it('merges a custom className on the root', () => {
    const { container } = renderStepper({ value: 0, className: 'custom-x' });
    expect(container.querySelector('[role="group"]')).toHaveClass('custom-x');
  });
});
