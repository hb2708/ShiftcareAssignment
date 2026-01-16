import { useMemo } from 'react';
import {
  addMinutes,
  isAfter,
  isBefore,
  isEqual,
  format,
  startOfDay,
} from 'date-fns';
import { Doctor } from '../slices/doctorSlice';
import { getZonedTime } from '../utils/dateUtils';
import { RootState } from '../../../store';
import { useAppSelector } from '../../../store/hooks';

export interface Slot {
  id: string;
  startIso: string;
  endIso: string;
  displayTime: string;
  status: 'available' | 'booked';
}

export const useSlots = (doctor: Doctor | undefined, selectedDate: Date) => {
  const bookings = useAppSelector(
    (state: RootState) => state.bookings.entities
  );

  const slots = useMemo(() => {
    if (!doctor) return [];

    const slotList: Slot[] = [];
    const dayName = format(selectedDate, 'EEEE');
    const bookedIds = new Set(Object.values(bookings).map((b) => b.slotId));

    const availWindows = doctor.availabilities.filter(
      (a) => a.dayOfWeek === dayName
    );

    const now = new Date();

    availWindows.forEach((avail) => {
      let current = getZonedTime(
        selectedDate,
        avail.startTime,
        doctor.timezone
      );
      const end = getZonedTime(selectedDate, avail.endTime, doctor.timezone);

      while (isBefore(current, end) || isEqual(current, end)) {
        const slotEnd = addMinutes(current, 30);

        if (isAfter(slotEnd, end)) break;

        const isToday = isEqual(startOfDay(selectedDate), startOfDay(now));
        if (!isToday || isAfter(current, now)) {
          const slotId = `${doctor.id}-${current.toISOString()}`;
          const isBooked = bookedIds.has(slotId);

          slotList.push({
            id: slotId,
            startIso: current.toISOString(),
            endIso: slotEnd.toISOString(),
            displayTime: format(current, 'hh:mm a'),
            status: isBooked ? 'booked' : 'available',
          });
        }

        current = slotEnd;
      }
    });

    // Sort slots by time
    return slotList.sort((a, b) => a.startIso.localeCompare(b.startIso));
  }, [doctor, selectedDate, bookings]);

  return slots;
};
