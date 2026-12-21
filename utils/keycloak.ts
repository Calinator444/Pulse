import * as AuthSession from 'expo-auth-session';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const issuer = process.env.EXPO_PUBLIC_KEYCLOAK_ISSUER?.replace(/\/+$/, '');
export const clientId = process.env.EXPO_PUBLIC_KEYCLOAK_CLIENT_ID ?? '';
export const discovery = issuer
  ? {
      authorizationEndpoint: `${issuer}/protocol/openid-connect/auth`,
      tokenEndpoint: `${issuer}/protocol/openid-connect/token`,
    }
  : null;
export const redirectUri = AuthSession.makeRedirectUri({
  scheme: 'pulse',
  native: 'pulse:///',
  isTripleSlashed: true,
});

const storageKey = 'keycloak-session';

export async function readSession(): Promise<AuthSession.TokenResponse | null> {
  const value =
    Platform.OS === 'web'
      ? globalThis.sessionStorage?.getItem(storageKey)
      : await SecureStore.getItemAsync(storageKey);
  if (!value) return null;
  const stored = JSON.parse(value);
  if (
    stored.issuer !== issuer ||
    stored.clientId !== clientId ||
    !stored.refreshToken
  ) {
    return null;
  }
  return new AuthSession.TokenResponse({
    accessToken: '',
    refreshToken: stored.refreshToken,
  });
}

export async function saveSession(session: AuthSession.TokenResponse | null) {
  const value = session?.refreshToken
    ? JSON.stringify({ issuer, clientId, refreshToken: session.refreshToken })
    : null;
  if (Platform.OS === 'web') {
    if (value) globalThis.sessionStorage?.setItem(storageKey, value);
    else globalThis.sessionStorage?.removeItem(storageKey);
  } else if (value) {
    await SecureStore.setItemAsync(storageKey, value);
  } else {
    await SecureStore.deleteItemAsync(storageKey);
  }
}

export async function refreshSession(session: AuthSession.TokenResponse) {
  if (!session.refreshToken || !discovery || !clientId) {
    throw new Error('The session cannot be refreshed.');
  }
  const refreshed = await session.refreshAsync({ clientId }, discovery);
  if (!refreshed.accessToken) throw new Error('No access token was returned.');
  return refreshed;
}
