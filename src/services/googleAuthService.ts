import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import Constants from 'expo-constants';
import { apiBaseUrlWithApiPrefix } from '../config/api';

WebBrowser.maybeCompleteAuthSession();

const webClientId = Constants.expoConfig?.extra?.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || '331902106096-hii2m9gobtqlbrf5tnjiga0bkmaklek7.apps.googleusercontent.com';
const androidClientId = Constants.expoConfig?.extra?.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID || '331902106096-c760a65priggnn6jvmlv0bvesc3vos16.apps.googleusercontent.com';
const iosClientId = Constants.expoConfig?.extra?.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID || '331902106096-cbtatvcvva8pheag3c992dpskihrm324.apps.googleusercontent.com';

export const GOOGLE_AUTH_CANCELLED = 'GOOGLE_AUTH_CANCELLED';

export const useGoogleAuth = () => {
  const [request, response, promptAsync] = Google.useAuthRequest({
    webClientId,
    androidClientId,
    iosClientId,
    // Use web client ID as fallback for iOS
    expoClientId: webClientId,
  });

  return { request, response, promptAsync };
};

export interface GoogleAuthResult {
  token: string;
  user: {
    id: string;
    email: string;
    name?: string;
    role?: 'parent' | 'caregiver' | 'admin' | 'superadmin';
    profileImage?: string;
  };
}

export const googleAuthService = {
  async processAuthResponse(response: any): Promise<GoogleAuthResult | null> {
    if (response?.type === 'cancel' || response?.type === 'dismiss') {
      return null;
    }

    if (response?.type === 'error') {
      console.error('Google sign-in error response:', response.error, response.params);
      throw new Error(
        response.error?.message ||
          response.params?.error_description ||
          'Google authentication failed'
      );
    }

    if (response?.type !== 'success') {
      return null;
    }

    try {
      const { authentication } = response;

      // Get user info from Google
      const userInfoResponse = await fetch(
        'https://www.googleapis.com/userinfo/v2/me',
        {
          headers: { Authorization: `Bearer ${authentication?.accessToken}` },
        }
      );
      const userInfo = await userInfoResponse.json();

      // Send to backend
      const backendResponse = await fetch(`${apiBaseUrlWithApiPrefix}/auth/google`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          idToken: authentication?.idToken,
          accessToken: authentication?.accessToken,
          email: userInfo.email,
          name: userInfo.name,
          profileImage: userInfo.picture,
        }),
      });

      const data = await backendResponse.json().catch(() => null);

      if (!backendResponse.ok || !data?.success || !data?.token || !data?.user) {
        throw new Error(data?.error || 'Google authentication failed on the server');
      }

      return { token: data.token, user: data.user };
    } catch (error) {
      console.error('Google sign-in error:', error);
      throw error;
    }
  },
};
