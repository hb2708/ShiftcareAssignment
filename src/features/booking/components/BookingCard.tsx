import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { theme } from '../../../theme';
import { Booking } from '../slices/bookingSlice';

interface BookingCardProps {
  booking: Booking;
  onCancel: (id: string) => void;
}

export const BookingCard: React.FC<BookingCardProps> = ({
  booking,
  onCancel,
}) => {
  const getStatusBadge = () => {
    if (booking.cancelPending) {
      return { text: 'Cancelling...', style: styles.cancellingBadge };
    }
    if (booking.synced) {
      return { text: 'Synced', style: styles.syncedBadge };
    }
    return { text: 'Offline', style: styles.offlineBadge };
  };

  const status = getStatusBadge();

  return (
    <View
      style={[styles.bookingCard, booking.cancelPending && styles.pendingCard]}
    >
      <View style={styles.cardHeader}>
        <Text style={styles.doctorName}>{booking.doctorName}</Text>
        <View style={[styles.statusBadge, status.style]}>
          <Text style={styles.statusText}>{status.text}</Text>
        </View>
      </View>
      <Text style={styles.dateTime}>
        {new Date(booking.startIso).toLocaleString()}
      </Text>

      <TouchableOpacity
        style={[
          styles.cancelButton,
          booking.cancelPending && styles.disabledButton,
        ]}
        onPress={() => onCancel(booking.id)}
        disabled={booking.cancelPending}
      >
        <Text
          style={[
            styles.cancelButtonText,
            booking.cancelPending && styles.disabledText,
          ]}
        >
          {booking.cancelPending
            ? 'Cancellation Pending...'
            : 'Cancel Appointment'}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  bookingCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.m,
    padding: theme.spacing.m,
    marginBottom: theme.spacing.m,
    ...theme.shadows.small,
  },
  pendingCard: {
    opacity: 0.7,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.s,
  },
  doctorName: {
    ...theme.typography.h2,
    color: theme.colors.text,
  },
  statusBadge: {
    paddingHorizontal: theme.spacing.s,
    paddingVertical: 2,
    borderRadius: theme.borderRadius.s,
  },
  syncedBadge: {
    backgroundColor: theme.colors.successLight,
  },
  offlineBadge: {
    backgroundColor: theme.colors.primaryLight,
  },
  cancellingBadge: {
    backgroundColor: theme.colors.warningLight,
  },
  statusText: {
    ...theme.typography.caption,
    fontSize: 10,
    fontWeight: 'bold',
  },
  dateTime: {
    ...theme.typography.body,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.m,
  },
  cancelButton: {
    borderWidth: 1,
    borderColor: theme.colors.error,
    borderRadius: theme.borderRadius.s,
    padding: theme.spacing.s,
    alignItems: 'center',
  },
  disabledButton: {
    borderColor: theme.colors.border,
  },
  cancelButtonText: {
    color: theme.colors.error,
    fontWeight: '600',
  },
  disabledText: {
    color: theme.colors.textSecondary,
  },
});
