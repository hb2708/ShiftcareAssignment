import { configureStore, combineReducers } from '@reduxjs/toolkit';
import { offlineSyncMiddleware } from '../offlineSync';
import offlineQueueReducer, {
  addToQueue,
} from '../../../features/booking/slices/offlineQueueSlice';
import bookingReducer from '../../../features/booking/slices/bookingSlice';
import doctorReducer from '../../../features/booking/slices/doctorSlice';
import NetInfo from '@react-native-community/netinfo';
import { REHYDRATE } from 'redux-persist';

// Store the event listener callback
let networkCallback: ((state: { isConnected: boolean }) => void) | null = null;

// Mock NetInfo
jest.mock('@react-native-community/netinfo', () => ({
  addEventListener: jest.fn((callback) => {
    networkCallback = callback;
    return jest.fn(); // unsubscribe function
  }),
  fetch: jest.fn(() => Promise.resolve({ isConnected: true })),
}));

describe('offlineSyncMiddleware', () => {
  let store: ReturnType<typeof createTestStore>;

  const createTestStore = () => {
    const rootReducer = combineReducers({
      doctors: doctorReducer,
      offlineQueue: offlineQueueReducer,
      bookings: bookingReducer,
    });

    return configureStore({
      reducer: rootReducer,
      middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({ serializableCheck: false }).concat(
          offlineSyncMiddleware
        ),
    });
  };

  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
    networkCallback = null;
    store = createTestStore();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('registers network listener on creation', () => {
    expect(NetInfo.addEventListener).toHaveBeenCalled();
  });

  it('fetches initial network state', () => {
    expect(NetInfo.fetch).toHaveBeenCalled();
  });

  it('processes queue when item is added and online', async () => {
    const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

    store.dispatch(
      addToQueue({
        id: 'test-1',
        type: 'BOOK_APPOINTMENT',
        payload: { id: 'booking-1', doctorId: 'doc-1' },
        createdAt: Date.now(),
      })
    );

    await jest.advanceTimersByTimeAsync(2000);

    expect(consoleSpy).toHaveBeenCalledWith(
      '[OfflineSync] Syncing booking...',
      expect.any(Object)
    );

    consoleSpy.mockRestore();
  });

  it('processes queue on REHYDRATE action', async () => {
    const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

    // Add item so REHYDRATE has something to sync
    store.dispatch(
      addToQueue({
        id: 'test-rehydrate',
        type: 'BOOK_APPOINTMENT',
        payload: { id: 'booking-rehydrate' },
        createdAt: Date.now(),
      })
    );

    store.dispatch({ type: REHYDRATE, payload: {} });

    await jest.advanceTimersByTimeAsync(2000);

    expect(consoleSpy).toHaveBeenCalledWith(
      '[OfflineSync] Syncing booking...',
      expect.any(Object)
    );

    consoleSpy.mockRestore();
  });

  it('handles CANCEL_APPOINTMENT queue items', async () => {
    const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

    store.dispatch(
      addToQueue({
        id: 'cancel-1',
        type: 'CANCEL_APPOINTMENT',
        payload: { id: 'booking-to-cancel' },
        createdAt: Date.now(),
      })
    );

    await jest.advanceTimersByTimeAsync(2000);

    expect(consoleSpy).toHaveBeenCalledWith(
      '[OfflineSync] Syncing cancellation...',
      'booking-to-cancel'
    );

    consoleSpy.mockRestore();
  });

  it('processes queue when coming back online', async () => {
    const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

    store.dispatch(
      addToQueue({
        id: 'online-1',
        type: 'BOOK_APPOINTMENT',
        payload: { id: 'booking-online' },
        createdAt: Date.now(),
      })
    );

    // Coming back online
    if (networkCallback) {
      networkCallback({ isConnected: false });
      networkCallback({ isConnected: true });
    }

    await jest.advanceTimersByTimeAsync(2000);

    expect(consoleSpy).toHaveBeenCalledWith(
      '[OfflineSync] Syncing booking...',
      expect.any(Object)
    );

    consoleSpy.mockRestore();
  });
});
