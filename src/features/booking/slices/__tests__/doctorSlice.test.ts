import doctorReducer, { fetchDoctors } from '../doctorSlice';

jest.mock('../../services/api');

describe('doctorSlice', () => {
  it('should return the initial state', () => {
    expect(doctorReducer(undefined, { type: '' })).toEqual({
      ids: [],
      entities: {},
      status: 'idle',
      error: null,
    });
  });

  it('should handle fetchDoctors.pending', () => {
    const state = doctorReducer(undefined, { type: fetchDoctors.pending.type });
    expect(state.status).toBe('loading');
  });

  it('should handle fetchDoctors.fulfilled', async () => {
    const mockData = [
      {
        name: 'Dr. John Doe',
        timezone: 'Australia/Sydney',
        day_of_week: 'Monday',
        available_at: '09:00AM',
        available_until: '05:00PM',
      },
    ];

    const state = doctorReducer(undefined, {
      type: fetchDoctors.fulfilled.type,
      payload: mockData,
    });

    expect(state.status).toBe('idle');
    expect(state.ids).toContain('Dr. John Doe');
    expect(state.entities['Dr. John Doe']).toEqual({
      id: 'Dr. John Doe',
      name: 'Dr. John Doe',
      timezone: 'Australia/Sydney',
      availabilities: [
        {
          dayOfWeek: 'Monday',
          startTime: '09:00AM',
          endTime: '05:00PM',
        },
      ],
    });
  });

  it('should handle fetchDoctors.rejected', () => {
    const state = doctorReducer(undefined, {
      type: fetchDoctors.rejected.type,
      error: { message: 'Fetch failed' },
    });
    expect(state.status).toBe('failed');
    expect(state.error).toBe('Fetch failed');
  });
});
