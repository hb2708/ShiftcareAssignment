import { combineReducers } from '@reduxjs/toolkit';
import doctorReducer from '../features/booking/slices/doctorSlice';
import bookingReducer from '../features/booking/slices/bookingSlice';
import offlineQueueReducer from '../features/booking/slices/offlineQueueSlice';

export const rootReducer = combineReducers({
  doctors: doctorReducer,
  bookings: bookingReducer,
  offlineQueue: offlineQueueReducer,
});

export type RootState = ReturnType<typeof rootReducer>;
