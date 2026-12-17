import * as Notifications from "expo-notifications";
import { useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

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
  const [statusMessage, setStatusMessage] = useState(
    "Pilih aksi untuk mencoba notifikasi.",
  );

  const triggerInstantNotification = async () => {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: "Notifikasi Instan",
          body: "Notifikasi berhasil dikirim saat tombol ditekan.",
          sound: true,
          data: { screen: "/local" },
        },
        trigger: null,
      });
      setStatusMessage("Notifikasi instan berhasil dikirim.");
    } catch (error) {
      console.error("Gagal mengirim notifikasi instan:", error);
      Alert.alert(
        "Notifikasi Gagal",
        error instanceof Error
          ? error.message
          : "Notifikasi tidak dapat dikirim.",
      );
    }
  };

  const triggerDelayedNotification = async () => {
    try {
      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title: "Pengingat 10 Detik",
          body: "Ini notifikasi yang dijadwalkan 10 detik sebelumnya.",
          sound: true,
          data: { screen: "/local" },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: 10,
          repeats: false,
        },
      });
      setLastScheduledId(id);
      setStatusMessage("Pengingat berhasil dijadwalkan untuk 10 detik lagi.");
    } catch (error) {
      console.error("Gagal menjadwalkan notifikasi:", error);
      Alert.alert(
        "Jadwal Gagal",
        error instanceof Error
          ? error.message
          : "Notifikasi tidak dapat dijadwalkan.",
      );
    }
  };

  const cancelLastScheduled = async () => {
    if (!lastScheduledId) {
      Alert.alert("Info", "Belum ada notifikasi terjadwal yang disimpan.");
      return;
    }
    await Notifications.cancelScheduledNotificationAsync(lastScheduledId);
    setLastScheduledId(null);
    setStatusMessage("Jadwal notifikasi berhasil dibatalkan.");
    Alert.alert(
      "Dibatalkan",
      "Notifikasi terjadwal terakhir berhasil dibatalkan.",
    );
  };

  const handleStartMission = async () => {
    const id = await startMissionWithReminder();
    setMissionReminderId(id);
    setStatusMessage("Alarm misi berhasil dijadwalkan untuk 30 menit lagi.");
  };

  const handleCompleteMission = async () => {
    await completeMissionAndCancelAlert();
    setMissionReminderId(null);
    setStatusMessage("Alarm misi dibatalkan.");
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={styles.eyebrow}>PUSAT NOTIFIKASI</Text>
        <Text style={styles.title}>Pengingat Anda</Text>
        <Text style={styles.subtitle}>
          Kirim notifikasi sekarang atau atur pengingat sesuai kebutuhan.
        </Text>
      </View>

      <View style={styles.statusCard}>
        <View style={styles.statusDot} />
        <Text style={styles.statusText}>{statusMessage}</Text>
      </View>

      <Text style={styles.sectionTitle}>Notifikasi Lokal</Text>
      <View style={styles.card}>
        <View style={styles.cardHeading}>
          <View>
            <Text style={styles.cardEyebrow}>KIRIM SEKARANG</Text>
            <Text style={styles.cardTitle}>Notifikasi instan</Text>
          </View>
          <Text style={styles.cardBadge}>SEKARANG</Text>
        </View>
        <Text style={styles.cardDescription}>
          Tampilkan notifikasi langsung saat tombol ditekan.
        </Text>
        <TouchableOpacity
          accessibilityRole="button"
          style={styles.primaryButton}
          onPress={triggerInstantNotification}
        >
          <Text style={styles.buttonText}>Kirim Notifikasi</Text>
          <Text style={styles.buttonArrow}>›</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <View style={styles.cardHeading}>
          <View>
            <Text style={styles.cardEyebrow}>PENGINGAT TERJADWAL</Text>
            <Text style={styles.cardTitle}>Jadwalkan notifikasi</Text>
          </View>
          <Text style={styles.cardBadge}>10 DETIK</Text>
        </View>
        <Text style={styles.cardDescription}>
          Notifikasi akan muncul 10 detik setelah dijadwalkan.
        </Text>
        <TouchableOpacity
          accessibilityRole="button"
          style={styles.secondaryButton}
          onPress={triggerDelayedNotification}
        >
          <Text style={styles.buttonText}>Jadwalkan 10 Detik</Text>
          <Text style={styles.buttonArrow}>›</Text>
        </TouchableOpacity>
        <TouchableOpacity
          accessibilityRole="button"
          style={styles.textButton}
          onPress={cancelLastScheduled}
        >
          <Text style={styles.cancelText}>Batalkan jadwal terakhir</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>Alarm Misi</Text>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Pengingat 30 menit</Text>
        <Text style={styles.cardDescription}>
          Atur alarm misi, lalu batalkan kapan saja sebelum waktunya.
        </Text>
        <TouchableOpacity
          accessibilityRole="button"
          style={styles.secondaryButton}
          onPress={handleStartMission}
        >
          <Text style={styles.buttonText}>Mulai Alarm Misi</Text>
          <Text style={styles.buttonArrow}>›</Text>
        </TouchableOpacity>
        <TouchableOpacity
          accessibilityRole="button"
          style={styles.textButton}
          onPress={handleCompleteMission}
        >
          <Text style={styles.cancelText}>Selesaikan & batalkan alarm</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.detailsCard}>
        <Text style={styles.sectionTitle}>Status Jadwal</Text>
        <Text style={styles.infoLabel}>Notifikasi 10 detik</Text>
        <Text selectable style={styles.infoText}>
          {lastScheduledId ?? "Belum ada jadwal aktif"}
        </Text>
        <Text style={styles.infoLabel}>Alarm misi</Text>
        <Text selectable style={styles.infoText}>
          {missionReminderId ?? "Belum ada alarm aktif"}
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 32,
    paddingBottom: 40,
    gap: 14,
    backgroundColor: "#0b1220",
  },
  header: {
    marginBottom: 6,
  },
  eyebrow: {
    color: "#60a5fa",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1.5,
  },
  title: {
    marginTop: 8,
    color: "#f8fafc",
    fontSize: 30,
    fontWeight: "800",
  },
  subtitle: {
    marginTop: 6,
    color: "#9aa9bd",
    fontSize: 15,
    lineHeight: 22,
  },
  statusCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    gap: 10,
    borderRadius: 14,
    backgroundColor: "#12233a",
    borderWidth: 1,
    borderColor: "#1d3b5f",
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#38bdf8",
  },
  statusText: {
    flex: 1,
    color: "#d8e6f7",
    fontSize: 13,
    lineHeight: 19,
  },
  sectionTitle: {
    marginTop: 4,
    color: "#e2e8f0",
    fontSize: 17,
    fontWeight: "700",
  },
  card: {
    padding: 17,
    gap: 12,
    borderRadius: 18,
    backgroundColor: "#121d2e",
    borderWidth: 1,
    borderColor: "#24344a",
  },
  cardHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  cardEyebrow: {
    color: "#7f93ad",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
  },
  cardTitle: {
    marginTop: 4,
    color: "#f1f5f9",
    fontSize: 18,
    fontWeight: "700",
  },
  cardBadge: {
    overflow: "hidden",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: "#1e3551",
    color: "#93c5fd",
    fontSize: 10,
    fontWeight: "700",
  },
  cardDescription: {
    color: "#9aa9bd",
    fontSize: 13,
    lineHeight: 20,
  },
  primaryButton: {
    minHeight: 50,
    paddingHorizontal: 16,
    borderRadius: 13,
    backgroundColor: "#2563eb",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  secondaryButton: {
    minHeight: 50,
    paddingHorizontal: 16,
    borderRadius: 13,
    backgroundColor: "#0f766e",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  buttonText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "700",
  },
  buttonArrow: {
    color: "#ffffff",
    fontSize: 26,
    lineHeight: 28,
    fontWeight: "300",
  },
  textButton: {
    minHeight: 38,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelText: {
    color: "#fca5a5",
    fontSize: 13,
    fontWeight: "600",
  },
  detailsCard: {
    marginTop: 2,
    padding: 16,
    gap: 8,
    borderRadius: 16,
    backgroundColor: "#101a29",
    borderWidth: 1,
    borderColor: "#24344a",
  },
  infoLabel: {
    marginTop: 4,
    color: "#9aa9bd",
    fontSize: 12,
    fontWeight: "600",
  },
  infoText: {
    color: "#dbeafe",
    fontSize: 12,
    lineHeight: 18,
    fontVariant: ["tabular-nums"],
  },
});
