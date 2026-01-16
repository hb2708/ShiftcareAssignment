import reducer, {
  addToQueue,
  removeFromQueue,
  removeFromQueueByBookingId,
  clearQueue,
  OfflineRequest,
} from '../offlineQueueSlice';

describe('offlineQueueSlice', () => {
  const initialState = { queue: [] };

  it('should return the initial state', () => {
    expect(reducer(undefined, { type: 'unknown' })).toEqual(initialState);
  });

  it('should handle addToQueue', () => {
    const request: OfflineRequest = {
      id: '1',
      type: 'BOOK_APPOINTMENT',
      payload: { slotId: 'slot1' },
      createdAt: 1000,
    };
    const nextState = reducer(initialState, addToQueue(request));
    expect(nextState.queue).toHaveLength(1);
    expect(nextState.queue[0]).toEqual(request);
  });

  it('should handle removeFromQueue', () => {
    const state = {
      queue: [
        {
          id: '1',
          type: 'BOOK_APPOINTMENT' as const,
          payload: {},
          createdAt: 1000,
        },
        {
          id: '2',
          type: 'BOOK_APPOINTMENT' as const,
          payload: {},
          createdAt: 1100,
        },
      ],
    };
    const nextState = reducer(state, removeFromQueue('1'));
    expect(nextState.queue).toHaveLength(1);
    expect(nextState.queue[0].id).toBe('2');
  });

  it('should handle clearQueue', () => {
    const state = {
      queue: [
        {
          id: '1',
          type: 'BOOK_APPOINTMENT' as const,
          payload: {},
          createdAt: 1000,
        },
      ],
    };
    const nextState = reducer(state, clearQueue());
    expect(nextState.queue).toHaveLength(0);
  });

  it('should handle removeFromQueueByBookingId', () => {
    const state = {
      queue: [
        {
          id: 'q1',
          type: 'BOOK_APPOINTMENT' as const,
          payload: { id: 'booking-123' },
          createdAt: 1000,
        },
        {
          id: 'q2',
          type: 'BOOK_APPOINTMENT' as const,
          payload: { id: 'booking-456' },
          createdAt: 1100,
        },
      ],
    };
    const nextState = reducer(state, removeFromQueueByBookingId('booking-123'));
    expect(nextState.queue).toHaveLength(1);
    expect(nextState.queue[0].id).toBe('q2');
  });
});
