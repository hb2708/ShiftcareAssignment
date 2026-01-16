import React from 'react';
import { View, Alert } from 'react-native';
import { screen, fireEvent, waitFor, act } from '@testing-library/react-native';
import { MyBookingsScreen } from '../MyBookingsScreen';
import { renderWithProviders } from '../../../../test/test-utils';
import { addBooking } from '../../slices/bookingSlice';

describe('MyBookingsScreen Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(Alert, 'alert');
  });

  it('renders empty state when no bookings exist', () => {
    renderWithProviders(<MyBookingsScreen />);

    expect(screen.getByText('No Bookings Yet')).toBeTruthy();
    expect(
      screen.getByText('Your booked appointments will appear here.')
    ).toBeTruthy();
  });

  it('renders list of bookings', async () => {
    const { store } = renderWithProviders(<View />);

    await store.dispatch(
      addBooking({
        id: 'booking-1',
        slotId: 'slot-1',
        doctorId: 'Christy Schumm',
        doctorName: 'Christy Schumm',
        startIso: new Date().toISOString(),
        timestamp: Date.now(),
        synced: false,
      })
    );

    renderWithProviders(<MyBookingsScreen />, { store });

    expect(screen.getByText('Christy Schumm')).toBeTruthy();
  });

  it('marks booking as pending cancellation when cancelled', async () => {
    const { store } = renderWithProviders(<View />);

    await store.dispatch(
      addBooking({
        id: 'booking-cancel',
        slotId: 'slot-cancel',
        doctorId: 'Dr. Cancel',
        doctorName: 'Dr. Cancel',
        startIso: new Date().toISOString(),
        timestamp: Date.now(),
        synced: true,
      })
    );

    renderWithProviders(<MyBookingsScreen />, { store });

    // Find and press cancel button
    const cancelButton = screen.getByText('Cancel Appointment');
    fireEvent.press(cancelButton);

    // Alert should be shown
    expect(Alert.alert).toHaveBeenCalledWith(
      'Cancel Booking',
      'Are you sure you want to cancel?',
      expect.any(Array)
    );

    // Simulate pressing "Yes"
    const alertCall = (Alert.alert as jest.Mock).mock.calls[0];
    const yesButton = alertCall[2].find((b: any) => b.text === 'Yes');
    await act(async () => {
      yesButton.onPress();
    });

    // Booking should show pending state (not removed immediately)
    await waitFor(() => {
      expect(screen.getByText('Cancelling...')).toBeTruthy();
      expect(screen.getByText('Cancellation Pending...')).toBeTruthy();
    });
  });

  it('removes unsynced booking immediately when cancelled', async () => {
    const { store } = renderWithProviders(<View />);

    // Add an UNSYNCED booking (synced: false)
    await store.dispatch(
      addBooking({
        id: 'booking-unsynced',
        slotId: 'slot-unsynced',
        doctorId: 'Dr. Unsynced',
        doctorName: 'Dr. Unsynced',
        startIso: new Date().toISOString(),
        timestamp: Date.now(),
        synced: false, // Never synced to server
      })
    );

    renderWithProviders(<MyBookingsScreen />, { store });

    // Verify booking exists
    expect(screen.getByText('Dr. Unsynced')).toBeTruthy();

    // Find and press cancel button
    const cancelButton = screen.getByText('Cancel Appointment');
    fireEvent.press(cancelButton);

    // Simulate pressing "Yes"
    const alertCall = (Alert.alert as jest.Mock).mock.calls[0];
    const yesButton = alertCall[2].find((b: any) => b.text === 'Yes');
    await act(async () => {
      yesButton.onPress();
    });

    // Unsynced booking should be removed immediately (not show pending state)
    await waitFor(() => {
      expect(screen.queryByText('Dr. Unsynced')).toBeNull();
    });
  });
});
