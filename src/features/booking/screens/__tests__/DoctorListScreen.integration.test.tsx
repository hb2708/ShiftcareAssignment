import React from 'react';
import { screen, fireEvent, waitFor, act } from '@testing-library/react-native';
import { DoctorListScreen } from '../DoctorListScreen';
import { renderWithProviders } from '../../../../test/test-utils';
import { mockApiResponse } from '../../../../test/mockData';

const mockNavigation = {
  navigate: jest.fn(),
  setOptions: jest.fn(),
};

describe('DoctorListScreen Integration', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-01-16T00:00:00Z'));
    jest.clearAllMocks();
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => mockApiResponse,
    });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('renders loading state initially and then shows doctors', async () => {
    renderWithProviders(
      <DoctorListScreen navigation={mockNavigation as any} />
    );

    // Wait for the doctors to load
    await waitFor(() => {
      expect(screen.getByText('Available Doctors')).toBeTruthy();
      expect(screen.getByText('Christy Schumm')).toBeTruthy();
      expect(screen.getByText('Natalia Stanton Jr.')).toBeTruthy();
    });

    // Check availability text (multiple doctors have 4 days)
    const availabilityTexts = screen.getAllByText('4 Days Available');
    expect(availabilityTexts.length).toBeGreaterThanOrEqual(2);
  });

  it('navigates to details when a doctor is pressed', async () => {
    renderWithProviders(
      <DoctorListScreen navigation={mockNavigation as any} />
    );

    await waitFor(() => {
      expect(screen.getByText('Christy Schumm')).toBeTruthy();
    });

    fireEvent.press(screen.getByText('Christy Schumm'));

    expect(mockNavigation.navigate).toHaveBeenCalledWith('DoctorDetails', {
      doctorName: 'Christy Schumm',
    });
  });

  it('shows error state when API fails', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('API error'));

    renderWithProviders(
      <DoctorListScreen navigation={mockNavigation as any} />
    );

    await waitFor(() => {
      expect(screen.getByText('Connection Error')).toBeTruthy();
      expect(screen.getByText('Retry')).toBeTruthy();
    });

    // Retry should trigger fetch again
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockApiResponse,
    });

    await act(async () => {
      fireEvent.press(screen.getByText('Retry'));
    });

    await waitFor(() => {
      expect(screen.getByText('Christy Schumm')).toBeTruthy();
    });
  });

  it('shows empty state when no doctors found', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => [],
    });

    renderWithProviders(
      <DoctorListScreen navigation={mockNavigation as any} />
    );

    await waitFor(() => {
      expect(screen.getByText('No Doctors Found')).toBeTruthy();
    });
  });

  it('triggers refresh when pulled', async () => {
    renderWithProviders(
      <DoctorListScreen navigation={mockNavigation as any} />
    );

    await waitFor(() => {
      expect(screen.getByText('Available Doctors')).toBeTruthy();
    });

    const flatList = screen.getByTestId('doctor-list');

    // Trigger onRefresh
    const { refreshControl } = flatList.props;
    await act(async () => {
      refreshControl.props.onRefresh();
    });

    expect(global.fetch).toHaveBeenCalledTimes(2); // 1 initial + 1 refresh
  });

  it('handles missing doctor in renderItem (safety check coverage)', async () => {
    const state = {
      doctors: {
        ids: ['ghost-id'],
        entities: {}, // Missing entity for the execution of renderItem
        status: 'idle',
        error: null,
      },
    };
    renderWithProviders(
      <DoctorListScreen navigation={mockNavigation as any} />,
      { preloadedState: state as any }
    );

    // It shouldn't crash and should skip rendering that item
    expect(screen.queryByText('Ghost')).toBeNull();
  });

  it('does not show empty state while loading even if list is empty', async () => {
    // Mock state to be loading
    const state = {
      doctors: {
        ids: [],
        entities: {},
        status: 'loading',
        error: null,
      },
    };
    renderWithProviders(
      <DoctorListScreen navigation={mockNavigation as any} />,
      { preloadedState: state as any }
    );

    // Should show ActivityIndicator, not "No doctors found"
    expect(screen.queryByText('No doctors found')).toBeNull();
  });
});
