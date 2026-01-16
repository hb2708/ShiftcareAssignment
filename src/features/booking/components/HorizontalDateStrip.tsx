import React from 'react';
import {
  FlatList,
  Text,
  TouchableOpacity,
  StyleSheet,
  View,
} from 'react-native';
import { format, isSameDay } from 'date-fns';
import { theme } from '../../../theme';

interface HorizontalDateStripProps {
  dates: Date[];
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
}

export const HorizontalDateStrip = ({
  dates,
  selectedDate,
  onSelectDate,
}: HorizontalDateStripProps) => {
  const renderItem = ({ item }: { item: Date }) => {
    const isSelected = isSameDay(item, selectedDate);

    return (
      <TouchableOpacity
        onPress={() => onSelectDate(item)}
        style={[styles.dateItem, isSelected && styles.selectedDateItem]}
        activeOpacity={0.7}
      >
        <Text style={[styles.dayName, isSelected && styles.selectedText]}>
          {format(item, 'EEE')}
        </Text>
        <Text style={[styles.dateNumber, isSelected && styles.selectedText]}>
          {format(item, 'd')}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        horizontal
        data={dates}
        renderItem={renderItem}
        keyExtractor={(item) => item.toISOString()}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.surface,
    paddingVertical: theme.spacing.m,
  },
  listContent: {
    paddingHorizontal: theme.spacing.m,
  },
  dateItem: {
    width: 60,
    height: 70,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: theme.borderRadius.m,
    marginRight: theme.spacing.s,
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.surface, // subtle border
  },
  selectedDateItem: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
    ...theme.shadows.small,
  },
  dayName: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  dateNumber: {
    ...theme.typography.subtitle,
    fontSize: 18,
    color: theme.colors.text,
  },
  selectedText: {
    color: theme.colors.white,
  },
});
