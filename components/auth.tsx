import { clientId, discovery, redirectUri } from '@/utils/keycloak';
import * as AuthSession from 'expo-auth-session';
import * as Crypto from 'expo-crypto';
import * as WebBrowser from 'expo-web-browser';
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

WebBrowser.maybeCompleteAuthSession();

export default function Auth({
  onSignIn,
}: {
  onSignIn: (session: AuthSession.TokenResponse) => Promise<void>;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [state, setState] = useState(() => Crypto.randomUUID());
  const [request, , promptAsync] = AuthSession.useAuthRequest(
    {
      clientId,
      redirectUri,
      responseType: AuthSession.ResponseType.Code,
      scopes: ['openid', 'profile', 'email'],
      state,
      usePKCE: true,
    },
    discovery,
  );

  const signIn = async () => {
    if (!request || request.state !== state || !discovery) return;
    setError('');
    setLoading(true);
    try {
      const result = await promptAsync();
      if (result.type === 'success') {
        if (!result.params.code || !request.codeVerifier) {
          throw new Error('The authorization response was incomplete.');
        }
        const session = await AuthSession.exchangeCodeAsync(
          {
            clientId,
            code: result.params.code,
            redirectUri,
            extraParams: { code_verifier: request.codeVerifier },
          },
          discovery,
        );
        if (!session.accessToken)
          throw new Error('No access token was returned.');
        await onSignIn(session);
      } else if (result.type === 'error') {
        throw new Error(result.error?.message || 'Authorization failed.');
      } else if (result.type === 'locked') {
        throw new Error('A sign-in is already in progress.');
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to sign in.');
    } finally {
      setState(Crypto.randomUUID());
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-background justify-center px-8 gap-4">
      <Text className="font-lexend-extraBold text-3xl uppercase text-white text-center mb-4">
        Pulse
      </Text>
      <Text className="font-lexend-extraLight text-muted-alt text-center text-sm mb-4">
        Sign in to continue
      </Text>
      {!discovery || !clientId ? (
        <Text accessibilityRole="alert" className="text-white text-center">
          Configure the Keycloak issuer and client ID to sign in.
        </Text>
      ) : null}
      {error ? (
        <Text accessibilityRole="alert" className="text-white text-center">
          {error}
        </Text>
      ) : null}
      <Pressable
        onPress={signIn}
        disabled={
          !request ||
          request.state !== state ||
          !discovery ||
          !clientId ||
          loading
        }
        className="bg-white rounded-lg py-3 mt-2">
        <Text className="text-black font-lexend-extraBold text-sm text-center">
          {loading ? 'Signing in...' : 'Sign In'}
        </Text>
      </Pressable>
    </View>
  );
}
