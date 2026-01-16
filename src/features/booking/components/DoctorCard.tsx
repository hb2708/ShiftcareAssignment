import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import React from 'react';
import { theme } from '../../../theme';
import { Doctor } from '../slices/doctorSlice';

interface DoctorCardProps {
  doctor: Doctor;
  onPress: () => void;
}

export const DoctorCard = ({ doctor, onPress }: DoctorCardProps) => {
  return (
    <TouchableOpacity
      testID={`doctor-card-${doctor.id}`}
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.imagePlaceholder}>
        <Text style={styles.initials}>
          {doctor.name
            .split(' ')
            .map((n) => n[0])
            .join('')
            .substring(0, 2)
            .toUpperCase()}
        </Text>
      </View>
      <View style={styles.content}>
        <Text style={styles.name}>{doctor.name}</Text>
        <Text style={styles.timezone}>📍 {doctor.timezone}</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            {doctor.availabilities.length} Days Available
          </Text>
        </View>
      </View>
      <View style={styles.arrowContainer}>
        <Text style={styles.arrow}>→</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.m,
    borderRadius: theme.borderRadius.m,
    marginBottom: theme.spacing.m,
    alignItems: 'center',
    ...theme.shadows.small,
  },
  imagePlaceholder: {
    width: 60,
    height: 60,
    borderRadius: theme.borderRadius.l,
    backgroundColor: theme.colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  initials: {
    color: theme.colors.primary,
    fontSize: 20,
    fontWeight: '700',
  },
  content: {
    flex: 1,
    marginLeft: theme.spacing.m,
  },
  name: {
    ...theme.typography.subtitle,
    color: theme.colors.text,
    fontSize: 18,
    marginBottom: 4,
  },
  timezone: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
    marginBottom: 8,
  },
  badge: {
    backgroundColor: theme.colors.successLight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: theme.borderRadius.s,
    alignSelf: 'flex-start',
  },
  badgeText: {
    color: theme.colors.success,
    fontSize: 12,
    fontWeight: '600',
  },
  arrowContainer: {
    paddingLeft: theme.spacing.s,
  },
  arrow: {
    fontSize: 24,
    color: theme.colors.primary,
    fontWeight: '300',
  },
});
