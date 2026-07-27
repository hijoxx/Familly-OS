import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '../accordion';

function BasicAccordion() {
  return (
    <Accordion type="single" collapsible>
      <AccordionItem value="one">
        <AccordionTrigger>First</AccordionTrigger>
        <AccordionContent>First body</AccordionContent>
      </AccordionItem>
      <AccordionItem value="two">
        <AccordionTrigger>Second</AccordionTrigger>
        <AccordionContent>Second body</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

describe('Accordion', () => {
  it('hides content by default', () => {
    render(<BasicAccordion />);
    expect(screen.queryByText('First body')).not.toBeInTheDocument();
  });

  it('opens an item when its trigger is clicked', async () => {
    render(<BasicAccordion />);
    await userEvent.click(screen.getByRole('button', { name: 'First' }));
    expect(await screen.findByText('First body')).toBeVisible();
  });

  it('sets aria-expanded on the open trigger', async () => {
    render(<BasicAccordion />);
    const trigger = screen.getByRole('button', { name: 'First' });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
  });

  it('closes an open item when the trigger is clicked again', async () => {
    render(<BasicAccordion />);
    const trigger = screen.getByRole('button', { name: 'First' });
    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });
});
