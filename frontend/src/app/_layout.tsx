import { Stack } from "expo-router";
import { AuthProvider, useAuth } from "../context/AuthContext";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { Button, Text } from "react-native";

SplashScreen.preventAutoHideAsync().catch(() => { });

function RootNavigator() {
  const { isAuthenticated, loading, logout } = useAuth();

  useEffect(() => {
    if (!loading) {
      SplashScreen.hideAsync();
    }
  }, [loading]);

  if (loading) {
    return null;
  }

  return (
    <Stack screenOptions={{ headerShown: true,
      headerRight: () => (
        isAuthenticated ? <Button onPress={logout} title="Logout" /> : null
      ),
    }}>
      
      <Stack.Protected guard={isAuthenticated}>
        <Stack.Screen name="loggedin"
          options={{
            title: 'FROGGRAM',
            headerStyle: {
              backgroundColor: '#6772f1',
            },
            headerTintColor: '#fff',
            headerTitleStyle: {
              fontWeight: 'bold',
            },
          }} />
      </Stack.Protected>

      <Stack.Protected guard={!isAuthenticated}>
        <Stack.Screen name="sign-in" />
        <Stack.Screen name="register" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <RootNavigator />
    </AuthProvider>
  );
}