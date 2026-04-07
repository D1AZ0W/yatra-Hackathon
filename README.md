# Yatra Mobile App

A React Native (Expo) mobile application for the Yatra bus transit system. This app provides functionality for three user roles: Passengers, Drivers, and Administrators.

## Features

### Passenger Features
- **Live Bus Map**: Real-time view of nearby buses with route information
- **QR Code Scanning**: Scan bus QR codes to start rides
- **Digital Wallet**: Top-up and manage balance for fare payments
- **Ride Tracking**: Track current ride progress and fare calculation
- **Payment**: Multiple payment options including wallet, cash, and digital payments

### Driver Features
- **Dashboard**: Overview of today's trips, passengers, and earnings
- **Passenger Management**: View current passengers and manage QR code verification
- **Earnings Tracker**: Track daily, weekly, and monthly earnings
- **Route Management**: View assigned route and stops

### Admin Features
- **Analytics Dashboard**: System-wide statistics and performance metrics
- **Driver Management**: Add, edit, and manage driver accounts
- **Route Management**: Create and manage bus routes and stops
- **Transaction History**: View and filter all system transactions

## Tech Stack

- **Framework**: React Native with Expo
- **Navigation**: Expo Router (file-based routing)
- **State Management**: React Context API
- **Maps**: React Native Maps
- **Camera/QR**: Expo Camera with barcode scanning
- **Location**: Expo Location
- **Storage**: AsyncStorage
- **Icons**: Expo Vector Icons (Ionicons)

## Prerequisites

- Node.js 18+
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator (Mac only) or Android Emulator
- Expo Go app on your physical device (optional)

## Installation

1. Navigate to the mobile app directory:
   ```bash
   cd yatra-mobile
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npx expo start
   ```

4. Run on your preferred platform:
   - Press `i` for iOS Simulator
   - Press `a` for Android Emulator
   - Scan QR code with Expo Go app for physical device

## Environment Variables

Create a `.env` file in the root of `yatra-mobile`:

```env
EXPO_PUBLIC_API_URL=https://your-api-url.com
EXPO_PUBLIC_MAPS_API_KEY=your-google-maps-api-key
```

## Project Structure

```
yatra-mobile/
├── app/                    # Expo Router screens
│   ├── (admin)/           # Admin screens
│   ├── (driver)/          # Driver screens
│   ├── (passenger)/       # Passenger screens
│   ├── auth/              # Authentication screens
│   ├── _layout.tsx        # Root layout
│   └── index.tsx          # Splash/entry screen
├── components/            # Reusable components
│   └── ui/               # UI component library
├── constants/            # Theme and constants
├── context/              # React Context providers
├── types/                # TypeScript type definitions
└── utils/                # Utility functions
```

## Demo Credentials

The app includes mock authentication for testing:

| Role      | Phone        | Password |
|-----------|--------------|----------|
| Passenger | 9800000001   | password |
| Driver    | 9800000002   | password |
| Admin     | 9800000003   | password |

## Building for Production

### iOS
```bash
npx expo build:ios
# or with EAS Build
eas build --platform ios
```

### Android
```bash
npx expo build:android
# or with EAS Build
eas build --platform android
```

## Key Dependencies

| Package | Purpose |
|---------|---------|
| expo-router | File-based navigation |
| react-native-maps | Map display and markers |
| expo-camera | QR code scanning |
| expo-location | GPS location services |
| @react-native-async-storage/async-storage | Local data persistence |
| @expo/vector-icons | Icon library |

## API Integration

The app is designed to work with a REST API backend. Update the `EXPO_PUBLIC_API_URL` environment variable to point to your API server.

The API client (`utils/api.ts`) provides methods for all necessary endpoints.

## Notes

- The app uses mock data by default for demonstration purposes
- Location permissions are required for map and ride tracking features
- Camera permissions are required for QR code scanning
- For production, replace mock authentication with your actual auth system
- Ensure your backend API implements all required endpoints

## Contributing

1. Create a feature branch
2. Make your changes
3. Test on both iOS and Android
4. Submit a pull request

## License

MIT License
