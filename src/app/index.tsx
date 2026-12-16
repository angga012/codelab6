import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import * as Notifications from 'expo-notifications';

// CODELAB 1: REPEATING DAILY ALARM TRIGGER
export async function scheduleFiveSecondNotification(): Promise<string> {
  const notificationId = await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Lunchtime Operative! 🍲',
      body: 'Your favorite Level 5 Seblak spot is open. Order now before it sells out!',
      sound: true,
      data: { promoCode: 'EATGOOD99' },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: 12,
      minute: 0,
    },
  });

  return notificationId;
}

/**
 * Cancels a specific scheduled notification by its ID.
 * @param {string} notificationId The ID returned when scheduling the notification.
 */
export async function cancelSpecificReminder(notificationId: string): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(notificationId);
  Alert.alert('Mission Aborted', 'Scheduled reminder has been canceled!');
}

/**
 * Wipes all scheduled notifications and dismisses active alerts in the tray.
 */
export async function clearAllReminders(): Promise<void> {
  // Cancel all future upcoming scheduled alerts
  await Notifications.cancelAllScheduledNotificationsAsync();

  // Clear all currently displayed notifications sitting in the user's notification tray
  await Notifications.dismissAllNotificationsAsync();

  Alert.alert('Tray Cleared', 'All reminders have been wiped clean.');
}

export default function IndexScreen() {
  const router = useRouter();
  const [scheduledId, setScheduledId] = useState<string | null>(null);

  const handleScheduleDaily = async () => {
    const id = await scheduleFiveSecondNotification();
    setScheduledId(id);
    Alert.alert('Scheduled', `Daily reminder ID: ${id}`);
  };

  const handleCancelSpecific = async () => {
    if (!scheduledId) {
      Alert.alert('No Active ID', 'Schedule a reminder first to get a notificationId.');
      return;
    }
    await cancelSpecificReminder(scheduledId);
    setScheduledId(null);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Modul 6 - Local & Scheduled</Text>

      <TouchableOpacity style={styles.button} onPress={handleScheduleDaily}>
        <Text style={styles.buttonText}>Jadwalkan Alarm Harian (12:00)</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.warnButton} onPress={handleCancelSpecific}>
        <Text style={styles.buttonText}>Batalkan Notifikasi Ini Saja</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.dangerButton} onPress={clearAllReminders}>
        <Text style={styles.buttonText}>Clear All Reminders</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.pushNavButton} onPress={() => router.push('/push')}>
        <Text style={styles.buttonText}>Buka Layar Ambil Push Token</Text>
      </TouchableOpacity>

      <Text style={styles.metaText}>
        Saved Notification ID: {scheduledId ?? 'Belum ada'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
  warnButton: {
    backgroundColor: '#d97706',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  dangerButton: {
    backgroundColor: '#dc2626',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  pushNavButton: {
    backgroundColor: '#4f46e5',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
  },
  metaText: {
    marginTop: 8,
    fontSize: 13,
    color: '#4b5563',
    textAlign: 'center',
  },
});