import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { fetchDoctors } from '../slices/doctorSlice';
import { DoctorCard } from '../components/DoctorCard';
import { EmptyState } from '../components/EmptyState';
import { theme } from '../../../theme';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { DoctorStackParamList } from '../../../app/navigation';
import { RootState } from '../../../store';

type DoctorListScreenProps = {
  navigation: NativeStackNavigationProp<DoctorStackParamList, 'DoctorList'>;
};

export const DoctorListScreen = ({ navigation }: DoctorListScreenProps) => {
  const dispatch = useAppDispatch();
  const { ids, entities, status, error } = useAppSelector(
    (state: RootState) => state.doctors
  );

  useEffect(() => {
    dispatch(fetchDoctors());
  }, [dispatch]);

  const handlePress = (doctorName: string) => {
    navigation.navigate('DoctorDetails', { doctorName });
  };

  const renderItem = ({ item }: { item: string }) => {
    const doctor = entities[item];
    if (!doctor) {
      return null;
    }
    return (
      <DoctorCard doctor={doctor} onPress={() => handlePress(doctor.name)} />
    );
  };

  if (status === 'loading' && ids.length === 0) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  if (status === 'failed') {
    return (
      <View style={styles.center}>
        <EmptyState
          icon="⚠️"
          title="Connection Error"
          message={
            error || 'Failed to fetch doctors. Please check your internet.'
          }
          actionLabel="Retry"
          onAction={() => dispatch(fetchDoctors())}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        testID="doctor-list"
        data={ids}
        keyExtractor={(id) => id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.title}>Available Doctors</Text>
            <Text style={styles.subtitle}>
              Select a doctor to view their schedule
            </Text>
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            icon="🩺"
            title="No Doctors Found"
            message="We couldn't find any doctors matching your criteria."
            actionLabel="Refresh"
            onAction={() => dispatch(fetchDoctors())}
          />
        }
        refreshing={status === 'loading'}
        onRefresh={() => dispatch(fetchDoctors())}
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
    padding: theme.spacing.l,
  },
  listContent: {
    padding: theme.spacing.m,
    flexGrow: 1,
  },
  header: {
    marginBottom: theme.spacing.l,
    marginTop: theme.spacing.s,
  },
  title: {
    ...theme.typography.h1,
    color: theme.colors.text,
  },
  subtitle: {
    ...theme.typography.body,
    color: theme.colors.textSecondary,
  },
});
