import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface OfflineRequest {
  id: string; // UUID
  type: 'BOOK_APPOINTMENT' | 'CANCEL_APPOINTMENT';
  payload: any;
  createdAt: number;
}

interface OfflineQueueState {
  queue: OfflineRequest[];
}

const initialState: OfflineQueueState = {
  queue: [],
};

const offlineQueueSlice = createSlice({
  name: 'offlineQueue',
  initialState,
  reducers: {
    addToQueue: (state, action: PayloadAction<OfflineRequest>) => {
      state.queue.push(action.payload);
    },
    removeFromQueue: (state, action: PayloadAction<string>) => {
      state.queue = state.queue.filter((item) => item.id !== action.payload);
    },
    removeFromQueueByBookingId: (state, action: PayloadAction<string>) => {
      state.queue = state.queue.filter(
        (item) => item.payload?.id !== action.payload
      );
    },
    clearQueue: (state) => {
      state.queue = [];
    },
  },
});

export const {
  addToQueue,
  removeFromQueue,
  removeFromQueueByBookingId,
  clearQueue,
} = offlineQueueSlice.actions;
export default offlineQueueSlice.reducer;
