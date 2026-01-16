import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useDispatch } from 'react-redux';
import { theme } from '../../../theme';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { DoctorStackParamList } from '../../../app/navigation';
import { useAppSelector } from '../../../store/hooks';
import { RootState } from '../../../store';
import { generateDates } from '../utils/dateUtils';
import { HorizontalDateStrip } from '../components/HorizontalDateStrip';
import { TimeSlotGrid } from '../components/TimeSlotGrid';
import { useSlots, Slot } from '../hooks/useSlots';
import { Doctor } from '../slices/doctorSlice';
import { addBooking } from '../slices/bookingSlice';
import { addToQueue } from '../slices/offlineQueueSlice';
import { BookingConfirmationModal } from '../components/BookingConfirmationModal';

type DoctorDetailsScreenProps = NativeStackScreenProps<
  DoctorStackParamList,
  'DoctorDetails'
>;

export const DoctorDetailsScreen = ({ route }: DoctorDetailsScreenProps) => {
  const { doctorName } = route.params;

  const doctor = useAppSelector((state: RootState) => {
    const doctorObj = state.doctors.entities[doctorName];
    return doctorObj as Doctor | undefined;
  });

  const dates = useMemo(() => generateDates(14), []);
  const [selectedDate, setSelectedDate] = useState(dates[0]);
  const [selectedSlot, setSelectedSlot] = useState<Slot | undefined>(undefined);
  const [bookingSlotVisible, setBookingSlotVisible] = useState(false);

  const dispatch = useDispatch();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const slots = useSlots(doctor, selectedDate);

  const currentSelectedSlot = useMemo(
    () => slots.find((s) => s.id === selectedSlot?.id),
    [slots, selectedSlot?.id]
  );

  const handleBook = async () => {
    if (!currentSelectedSlot || !doctor || isSubmitting) return;

    setIsSubmitting(true);
    const bookingId = Math.random().toString(36).substring(7);
    const timestamp = Date.now();

    const newBooking = {
      id: bookingId,
      slotId: currentSelectedSlot.id,
      doctorId: doctor.id,
      doctorName: doctor.name,
      startIso: currentSelectedSlot.startIso,
      timestamp,
      synced: false,
    };

    dispatch(addBooking(newBooking));

    dispatch(
      addToQueue({
        id: Math.random().toString(36).substring(7),
        type: 'BOOK_APPOINTMENT',
        payload: newBooking,
        createdAt: timestamp,
      })
    );

    setTimeout(() => {
      setIsSubmitting(false);
      setBookingSlotVisible(false);
      setSelectedSlot(undefined);
      Alert.alert(
        'Success!',
        `Your appointment with ${doctor.name} has been booked.`,
        [{ text: 'OK' }]
      );
    }, 1000);
  };

  if (!doctor) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Doctor not found</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.doctorHeader}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{doctor.name.charAt(0)}</Text>
        </View>
        <View style={styles.headerInfo}>
          <Text style={styles.name}>{doctor.name}</Text>
          <Text style={styles.timezone}>📍 {doctor.timezone}</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Select Date</Text>
      <HorizontalDateStrip
        dates={dates}
        selectedDate={selectedDate}
        onSelectDate={(date) => {
          setSelectedDate(date);
          setSelectedSlot(undefined);
        }}
      />

      <View style={styles.slotsContainer}>
        <Text style={styles.sectionTitle}>
          Available Slots (Your Local Time)
        </Text>
        <TimeSlotGrid
          slots={slots}
          selectedSlotId={selectedSlot?.id}
          onSelectSlot={setSelectedSlot}
        />
      </View>

      <View style={styles.footer}>
        <TouchableOpacity
          testID="book-button"
          style={[
            styles.bookButton,
            (!currentSelectedSlot ||
              isSubmitting ||
              currentSelectedSlot.status === 'booked') &&
              styles.disabledButton,
          ]}
          disabled={
            !currentSelectedSlot ||
            isSubmitting ||
            currentSelectedSlot.status === 'booked'
          }
          onPress={() => setBookingSlotVisible(true)}
        >
          <Text style={styles.bookButtonText}>
            {currentSelectedSlot
              ? currentSelectedSlot.status === 'booked'
                ? 'Already Booked'
                : `Book ${currentSelectedSlot.displayTime}`
              : 'Select a slot'}
          </Text>
        </TouchableOpacity>
      </View>

      <BookingConfirmationModal
        testID="confirmation-modal"
        visible={bookingSlotVisible}
        doctorName={doctor.name}
        displayTime={currentSelectedSlot?.displayTime || ''}
        onConfirm={handleBook}
        onCancel={() => setBookingSlotVisible(false)}
        isSubmitting={isSubmitting}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  doctorHeader: {
    flexDirection: 'row',
    padding: theme.spacing.m,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.primaryLight,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: theme.colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.primary,
  },
  headerInfo: {
    marginLeft: theme.spacing.m,
  },
  name: {
    ...theme.typography.h2,
    color: theme.colors.text,
  },
  timezone: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
    marginTop: 4,
  },
  sectionTitle: {
    ...theme.typography.subtitle,
    padding: theme.spacing.m,
    backgroundColor: theme.colors.background,
    color: theme.colors.text,
    fontSize: 14,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  slotsContainer: {
    flex: 1,
  },
  footer: {
    padding: theme.spacing.m,
    backgroundColor: theme.colors.surface,
    borderTopWidth: 1,
    borderTopColor: theme.colors.primaryLight,
  },
  bookButton: {
    backgroundColor: theme.colors.primary,
    height: 50,
    borderRadius: theme.borderRadius.m,
    justifyContent: 'center',
    alignItems: 'center',
  },
  disabledButton: {
    backgroundColor: theme.colors.textSecondary,
    opacity: 0.5,
  },
  bookButtonText: {
    color: theme.colors.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  errorText: {
    ...theme.typography.body,
    color: theme.colors.error,
  },
});
