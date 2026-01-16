import { bookingApi } from '../api';

describe('bookingApi', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('fetchAvailability', () => {
    it('returns data on successful response', async () => {
      const mockData = [{ name: 'Dr. Test', timezone: 'UTC' }];
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockData,
      });

      const result = await bookingApi.fetchAvailability();
      expect(result).toEqual(mockData);
    });

    it('throws error when response is not ok', async () => {
      jest.spyOn(console, 'error').mockImplementation(() => {});
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 500,
      });

      await expect(bookingApi.fetchAvailability()).rejects.toThrow(
        'API error: 500'
      );
    });

    it('throws error on network failure', async () => {
      jest.spyOn(console, 'error').mockImplementation(() => {});
      (global.fetch as jest.Mock).mockRejectedValueOnce(
        new Error('Network error')
      );

      await expect(bookingApi.fetchAvailability()).rejects.toThrow(
        'Network error'
      );
    });
  });

  describe('submitBooking', () => {
    it('returns success after simulated delay', async () => {
      jest.spyOn(console, 'log').mockImplementation(() => {});
      jest.useFakeTimers();

      const bookingPromise = bookingApi.submitBooking({ id: 'test-123' });

      jest.advanceTimersByTime(1000);

      const result = await bookingPromise;
      expect(result).toEqual({ success: true });

      jest.useRealTimers();
    });
  });
});
