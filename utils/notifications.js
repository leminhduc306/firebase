import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Platform, Alert } from 'react-native';
import Constants from 'expo-constants';

// Configure notification handler
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function registerForPushNotificationsAsync() {
  let token = null;

  // Check if physical device
  if (!Device.isDevice) {
    console.log('⚠️ Must use physical device for Push Notifications');
    return null;
  }

  // Request permissions
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  
  if (finalStatus !== 'granted') {
    console.log('❌ Push notification permission denied');
    return null;
  }

  console.log('✅ Push notification permission granted');

  // Prefer FCM token on Android (requires google-services.json and a native/dev build)
  if (Platform.OS === 'android') {
    try {
      const deviceToken = await Notifications.getDevicePushTokenAsync();
      token = deviceToken?.data ?? null;
      if (token) {
        console.log('✅ Got FCM registration token:', token);
        Alert.alert('FCM token', token);
        
        // Configure Android notification channel
        await Notifications.setNotificationChannelAsync('default', {
          name: 'default',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#FF231F7C',
        });
        console.log('✅ Android notification channel configured');
        return token;
      }
    } catch (e) {
      console.log('ℹ️ Failed to get FCM device token, will try Expo token:', e?.message);
    }
  }

  // Fallback: try Expo Push Token (works in Expo Go/EAS projects)
  try {
    const tokenData = await Notifications.getExpoPushTokenAsync({
      projectId: 'fir-duclm',
    });
    token = tokenData.data;
    console.log('✅ Got Expo Push Token:', token);
  } catch (error) {
    console.log('❌ Failed to get Expo Push Token:', error.message);
    return null;
  }

  return token;
}

// Send local notification (for testing)
export async function sendTestNotification() {
  const { status } = await Notifications.getPermissionsAsync();
  
  if (status !== 'granted') {
    console.log('❌ No notification permission');
    return false;
  }

  await Notifications.scheduleNotificationAsync({
    content: {
      title: '🔔 Test Notification',
      body: 'This is a test notification from your Firebase app!',
      sound: true,
      data: { type: 'test' },
    },
    trigger: null, // null = show immediately
  });

  console.log('✅ Test notification sent');
  return true;
}
