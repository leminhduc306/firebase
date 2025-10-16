import React, { useEffect, useState } from 'react';
import { View, TextInput, Button, StyleSheet, Text, Alert, ScrollView } from 'react-native';
import { updateEmail, updatePassword, updateProfile, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { getFirebaseAuth, getFirebaseDb } from '../firebaseConfig';
import { sendTestNotification } from '../utils/notifications';

export default function ProfileScreen() {
  const auth = getFirebaseAuth();
  const user = auth.currentUser;
  const [displayName, setDisplayName] = useState(user?.displayName ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [address, setAddress] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadProfile = async () => {
      if (!user) return;
      const ref = doc(getFirebaseDb(), 'users', user.uid);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        const data = snap.data();
        // Load all fields from Firestore, fallback to auth data
        setDisplayName(data.displayName ?? user.displayName ?? '');
        setEmail(data.email ?? user.email ?? '');
        setPhoneNumber(data.phoneNumber ?? '');
        setAddress(data.address ?? '');
      }
    };
    loadProfile();
  }, [user]);

  const onSave = async () => {
    if (!user) return;
    setLoading(true);
    try {
      // Update auth profile
      if (displayName !== user.displayName) {
        await updateProfile(user, { displayName });
      }
      if (email && email !== user.email) {
        await updateEmail(user, email.trim());
      }
      if (newPassword) {
        await updatePassword(user, newPassword);
        setNewPassword('');
      }
      
      // Update Firestore profile
      await setDoc(
        doc(getFirebaseDb(), 'users', user.uid),
        {
          uid: user.uid,
          email: email || user.email,
          displayName: displayName || null,
          phoneNumber: phoneNumber || null,
          address: address || null,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      
      // Reload auth user to sync profile changes
      await user.reload();
      
      Alert.alert('Success', 'Profile updated');
    } catch (e) {
      Alert.alert('Update failed', e.message ?? String(e));
    } finally {
      setLoading(false);
    }
  };

  const onLogout = async () => {
    await signOut(auth);
  };

  const onTestNotification = async () => {
    const success = await sendTestNotification();
    if (success) {
      Alert.alert('Success', 'Test notification sent! Check your notifications.');
    } else {
      Alert.alert('Error', 'Please enable notifications in settings');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Profile</Text>
      <TextInput style={styles.input} placeholder="Display name" value={displayName} onChangeText={setDisplayName} />
      <TextInput style={styles.input} placeholder="Email" value={email} onChangeText={setEmail} autoCapitalize="none" />
      <TextInput style={styles.input} placeholder="Phone number" value={phoneNumber} onChangeText={setPhoneNumber} keyboardType="phone-pad" />
      <TextInput style={styles.input} placeholder="Address" value={address} onChangeText={setAddress} />
      <TextInput style={styles.input} placeholder="New password" value={newPassword} onChangeText={setNewPassword} secureTextEntry />
      <Button title={loading ? 'Saving...' : 'Save changes'} onPress={onSave} disabled={loading} />
      <View style={{ height: 16 }} />
      <Button title="🔔 Test Notification" onPress={onTestNotification} color="#5cb85c" />
      <View style={{ height: 16 }} />
      <Button title="Logout" onPress={onLogout} color="#d9534f" />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 24,
  },
  title: {
    fontSize: 24,
    marginBottom: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
});


