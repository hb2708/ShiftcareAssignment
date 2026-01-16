import React from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { theme } from '../../../theme';

interface BookingConfirmationModalProps {
  visible: boolean;
  doctorName: string;
  displayTime: string;
  onConfirm: () => void;
  onCancel: () => void;
  isSubmitting?: boolean;
  testID?: string;
}

export const BookingConfirmationModal: React.FC<
  BookingConfirmationModalProps
> = ({
  visible,
  doctorName,
  displayTime,
  onConfirm,
  onCancel,
  isSubmitting = false,
  testID,
}) => {
  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={visible}
      onRequestClose={onCancel}
    >
      <View style={styles.centeredView} testID={testID}>
        <View style={styles.modalView}>
          <Text style={styles.title}>Confirm Appointment</Text>
          <Text style={styles.message}>
            Do you want to book an appointment with{' '}
            <Text style={styles.highlight}>{doctorName}</Text> at{' '}
            <Text style={styles.highlight}>{displayTime}</Text>?
          </Text>

          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[styles.button, styles.buttonCancel]}
              onPress={onCancel}
              disabled={isSubmitting}
            >
              <Text style={styles.textStyleCancel}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.buttonConfirm]}
              onPress={onConfirm}
              disabled={isSubmitting}
            >
              <Text style={styles.textStyleConfirm}>
                {isSubmitting ? 'Booking...' : 'Confirm'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  centeredView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.overlay,
  },
  modalView: {
    margin: 20,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.m,
    padding: theme.spacing.xl,
    alignItems: 'center',
    ...theme.shadows.medium,
    width: '80%',
  },
  title: {
    ...theme.typography.h2,
    marginBottom: theme.spacing.m,
    textAlign: 'center',
  },
  message: {
    ...theme.typography.body,
    textAlign: 'center',
    marginBottom: theme.spacing.xl,
    color: theme.colors.textSecondary,
  },
  highlight: {
    ...theme.typography.body,
    color: theme.colors.primary,
    fontWeight: '600',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  button: {
    borderRadius: theme.borderRadius.s,
    padding: theme.spacing.m,
    flex: 0.48,
    alignItems: 'center',
  },
  buttonCancel: {
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  buttonConfirm: {
    backgroundColor: theme.colors.primary,
  },
  textStyleCancel: {
    ...theme.typography.body,
    color: theme.colors.text,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  textStyleConfirm: {
    ...theme.typography.body,
    color: theme.colors.white,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});
