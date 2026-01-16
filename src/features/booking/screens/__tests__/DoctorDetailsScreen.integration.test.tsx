import React from 'react';
import { View, Alert } from 'react-native';
import { screen, fireEvent, waitFor, act } from '@testing-library/react-native';
import { DoctorDetailsScreen } from '../DoctorDetailsScreen';
import { renderWithProviders } from '../../../../test/test-utils';
import { mockApiResponse } from '../../../../test/mockData';
import { fetchDoctors } from '../../slices/doctorSlice';

const mockRoute = {
  params: { doctorName: 'Christy Schumm' },
};

const mockNavigation = {
  navigate: jest.fn(),
  setOptions: jest.fn(),
  goBack: jest.fn(),
};

describe('DoctorDetailsScreen Integration', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-01-16T00:00:00Z'));
    jest.clearAllMocks();
    jest.spyOn(Alert, 'alert');
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  const setupStoreWithDoctors = async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => mockApiResponse,
    });

    const { store } = renderWithProviders(<View />);
    await act(async () => {
      await store.dispatch(fetchDoctors());
    });
    return store;
  };

  it('renders "Doctor not found" when doctor is missing', async () => {
    const { store } = renderWithProviders(<View />);
    renderWithProviders(
      <DoctorDetailsScreen
        route={{ params: { doctorName: 'Unknown' } } as any}
        navigation={mockNavigation as any}
      />,
      { store }
    );

    expect(screen.getByText('Doctor not found')).toBeTruthy();
  });

  it('renders doctor details and available slots for a future day', async () => {
    const store = await setupStoreWithDoctors();

    renderWithProviders(
      <DoctorDetailsScreen
        route={mockRoute as any}
        navigation={mockNavigation as any}
      />,
      { store }
    );

    expect(screen.getByText('Christy Schumm')).toBeTruthy();

    const mondayButton = await screen.findByText('19');
    fireEvent.press(mondayButton);

    await waitFor(() => {
      const slotButtons = screen.queryAllByTestId(/slot-/);
      expect(slotButtons.length).toBeGreaterThan(0);
    });
  });

  it('allows selecting a slot and booking it', async () => {
    const store = await setupStoreWithDoctors();

    renderWithProviders(
      <DoctorDetailsScreen
        route={mockRoute as any}
        navigation={mockNavigation as any}
      />,
      { store }
    );

    // Select Monday 19
    const mondayButton = await screen.findByText('19');
    fireEvent.press(mondayButton);

    let slotButton: any;
    await waitFor(() => {
      const buttons = screen.getAllByTestId(/slot-/);
      slotButton = buttons.find((b) => !b.props.accessibilityState?.disabled);
      expect(slotButton).toBeTruthy();
    });

    fireEvent.press(slotButton!);

    // Use testID for the book button
    const bookButton = screen.getByTestId('book-button');
    fireEvent.press(bookButton);

    expect(screen.getByText('Confirm Appointment')).toBeTruthy();

    const confirmButton = screen.getByText('Confirm');
    fireEvent.press(confirmButton);

    // Verify it's being submitted (button should be disabled)
    expect(bookButton.props.accessibilityState.disabled).toBe(true);

    // Advance sliders to trigger the 1s timeout
    act(() => {
      jest.advanceTimersByTime(1500);
    });

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        'Success!',
        expect.stringContaining('booked'),
        expect.any(Array)
      );
    });
  });

  it('allows canceling the booking confirmation modal', async () => {
    const store = await setupStoreWithDoctors();

    renderWithProviders(
      <DoctorDetailsScreen
        route={mockRoute as any}
        navigation={mockNavigation as any}
      />,
      { store }
    );

    const mondayButton = await screen.findByText('19');
    fireEvent.press(mondayButton);

    let slotButton: any;
    await waitFor(() => {
      const buttons = screen.getAllByTestId(/slot-/);
      slotButton = buttons[0];
      expect(slotButton).toBeTruthy();
    });

    fireEvent.press(slotButton!);

    const bookButton = screen.getByTestId('book-button');
    fireEvent.press(bookButton);

    expect(screen.getByText('Confirm Appointment')).toBeTruthy();

    const cancelButton = screen.getByText('Cancel');
    fireEvent.press(cancelButton);

    // Modal should be gone
    await waitFor(() => {
      expect(screen.queryByText('Confirm Appointment')).toBeNull();
    });
  });

  it('handles "Already Booked" if slot becomes booked after selection', async () => {
    const store = await setupStoreWithDoctors();

    renderWithProviders(
      <DoctorDetailsScreen
        route={mockRoute as any}
        navigation={mockNavigation as any}
      />,
      { store }
    );

    // 1. Select Monday 19
    const mondayButton = await screen.findByText('19');
    fireEvent.press(mondayButton);

    let slotButton: any;
    let slotId: string = '';
    await waitFor(() => {
      const buttons = screen.getAllByTestId(/slot-/);
      slotButton = buttons[0];
      slotId = slotButton.props.testID.replace('slot-', '');
    });

    // 2. Select it
    fireEvent.press(slotButton);

    // 3. Mark it as booked in the store
    await act(async () => {
      store.dispatch({
        type: 'bookings/addBooking',
        payload: {
          id: 'test-race-id',
          slotId: slotId,
          doctorId: 'Christy Schumm',
          doctorName: 'Christy Schumm',
          startIso: new Date('2026-01-19T10:00:00Z').toISOString(),
          timestamp: Date.now(),
          synced: true,
        },
      });
    });

    // 4. Verify the footer button text changed
    await waitFor(() => {
      expect(screen.getByText('Already Booked')).toBeTruthy();
    });

    const bookButton = screen.getByTestId('book-button');
    expect(bookButton.props.accessibilityState.disabled).toBe(true);
  });

  it('hits defensive guards in handleBook', async () => {
    const store = await setupStoreWithDoctors();
    renderWithProviders(
      <DoctorDetailsScreen
        route={mockRoute as any}
        navigation={mockNavigation as any}
      />,
      { store }
    );

    // Select slot
    const mondayButton = await screen.findByText('19');
    fireEvent.press(mondayButton);
    let slotButton: any;
    await waitFor(() => {
      const buttons = screen.getAllByTestId(/slot-/);
      slotButton = buttons[0];
      expect(slotButton).toBeTruthy();
    });
    fireEvent.press(slotButton);

    // Open Modal
    fireEvent.press(screen.getByTestId('book-button'));

    // 1. Hit isSubmitting guard
    const confirmButton = await screen.findByText('Confirm');

    // Trigger handleBook once
    act(() => {
      fireEvent.press(confirmButton);
    });

    // Wait for re-render to reflect isSubmitting: true
    const bookingText = await screen.findByText('Booking...');
    expect(bookingText).toBeTruthy();

    // Fire press again on the text component
    act(() => {
      fireEvent(bookingText, 'press');
    });

    // 2. Hit missing slot guard
    // Reset isSubmitting by advancing timers
    act(() => {
      jest.advanceTimersByTime(1500);
    });

    // Re-select a slot to re-open the modal
    const mondayButton2 = await screen.findByText('19');
    fireEvent.press(mondayButton2);
    const slotButtons = await screen.findAllByTestId(/slot-/);
    fireEvent.press(slotButtons[1]); // Select second slot
    fireEvent.press(screen.getByTestId('book-button'));

    const confirmButtonFinal = await screen.findByText('Confirm');

    // Break the state by removing matching availabilities
    await act(async () => {
      store.dispatch({
        type: 'doctors/fetchDoctors/fulfilled',
        payload: [
          {
            ...mockApiResponse[0],
            availabilities: [
              {
                dayOfWeek: 'Tuesday',
                startTime: '09:00AM',
                endTime: '10:00AM',
              },
            ],
          },
        ],
      });
    });

    // Confirm button is still there because modal rendering is now robust
    act(() => {
      fireEvent(confirmButtonFinal, 'press');
    });

    // Modal should still be visible because we hit the missing slot guard
    expect(screen.getByText('Confirm Appointment')).toBeTruthy();
  });
});
