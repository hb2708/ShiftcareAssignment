import { ApiResponse } from '../contracts/api';

const BASE_URL =
  'https://raw.githubusercontent.com/suyogshiftcare/jsontest/main';

export const bookingApi = {
  fetchAvailability: async (): Promise<ApiResponse> => {
    try {
      const response = await fetch(`${BASE_URL}/available.json`);
      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Fetch availability failed:', error);
      throw error;
    }
  },

  // Simulated booking submission
  submitBooking: async (bookingPayload: any): Promise<{ success: boolean }> => {
    // Simulate network latency
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // In a real app, this would be a POST request
    console.log('Simulating booking submission:', bookingPayload);

    // Randomly fail sometimes to test offline queue (optional but good for testing)
    // if (Math.random() < 0.2) throw new Error('Simulated random failure');

    return { success: true };
  },
};
