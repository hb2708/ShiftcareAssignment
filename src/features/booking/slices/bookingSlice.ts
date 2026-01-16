import { createSlice, PayloadAction, createSelector } from '@reduxjs/toolkit';

export interface Booking {
  id: string; // UUID
  slotId: string;
  doctorId: string;
  doctorName: string;
  startIso: string;
  timestamp: number;
  synced: boolean;
  cancelPending?: boolean; // True when cancellation is queued but not synced
}

interface BookingState {
  ids: string[];
  entities: Record<string, Booking>;
}

const initialState: BookingState = {
  ids: [],
  entities: {},
};

const bookingSlice = createSlice({
  name: 'bookings',
  initialState,
  reducers: {
    addBooking: (state, action: PayloadAction<Booking>) => {
      const booking = action.payload;
      if (!state.ids.includes(booking.id)) {
        state.ids.push(booking.id);
        state.entities[booking.id] = booking;
      }
    },
    updateBookingSyncStatus: (
      state,
      action: PayloadAction<{ id: string; synced: boolean }>
    ) => {
      const { id, synced } = action.payload;
      if (state.entities[id]) {
        state.entities[id].synced = synced;
      }
    },
    markCancelPending: (state, action: PayloadAction<string>) => {
      const id = action.payload;
      if (state.entities[id]) {
        state.entities[id].cancelPending = true;
      }
    },
    removeBooking: (state, action: PayloadAction<string>) => {
      state.ids = state.ids.filter((id) => id !== action.payload);
      delete state.entities[action.payload];
    },
  },
});

export const {
  addBooking,
  updateBookingSyncStatus,
  markCancelPending,
  removeBooking,
} = bookingSlice.actions;
export default bookingSlice.reducer;

// Selectors
const selectBookingEntities = (state: { bookings: BookingState }) =>
  state.bookings.entities;

export const selectSortedBookings = createSelector(
  [selectBookingEntities],
  (entities) =>
    Object.values(entities).sort((a, b) => b.timestamp - a.timestamp)
);

export const selectIsSlotBooked = (
  state: { bookings: BookingState },
  slotId: string
) => {
  return Object.values(state.bookings.entities).some(
    (b) => b.slotId === slotId
  );
};
