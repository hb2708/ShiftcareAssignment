import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { bookingApi } from '../services/api';
import { ApiResponse, ApiAvailability } from '../contracts/api';

export interface Availability {
  dayOfWeek: string;
  startTime: string;
  endTime: string;
}

export interface Doctor {
  id: string;
  name: string;
  timezone: string;
  availabilities: Availability[];
}

interface DoctorState {
  ids: string[];
  entities: Record<string, Doctor>;
  status: 'idle' | 'loading' | 'failed';
  error: string | null;
}

const initialState: DoctorState = {
  ids: [],
  entities: {},
  status: 'idle',
  error: null,
};

export const fetchDoctors = createAsyncThunk(
  'doctors/fetchDoctors',
  async () => {
    const response = await bookingApi.fetchAvailability();
    return response;
  }
);

const doctorSlice = createSlice({
  name: 'doctors',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchDoctors.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(
        fetchDoctors.fulfilled,
        (state, action: PayloadAction<ApiResponse>) => {
          state.status = 'idle';
          const doctorsMap: Record<string, Doctor> = {};

          action.payload.forEach((item: ApiAvailability) => {
            if (!doctorsMap[item.name]) {
              doctorsMap[item.name] = {
                // Api response don't return id so i am using name as ID for now.
                id: item.name,
                name: item.name,
                timezone: item.timezone,
                availabilities: [],
              };
            }

            doctorsMap[item.name].availabilities.push({
              dayOfWeek: item.day_of_week,
              startTime: item.available_at,
              endTime: item.available_until,
            });
          });

          state.entities = doctorsMap;
          state.ids = Object.keys(doctorsMap);
        }
      )
      .addCase(fetchDoctors.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message || 'Failed to fetch doctors';
      });
  },
});

export default doctorSlice.reducer;
