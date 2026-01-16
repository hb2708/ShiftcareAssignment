import bookingReducer, {
  addBooking,
  updateBookingSyncStatus,
  removeBooking,
  selectIsSlotBooked,
  selectSortedBookings,
} from '../bookingSlice';

describe('bookingSlice', () => {
  const initialState = { ids: [], entities: {} };

  it('should handle addBooking', () => {
    const booking = {
      id: 'b1',
      slotId: 's1',
      doctorId: 'd1',
      doctorName: 'Dr. Smith',
      startIso: '2026-01-15T10:00:00Z',
      timestamp: 1000,
      synced: false,
    };
    const action = addBooking(booking);
    const state = bookingReducer(initialState, action);
    expect(state.ids).toContain('b1');
    expect(state.entities['b1']).toEqual(booking);

    // Test duplicate add
    const state2 = bookingReducer(state, action);
    expect(state2.ids.length).toBe(1);
  });

  it('should handle updateBookingSyncStatus', () => {
    const initialStateWithBooking = {
      ids: ['b1'],
      entities: {
        b1: {
          id: 'b1',
          slotId: 's1',
          doctorId: 'd1',
          doctorName: 'Dr. Smith',
          startIso: '2026-01-15T10:00:00Z',
          timestamp: 1000,
          synced: false,
        },
      },
    };

    // Update existing
    const action = updateBookingSyncStatus({ id: 'b1', synced: true });
    const state = bookingReducer(initialStateWithBooking, action);
    expect(state.entities['b1'].synced).toBe(true);

    // Update non-existing (should do nothing)
    const action2 = updateBookingSyncStatus({
      id: 'non-existent',
      synced: true,
    });
    const state2 = bookingReducer(state, action2);
    expect(state2).toEqual(state);
  });

  it('should handle removeBooking', () => {
    const initialStateWithBooking = {
      ids: ['b1'],
      entities: {
        b1: {
          id: 'b1',
          slotId: 's1',
          doctorId: 'd1',
          doctorName: 'Dr. Smith',
          startIso: '2026-01-15T10:00:00Z',
          timestamp: 1000,
          synced: true,
        },
      },
    };
    const action = removeBooking('b1');
    const state = bookingReducer(initialStateWithBooking, action);
    expect(state.ids).not.toContain('b1');
    expect(state.entities['b1']).toBeUndefined();
  });

  describe('selectors', () => {
    const state = {
      bookings: {
        ids: ['b1', 'b2'],
        entities: {
          b1: {
            id: 'b1',
            slotId: 's1',
            doctorId: 'd1',
            doctorName: 'Dr. Smith',
            startIso: '2026-01-15T10:00:00Z',
            timestamp: 1000,
            synced: true,
          },
          b2: {
            id: 'b2',
            slotId: 's2',
            doctorId: 'd1',
            doctorName: 'Dr. Smith',
            startIso: '2026-01-15T11:00:00Z',
            timestamp: 2000,
            synced: true,
          },
        },
      },
    };

    it('selectIsSlotBooked should identify booked slots', () => {
      expect(selectIsSlotBooked(state, 's1')).toBe(true);
      expect(selectIsSlotBooked(state, 's3')).toBe(false);
    });

    it('selectSortedBookings should sort by timestamp descending', () => {
      const sorted = selectSortedBookings(state);
      expect(sorted[0].id).toBe('b2');
      expect(sorted[1].id).toBe('b1');
    });
  });
});
