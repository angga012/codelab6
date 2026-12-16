import React, { useState } from 'react';
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';

async function registerForPushNotificationsAsync(): Promise<string | null> {
  if (Platform.OS === 'web') {
    Alert.alert('Platform Tidak Didukung', 'Push notification hanya bisa diuji di perangkat fisik.');
    return null;
  }

  if (!Device.isDevice) {
    Alert.alert('Gunakan Perangkat Fisik', 'Push token membutuhkan HP fisik (bukan emulator).');
    return null;
  }

  if (Platform.OS === 'android') {
    try {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
        sound: 'default',
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FF231F7C',
      });
    } catch (error) {
      console.warn('Gagal membuat Android notification channel:', error);
    }
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    Alert.alert('Izin Ditolak', 'Aktifkan izin notifikasi untuk mengambil push token.');
    return null;
  }

  const projectId =
    Constants?.expoConfig?.extra?.eas?.projectId ??
    Constants?.easConfig?.projectId;

  const tokenResponse = projectId
    ? await Notifications.getExpoPushTokenAsync({ projectId })
    : await Notifications.getExpoPushTokenAsync();

  return tokenResponse.data;
}

export default function PushScreen() {
  const [expoPushToken, setExpoPushToken] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  const handleGetToken = async () => {
    try {
      setLoading(true);
      const token = await registerForPushNotificationsAsync();
      if (token) {
        setExpoPushToken(token);
      }
    } catch (error: any) {
      Alert.alert('Error Push Token', error?.message ?? 'Terjadi kesalahan saat mengambil token.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyToken = async () => {
    if (!expoPushToken) {
      Alert.alert('Token Kosong', 'Ambil push token terlebih dahulu.');
      return;
    }
    await Clipboard.setStringAsync(expoPushToken);
    Alert.alert('Tersalin', 'Expo Push Token berhasil disalin ke clipboard.');
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Modul 6 - Remote Push Token</Text>

      <TouchableOpacity
        style={[styles.button, loading && styles.disabledButton]}
        onPress={handleGetToken}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading ? 'Mengambil Token...' : 'Ambil Push Token'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.copyButton} onPress={handleCopyToken}>
        <Text style={styles.buttonText}>Salin Token</Text>
      </TouchableOpacity>

      <View style={styles.tokenBox}>
        <Text style={styles.label}>Expo Push Token:</Text>
        <Text selectable style={styles.tokenText}>
          {expoPushToken || 'Belum diambil'}
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
    gap: 12,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  button: {
    backgroundColor: '#2563eb',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  copyButton: {
    backgroundColor: '#059669',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  disabledButton: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
  },
  tokenBox: {
    marginTop: 8,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#d1d5db',
    backgroundColor: '#f9fafb',
    gap: 6,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
  },
  tokenText: {
    fontSize: 13,
    color: '#111827',
  },
});