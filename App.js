import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { onAuthStateChanged } from 'firebase/auth';
import { StyleSheet, View, ActivityIndicator, Alert } from 'react-native';
import * as Notifications from 'expo-notifications';
import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';
import ProfileScreen from './screens/ProfileScreen';
import { getFirebaseAuth } from './firebaseConfig';
import { registerForPushNotificationsAsync } from './utils/notifications';
import { saveUserPushToken } from './utils/savePushToken';

const Stack = createNativeStackNavigator();

// Configure how notifications are handled when app is foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export default function App() {
  const [initializing, setInitializing] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(getFirebaseAuth(), async (u) => {
      setUser(u);
      setInitializing(false);
      if (u) {
        try {
          console.log('User logged in, requesting notification permission...');
          const token = await registerForPushNotificationsAsync();
          console.log('Expo Push Token:', token);
          if (token) {
            await saveUserPushToken({ uid: u.uid, expoPushToken: token });
            console.log('Token saved to Firestore successfully');
          } else {
            console.log('No token received - permission may be denied or device not supported');
          }
        } catch (error) {
          console.error('Error registering for notifications:', error);
        }
      }
    });
    return unsubscribe;
  }, []);

  // Listen for notifications (foreground) and user interactions (tap)
  useEffect(() => {
    const receivedSub = Notifications.addNotificationReceivedListener((notification) => {
      const { title, body } = notification.request.content;
      Alert.alert(title || 'Thông báo', body || 'Bạn có thông báo mới');
    });

    const responseSub = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data || {};
      // Handle navigation via data.screen if you pass it from server
      console.log('Notification tapped with data:', data);
    });

    return () => {
      receivedSub.remove();
      responseSub.remove();
    };
  }, []);

  if (initializing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator>
        {user ? (
          <Stack.Screen name="Profile" component={ProfileScreen} />
        ) : (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
