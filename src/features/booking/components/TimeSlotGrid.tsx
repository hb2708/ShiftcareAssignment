import React from 'react';
import {
  FlatList,
  Text,
  TouchableOpacity,
  StyleSheet,
  View,
} from 'react-native';
import { theme } from '../../../theme';
import { Slot } from '../hooks/useSlots';

interface TimeSlotGridProps {
  slots: Slot[];
  selectedSlotId?: string;
  onSelectSlot: (slot: Slot) => void;
}

export const TimeSlotGrid = ({
  slots,
  selectedSlotId,
  onSelectSlot,
}: TimeSlotGridProps) => {
  const renderItem = ({ item }: { item: Slot }) => {
    const isSelected = item.id === selectedSlotId;
    const isBooked = item.status === 'booked';

    return (
      <TouchableOpacity
        onPress={() => onSelectSlot(item)}
        testID={`slot-${item.id}`}
        style={[
          styles.slotItem,
          isSelected && styles.selectedSlotItem,
          isBooked && styles.bookedSlotItem,
        ]}
        activeOpacity={isBooked ? 1 : 0.7}
        disabled={isBooked}
      >
        <Text
          style={[
            styles.slotText,
            isSelected && styles.selectedSlotText,
            isBooked && styles.bookedSlotText,
          ]}
        >
          {isBooked ? 'Booked' : item.displayTime}
        </Text>
      </TouchableOpacity>
    );
  };

  if (slots.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>No available slots for this date.</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={slots}
      renderItem={renderItem}
      keyExtractor={(item) => item.id}
      numColumns={3}
      contentContainerStyle={styles.listContent}
      columnWrapperStyle={styles.columnWrapper}
    />
  );
};

const styles = StyleSheet.create({
  listContent: {
    padding: theme.spacing.m,
  },
  columnWrapper: {
    justifyContent: 'space-between',
    marginBottom: theme.spacing.s,
  },
  slotItem: {
    flex: 1,
    height: 45,
    marginHorizontal: 4,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.s,
    borderWidth: 1,
    borderColor: theme.colors.primaryLight,
  },
  selectedSlotItem: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  slotText: {
    ...theme.typography.body,
    fontSize: 14,
    color: theme.colors.primary,
  },
  selectedSlotText: {
    color: theme.colors.white,
    fontWeight: '600',
  },
  bookedSlotItem: {
    backgroundColor: theme.colors.background,
    borderColor: theme.colors.border,
    opacity: 0.6,
  },
  bookedSlotText: {
    color: theme.colors.textSecondary,
    fontSize: 12,
  },
  emptyContainer: {
    padding: theme.spacing.xl,
    alignItems: 'center',
  },
  emptyText: {
    ...theme.typography.body,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
});
