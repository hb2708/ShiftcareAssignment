import { generateDates, getZonedTime, formatLocalTime } from '../dateUtils';

describe('dateUtils', () => {
  describe('generateDates', () => {
    it('generates the requested number of days', () => {
      const dates = generateDates(7);
      expect(dates.length).toBe(7);
      expect(dates[0].getHours()).toBe(0); // startOfDay
    });
  });

  describe('timezone conversion', () => {
    it('correctly converts Perth time (UTC+8) to UTC', () => {
      const date = new Date(2026, 0, 20); // Jan 20, 2026
      const perthTime = ' 9:00AM'; // Test with leading space
      const timeZone = 'Australia/Perth';

      const utcDate = getZonedTime(date, perthTime, timeZone);

      // 09:00 AM in Perth is 01:00 AM UTC
      expect(utcDate.getUTCHours()).toBe(1);
    });

    it('automatically handles Sydney DST ON (January) vs OFF (July)', () => {
      const janDate = new Date(2026, 0, 20); // Jan 20 (Summer/DST ON in Sydney)
      const julyDate = new Date(2026, 6, 20); // July 20 (Winter/DST OFF in Sydney)
      const sydneyTime = '09:00AM';
      const timeZone = 'Australia/Sydney';

      const janUtc = getZonedTime(janDate, sydneyTime, timeZone);
      const julyUtc = getZonedTime(julyDate, sydneyTime, timeZone);

      // In January (UTC+11), 9:00 AM Sydney is 10:00 PM previous day UTC
      expect(janUtc.getUTCHours()).toBe(22);
      expect(janUtc.getUTCDate()).toBe(19);

      // In July (UTC+10), 9:00 AM Sydney is 11:00 PM previous day UTC
      expect(julyUtc.getUTCHours()).toBe(23);
      expect(julyUtc.getUTCDate()).toBe(19);
    });

    it('falls back to start of day when time parsing fails', () => {
      const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();
      const date = new Date(2026, 0, 20);
      const invalidTime = 'InvalidTime';
      const result = getZonedTime(date, invalidTime, 'UTC');

      expect(result.toISOString()).toContain('2026-01-20T00:00:00');
      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });

    it('handles critical errors in getZonedTime by passing something that makes format crash', () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      // Passing an invalid value that is not a Date to getZonedTime
      // This will make format(date, ...) throw
      const result = getZonedTime('NotADate' as any, '09:00AM', 'UTC');

      expect(consoleSpy).toHaveBeenCalled();
      expect(result).toBeDefined();
      consoleSpy.mockRestore();
    });
  });

  describe('formatLocalTime', () => {
    it('formats a date to hh:mm a', () => {
      const date = new Date(2026, 0, 20, 14, 30); // 2:30 PM
      expect(formatLocalTime(date).toLowerCase()).toBe('02:30 pm');
    });
  });
});
