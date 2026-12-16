import * as Notifications from "expo-notifications";
import { useState } from "react";
import { Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";

// CODELAB 2: CANCEL SPECIFIC SCHEDULED NOTIFICATION
let activeReminderId: string | null = null;

// 1.2 FUNCTION: START MISSION & SCHEDULE TIMER
export async function startMissionWithReminder(): Promise<string | null> {
  activeReminderId = await Notifications.scheduleNotificationAsync({
    content: {
      title: "Tactical HQ Alert",
      body: "Operative! Only 5 minutes remaining to secure your sector!",
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 1800, // 30 Minutes
      repeats: false,
    },
  });

  console.log("Reminder scheduled with ID:", activeReminderId);
  return activeReminderId;
}

// 1.3 FUNCTION: COMPLETE MISSION & CANCEL ALARM EARLY
export async function completeMissionAndCancelAlert(): Promise<void> {
  if (!activeReminderId) {
    console.log("No active reminder to cancel.");
    Alert.alert("Info", "Tidak ada pengingat misi aktif untuk dibatalkan.");
    return;
  }

  await Notifications.cancelScheduledNotificationAsync(activeReminderId);

  activeReminderId = null;
  console.log("Mission accomplished! Scheduled alarm successfully canceled.");
  Alert.alert("Mission Accomplished", "Scheduled alarm successfully canceled.");
}

export default function LocalScreen() {
  const [lastScheduledId, setLastScheduledId] = useState<string | null>(null);
  const [missionReminderId, setMissionReminderId] = useState<string | null>(
    null,
  );

  const triggerInstantNotification = async () => {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Notifikasi Instan",
        body: "Pemberitahuan lokal muncul langsung saat dipicu.",
        sound: true,
        data: { screen: "/local" },
      },
      trigger: null,
    });
  };

  const triggerDelayedNotification = async () => {
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: "Pengingat Tertunda",
        body: "Notifikasi ini muncul 5 detik setelah dijadwalkan.",
        sound: true,
        data: { screen: "/local" },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 5,
        repeats: false,
      },
    });
    setLastScheduledId(id);
  };

  const cancelLastScheduled = async () => {
    if (!lastScheduledId) {
      Alert.alert("Info", "Belum ada notifikasi terjadwal yang disimpan.");
      return;
    }
    await Notifications.cancelScheduledNotificationAsync(lastScheduledId);
    setLastScheduledId(null);
    Alert.alert(
      "Dibatalkan",
      "Notifikasi terjadwal terakhir berhasil dibatalkan.",
    );
  };

  const handleStartMission = async () => {
    const id = await startMissionWithReminder();
    setMissionReminderId(id);
  };

  const handleCompleteMission = async () => {
    await completeMissionAndCancelAlert();
    setMissionReminderId(null);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Local & Scheduled Notifications</Text>

      <TouchableOpacity
        style={styles.button}
        onPress={triggerInstantNotification}
      >
        <Text style={styles.buttonText}>Kirim Notifikasi Instan</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.button}
        onPress={triggerDelayedNotification}
      >
        <Text style={styles.buttonText}>Jadwalkan 5 Detik</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.cancelButton}
        onPress={cancelLastScheduled}
      >
        <Text style={styles.buttonText}>Batalkan Jadwal Terakhir</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.missionButton}
        onPress={handleStartMission}
      >
        <Text style={styles.buttonText}>Mulai Misi (Alarm 30 Menit)</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.cancelButton}
        onPress={handleCompleteMission}
      >
        <Text style={styles.buttonText}>Selesaikan Misi & Batalkan Alarm</Text>
      </TouchableOpacity>

      <Text style={styles.infoText}>
        ID Terjadwal Aktif: {lastScheduledId ?? "Tidak ada"}
      </Text>
      <Text style={styles.infoText}>
        ID Alarm Misi Aktif: {missionReminderId ?? "Tidak ada"}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: "center",
    gap: 10,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 6,
    textAlign: "center",
  },
  button: {
    backgroundColor: "#2563eb",
    padding: 13,
    borderRadius: 8,
    alignItems: "center",
  },
  missionButton: {
    backgroundColor: "#0f766e",
    padding: 13,
    borderRadius: 8,
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: "#dc2626",
    padding: 13,
    borderRadius: 8,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "600",
  },
  infoText: {
    marginTop: 4,
    fontSize: 13,
    color: "#4b5563",
  },
});
