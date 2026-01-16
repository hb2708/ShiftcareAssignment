import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { TimeSlotGrid } from '../TimeSlotGrid';
import { Slot } from '../../hooks/useSlots';
import { theme } from '../../../../theme';

const mockSlots: Slot[] = [
  {
    id: '1',
    displayTime: '09:00 AM',
    startIso: '2026-01-16T09:00:00Z',
    endIso: '2026-01-16T09:30:00Z',
    status: 'available',
  },
  {
    id: '2',
    displayTime: '09:30 AM',
    startIso: '2026-01-16T09:30:00Z',
    endIso: '2026-01-16T10:00:00Z',
    status: 'booked',
  },
];

describe('TimeSlotGrid', () => {
  it('renders available slots', () => {
    const onSelectSlot = jest.fn();
    const { getByText } = render(
      <TimeSlotGrid slots={mockSlots} onSelectSlot={onSelectSlot} />
    );

    expect(getByText('09:00 AM')).toBeTruthy();
    expect(getByText('Booked')).toBeTruthy();
  });

  it('calls onSelectSlot when an available slot is pressed', () => {
    const onSelectSlot = jest.fn();
    const { getByText } = render(
      <TimeSlotGrid slots={mockSlots} onSelectSlot={onSelectSlot} />
    );

    fireEvent.press(getByText('09:00 AM'));
    expect(onSelectSlot).toHaveBeenCalledWith(mockSlots[0]);
  });

  it('does not call onSelectSlot when a booked slot is pressed', () => {
    const onSelectSlot = jest.fn();
    const { getByText } = render(
      <TimeSlotGrid slots={mockSlots} onSelectSlot={onSelectSlot} />
    );

    fireEvent.press(getByText('Booked'));
    expect(onSelectSlot).not.toHaveBeenCalled();
  });

  it('renders a selected slot with special styling', () => {
    const onSelectSlot = jest.fn();
    const { getByTestId } = render(
      <TimeSlotGrid
        slots={mockSlots}
        selectedSlotId="1"
        onSelectSlot={onSelectSlot}
      />
    );

    const slot = getByTestId('slot-1');
    expect(slot).toHaveStyle({
      backgroundColor: theme.colors.primary,
      borderColor: theme.colors.primary,
    });
  });

  it('renders empty message when no slots provided', () => {
    const onSelectSlot = jest.fn();
    const { getByText } = render(
      <TimeSlotGrid slots={[]} onSelectSlot={onSelectSlot} />
    );

    expect(getByText('No available slots for this date.')).toBeTruthy();
  });
});
