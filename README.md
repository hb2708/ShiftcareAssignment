# ShiftCare Doctor Booking App

A React Native mobile app for booking doctor appointments with offline-first support.

## What It Does

- Browse available doctors and their weekly availability
- Book 30-minute appointment slots
- View and cancel your bookings
- Works offline — bookings sync when you're back online

## Quick Start

```bash
# Install dependencies
pnpm install

# Start the app
pnpm start
```

Scan the QR code with Expo Go (iOS/Android) to run on your device.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Expo SDK 54, React Native 0.81.5 |
| State | Redux Toolkit + Redux Persist |
| Storage | AsyncStorage |
| Navigation | React Navigation (Tabs + Stack) |
| Dates | date-fns + date-fns-tz |
| Testing | Jest + React Native Testing Library |

## Screens

1. **Doctors** — List of available doctors with their availability summary
2. **Doctor Details** — Date picker and time slot grid for booking
3. **My Bookings** — Your appointments with cancel option

## Offline Behavior

The app uses a queue-based sync strategy:

- Bookings are saved locally first for instant feedback
- A background queue persists pending actions to AsyncStorage
- NetInfo detects when you're back online and syncs the queue
- Cancelling an unsynced booking removes it immediately; cancelling a synced booking shows "Cancelling..." until confirmed

## Timezone Handling

Doctors have their own timezone (e.g., "Australia/Perth"). The app:

1. Reads availability in the doctor's local time
2. Converts slots to UTC for storage
3. Displays times in your local timezone

## Running Tests

```bash
pnpm test              # Run all tests
pnpm test --coverage   # With coverage report
```

**Coverage**: 54 tests across 11 suites.

## Project Structure

```
src/
├── app/                 # Navigation setup
├── features/booking/
│   ├── screens/         # DoctorList, DoctorDetails, MyBookings
│   ├── components/      # DoctorCard, TimeSlotGrid, etc.
│   ├── slices/          # Redux state (doctors, bookings, offlineQueue)
│   ├── services/        # API client
│   ├── hooks/           # useSlots
│   └── utils/           # Date utilities
├── store/               # Redux config + offline sync middleware
├── test/                # Test utilities and mock data
└── theme/               # Design tokens
```

## Assumptions

- Doctor names are unique (used as IDs per the API structure)
- No authentication — bookings are device-local
- 30-minute slot granularity
- Doctor timezones are IANA format

## Limitations

- Bookings exist only on-device (no server persistence)
- Booking sync is simulated (no real backend endpoint)
- No conflict detection for slots booked on other devices
- Calendar shows the next 14 days only

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm start` | Start Expo dev server |
| `pnpm test` | Run Jest tests |
| `pnpm lint` | Run ESLint |
| `pnpm format` | Format with Prettier |
| `pnpm type-check` | TypeScript check |
