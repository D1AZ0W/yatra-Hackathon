import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEYS = {
  USER: '@yatra_user',
  AUTH_TOKEN: '@yatra_auth_token',
  RIDE_STATE: '@yatra_ride_state',
  WALLET: '@yatra_wallet',
  SETTINGS: '@yatra_settings',
} as const;

export const storage = {
  // User
  async setUser(user: any): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
  },

  async getUser(): Promise<any | null> {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.USER);
    return data ? JSON.parse(data) : null;
  },

  async removeUser(): Promise<void> {
    await AsyncStorage.removeItem(STORAGE_KEYS.USER);
  },

  // Auth Token
  async setAuthToken(token: string): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token);
  },

  async getAuthToken(): Promise<string | null> {
    return await AsyncStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
  },

  async removeAuthToken(): Promise<void> {
    await AsyncStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
  },

  // Ride State
  async setRideState(state: any): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.RIDE_STATE, JSON.stringify(state));
  },

  async getRideState(): Promise<any | null> {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.RIDE_STATE);
    return data ? JSON.parse(data) : null;
  },

  async removeRideState(): Promise<void> {
    await AsyncStorage.removeItem(STORAGE_KEYS.RIDE_STATE);
  },

  // Wallet
  async setWallet(wallet: any): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.WALLET, JSON.stringify(wallet));
  },

  async getWallet(): Promise<any | null> {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.WALLET);
    return data ? JSON.parse(data) : null;
  },

  // Settings
  async setSettings(settings: any): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  },

  async getSettings(): Promise<any | null> {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.SETTINGS);
    return data ? JSON.parse(data) : null;
  },

  // Clear all
  async clearAll(): Promise<void> {
    await AsyncStorage.multiRemove(Object.values(STORAGE_KEYS));
  },
};
