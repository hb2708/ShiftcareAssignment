import React from 'react';
import { render } from '@testing-library/react-native';
import { DoctorCard } from '../DoctorCard';

const mockDoctor = {
  id: '1',
  name: 'Dr. Smith',
  timezone: 'UTC',
  availabilities: [],
};

describe('DoctorCard', () => {
  it('renders doctor name correctly', () => {
    const { getByText } = render(
      <DoctorCard doctor={mockDoctor} onPress={() => {}} />
    );
    expect(getByText('Dr. Smith')).toBeTruthy();
  });

  it('renders correctly with testID', () => {
    const { getByTestId } = render(
      <DoctorCard doctor={mockDoctor} onPress={() => {}} />
    );
    expect(getByTestId('doctor-card-1')).toBeTruthy();
  });
});
