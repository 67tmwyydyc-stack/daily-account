export type AppPlatform =
  | "web"
  | "android"
  | "ios";

export type AppCapabilities = {
  platform: AppPlatform;
  nativePush: boolean;
  nativePurchases: boolean;
  biometricUnlock: boolean;
  secureStorage: boolean;
};

export interface NativeAppAdapter {
  getCapabilities(): Promise<AppCapabilities>;
  requestPushPermission(): Promise<boolean>;
  getPushToken(): Promise<string | null>;
  clearLocalSession(): Promise<void>;
}

export const webAppAdapter: NativeAppAdapter = {
  async getCapabilities() {
    return {
      platform: "web",
      nativePush: false,
      nativePurchases: false,
      biometricUnlock: false,
      secureStorage: false,
    };
  },

  async requestPushPermission() {
    return false;
  },

  async getPushToken() {
    return null;
  },

  async clearLocalSession() {
    // No native credentials are stored by the web adapter.
  },
};
