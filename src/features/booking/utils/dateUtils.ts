import { format, addDays, startOfDay, parse, isValid } from 'date-fns';
import { fromZonedTime } from 'date-fns-tz';

/**
 * Generates an array of dates starting from today.
 */
export const generateDates = (days: number): Date[] => {
  const dates: Date[] = [];
  const today = startOfDay(new Date());
  for (let i = 0; i < days; i++) {
    dates.push(addDays(today, i));
  }
  return dates;
};

/**
 * Converts a time string (e.g., "09:00AM") on a specific date in a doctor's timezone
 * to a local Date object.
 */
export const getZonedTime = (
  date: Date,
  timeStr: string,
  timeZone: string
): Date => {
  try {
    // 1. Format the date part as YYYY-MM-DD
    const datePart = format(date, 'yyyy-MM-dd');

    // 2. Normalize and parse the time string (e.g., " 9:00AM" -> "9:00AM")
    const normalizedTime = timeStr.trim().toLowerCase();

    // Try common patterns. 'h:mma' is the most likely for "9:00am".
    const patterns = ['h:mma', 'hh:mma', 'h:mm a', 'hh:mm a'];
    let parsedTime = new Date(NaN);

    for (const pattern of patterns) {
      try {
        parsedTime = parse(normalizedTime, pattern, new Date());
        if (isValid(parsedTime)) break;
      } catch {
        // Continue to next pattern
      }
    }

    if (!isValid(parsedTime)) {
      console.warn(`[getZonedTime] Failed to parse time: "${timeStr}"`);
      parsedTime = startOfDay(date);
    }

    const timePart = format(parsedTime, 'HH:mm:ss');
    const dateTimeStr = `${datePart} ${timePart}`;

    return fromZonedTime(dateTimeStr, timeZone);
  } catch (err) {
    console.error(`[getZonedTime] Critical error parsing "${timeStr}":`, err);
    return startOfDay(date);
  }
};

/**
 * Formats a UTC date into a local display string (e.g., "09:00 AM").
 */
export const formatLocalTime = (date: Date): string => {
  return format(date, 'hh:mm a');
};
