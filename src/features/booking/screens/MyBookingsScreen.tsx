import { StyleSheet, FlatList, View, Alert } from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { theme } from '../../../theme';
import {
  markCancelPending,
  removeBooking,
  Booking,
  selectSortedBookings,
} from '../slices/bookingSlice';
import {
  addToQueue,
  removeFromQueueByBookingId,
} from '../slices/offlineQueueSlice';
import { BookingCard } from '../components/BookingCard';
import { EmptyState } from '../components/EmptyState';

export const MyBookingsScreen = () => {
  const dispatch = useDispatch();
  const bookings = useSelector(selectSortedBookings);

  const handleCancel = (booking: Booking) => {
    Alert.alert('Cancel Booking', 'Are you sure you want to cancel?', [
      { text: 'No', style: 'cancel' },
      {
        text: 'Yes',
        style: 'destructive',
        onPress: () => {
          if (booking.synced) {
            // Booking was synced to server - need to queue cancellation
            dispatch(markCancelPending(booking.id));
            dispatch(
              addToQueue({
                id: Math.random().toString(36).substring(7),
                type: 'CANCEL_APPOINTMENT',
                payload: { id: booking.id },
                createdAt: Date.now(),
              })
            );
          } else {
            // Booking was never synced - just remove locally
            dispatch(removeBooking(booking.id));
            // ALSO remove the creation request from the queue
            dispatch(removeFromQueueByBookingId(booking.id));
          }
        },
      },
    ]);
  };

  const renderItem = ({ item }: { item: Booking }) => (
    <BookingCard booking={item} onCancel={() => handleCancel(item)} />
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={bookings}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <EmptyState
            icon="🗓️"
            title="No Bookings Yet"
            message="Your booked appointments will appear here."
          />
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  listContent: {
    padding: theme.spacing.m,
    flexGrow: 1,
  },
});
