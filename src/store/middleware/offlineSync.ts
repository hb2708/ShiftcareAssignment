import { Middleware } from '@reduxjs/toolkit';
import NetInfo from '@react-native-community/netinfo';
import { REHYDRATE } from 'redux-persist';
import { removeFromQueue } from '../../features/booking/slices/offlineQueueSlice';
import {
  updateBookingSyncStatus,
  removeBooking,
} from '../../features/booking/slices/bookingSlice';
import { RootState } from '../rootReducer';
import type { AppDispatch } from '../index';

const syncBookingToServer = async (payload: any) => {
  return new Promise((resolve) => {
    console.log('[OfflineSync] Syncing booking...', payload);
    setTimeout(() => resolve({ success: true }), 1500);
  });
};

export const offlineSyncMiddleware: Middleware<{}, RootState> = (store) => {
  let isConnected = true;
  let isProcessing = false;

  const processQueue = async (
    dispatch: AppDispatch,
    getState: () => RootState
  ) => {
    if (isProcessing) return;
    isProcessing = true;

    const queue = getState().offlineQueue.queue;
    if (queue.length === 0) {
      isProcessing = false;
      return;
    }

    for (const item of queue) {
      try {
        if (item.type === 'BOOK_APPOINTMENT') {
          await syncBookingToServer(item.payload);
          dispatch(
            updateBookingSyncStatus({ id: item.payload.id, synced: true })
          );
          dispatch(removeFromQueue(item.id));
        } else if (item.type === 'CANCEL_APPOINTMENT') {
          console.log('[OfflineSync] Syncing cancellation...', item.payload.id);
          await new Promise((resolve) => setTimeout(resolve, 1000));
          dispatch(removeBooking(item.payload.id));
          dispatch(removeFromQueue(item.id));
        }
      } catch (error) {
        console.error('[OfflineSync] Failed to sync item:', item.id, error);
      }
    }
    isProcessing = false;
  };

  NetInfo.addEventListener((state) => {
    const wasOffline = !isConnected;
    isConnected = !!state.isConnected;

    if (wasOffline && isConnected) {
      console.log('[OfflineSync] Back online! Processing queue...');
      processQueue(store.dispatch, store.getState);
    }
  });

  NetInfo.fetch().then((state) => {
    isConnected = !!state.isConnected;
    if (isConnected) {
      processQueue(store.dispatch, store.getState);
    }
  });

  return (next) => (action) => {
    const result = next(action);

    // Trigger sync when state is rehydrated or new item added
    if (
      (action as { type: string }).type === REHYDRATE ||
      (action as { type: string }).type === 'offlineQueue/addToQueue'
    ) {
      if (isConnected) {
        processQueue(store.dispatch, store.getState);
      }
    }

    return result;
  };
};
