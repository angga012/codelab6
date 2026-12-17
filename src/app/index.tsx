import * as Notifications from "expo-notifications";
import { AndroidImportance } from "expo-notifications";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

async function ensureNotificationPermission(): Promise<boolean> {
  if (Platform.OS === "web") {
    Alert.alert(
      "Platform Tidak Didukung",
      "Notifikasi hanya tersedia di aplikasi perangkat.",
    );
    return false;
  }

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "default",
      importance: AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#FF231F7C",
    });
  }

  const { status } = await Notifications.getPermissionsAsync();
  const finalStatus =
    status === "granted"
      ? status
      : (await Notifications.requestPermissionsAsync()).status;

  if (finalStatus !== "granted") {
    Alert.alert(
      "Izin Ditolak",
      "Aktifkan izin notifikasi untuk menggunakan fitur ini.",
    );
    return false;
  }

  return true;
}

export async function scheduleDailyNotification(): Promise<string> {
  return Notifications.scheduleNotificationAsync({
    content: {
      title: "Lunchtime Operative! 🍲",
      body: "Your favorite Level 5 Seblak spot is open. Order now before it sells out!",
      sound: true,
      data: { promoCode: "EATGOOD99" },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: 12,
      minute: 0,
    },
  });
}

export async function scheduleFiveSecondNotification(): Promise<string> {
  return Notifications.scheduleNotificationAsync({
    content: {
      title: "Notifikasi 5 Detik",
      body: "Notifikasi terjadwal Anda sudah tiba.",
      sound: true,
      data: { screen: "/" },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 5,
      repeats: false,
    },
  });
}

export async function sendImmediateNotification(): Promise<string> {
  return Notifications.scheduleNotificationAsync({
    content: {
      title: "Notifikasi Langsung",
      body: "Notifikasi muncul saat tombol ditekan.",
      sound: true,
      data: { screen: "/" },
    },
    trigger: null,
  });
}

export async function cancelSpecificReminder(
  notificationId: string,
): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(notificationId);
  Alert.alert("Dibatalkan", "Notifikasi terjadwal berhasil dibatalkan.");
}

export async function clearAllReminders(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  await Notifications.dismissAllNotificationsAsync();
  Alert.alert(
    "Selesai",
    "Semua jadwal dan notifikasi aktif telah dibersihkan.",
  );
}

export default function IndexScreen() {
  const router = useRouter();
  const [scheduledId, setScheduledId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState("Pilih aksi notifikasi.");

  const handleSendImmediate = async () => {
    try {
      if (!(await ensureNotificationPermission())) return;
      await sendImmediateNotification();
      setStatusMessage("Notifikasi langsung berhasil dikirim.");
    } catch (error) {
      console.error("Gagal mengirim notifikasi langsung:", error);
      Alert.alert(
        "Notifikasi Gagal",
        error instanceof Error
          ? error.message
          : "Notifikasi tidak dapat dikirim.",
      );
    }
  };

  const handleScheduleFiveSeconds = async () => {
    try {
      if (!(await ensureNotificationPermission())) return;
      const id = await scheduleFiveSecondNotification();
      setScheduledId(id);
      setStatusMessage("Notifikasi berhasil dijadwalkan untuk 5 detik lagi.");
    } catch (error) {
      console.error("Gagal menjadwalkan notifikasi 5 detik:", error);
      Alert.alert(
        "Jadwal Gagal",
        error instanceof Error
          ? error.message
          : "Notifikasi tidak dapat dijadwalkan.",
      );
    }
  };

  const handleScheduleDaily = async () => {
    try {
      if (!(await ensureNotificationPermission())) return;
      const id = await scheduleDailyNotification();
      setScheduledId(id);
      setStatusMessage("Alarm harian berhasil dijadwalkan pada pukul 12:00.");
    } catch (error) {
      console.error("Gagal menjadwalkan alarm harian:", error);
      Alert.alert(
        "Jadwal Gagal",
        error instanceof Error
          ? error.message
          : "Alarm harian tidak dapat dijadwalkan.",
      );
    }
  };

  const handleCancelSpecific = async () => {
    if (!scheduledId) {
      Alert.alert("Belum Ada Jadwal", "Jadwalkan notifikasi terlebih dahulu.");
      return;
    }

    try {
      await cancelSpecificReminder(scheduledId);
      setScheduledId(null);
      setStatusMessage("Jadwal notifikasi terakhir berhasil dibatalkan.");
    } catch (error) {
      console.error("Gagal membatalkan notifikasi:", error);
      Alert.alert(
        "Gagal Membatalkan",
        error instanceof Error
          ? error.message
          : "Jadwal tidak dapat dibatalkan.",
      );
    }
  };

  const handleClearAll = async () => {
    try {
      await clearAllReminders();
      setScheduledId(null);
      setStatusMessage("Semua jadwal notifikasi sudah dibersihkan.");
    } catch (error) {
      console.error("Gagal membersihkan notifikasi:", error);
      Alert.alert(
        "Gagal Membersihkan",
        error instanceof Error
          ? error.message
          : "Notifikasi tidak dapat dibersihkan.",
      );
    }
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={styles.eyebrow}>MODUL 6</Text>
        <Text style={styles.title}>Local & Scheduled</Text>
        <Text style={styles.subtitle}>
          Kirim notifikasi sekarang atau jadwalkan pengingat.
        </Text>
      </View>

      <View style={styles.statusCard}>
        <View style={styles.statusDot} />
        <Text style={styles.statusText}>{statusMessage}</Text>
      </View>

      <Text style={styles.sectionTitle}>Coba Notifikasi</Text>
      <View style={styles.card}>
        <Text style={styles.cardDescription}>
          Kirim sekarang untuk melihat notifikasi langsung, atau jadwalkan agar
          muncul setelah 5 detik.
        </Text>
        <TouchableOpacity
          accessibilityRole="button"
          style={styles.primaryButton}
          onPress={handleSendImmediate}
        >
          <Text style={styles.buttonText}>Kirim Notifikasi Sekarang</Text>
          <Text style={styles.buttonArrow}>›</Text>
        </TouchableOpacity>
        <TouchableOpacity
          accessibilityRole="button"
          style={styles.secondaryButton}
          onPress={handleScheduleFiveSeconds}
        >
          <Text style={styles.buttonText}>Jadwalkan Notifikasi 5 Detik</Text>
          <Text style={styles.buttonArrow}>›</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>Pengingat Harian</Text>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Alarm pukul 12:00</Text>
        <Text style={styles.cardDescription}>
          Atur pengingat harian yang sudah tersedia.
        </Text>
        <TouchableOpacity
          accessibilityRole="button"
          style={styles.secondaryButton}
          onPress={handleScheduleDaily}
        >
          <Text style={styles.buttonText}>Jadwalkan Alarm Harian</Text>
          <Text style={styles.buttonArrow}>›</Text>
        </TouchableOpacity>
        <TouchableOpacity
          accessibilityRole="button"
          style={styles.cancelButton}
          onPress={handleCancelSpecific}
        >
          <Text style={styles.cancelButtonText}>Batalkan jadwal terakhir</Text>
        </TouchableOpacity>
        <TouchableOpacity
          accessibilityRole="button"
          style={styles.clearButton}
          onPress={handleClearAll}
        >
          <Text style={styles.buttonText}>Hapus Semua Notifikasi</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        accessibilityRole="button"
        style={styles.pushButton}
        onPress={() => router.push("/push")}
      >
        <Text style={styles.buttonText}>Buka Layar Push Token</Text>
        <Text style={styles.buttonArrow}>›</Text>
      </TouchableOpacity>

      <View style={styles.detailsCard}>
        <Text style={styles.infoLabel}>ID jadwal terakhir</Text>
        <Text selectable style={styles.infoText}>
          {scheduledId ?? "Belum ada jadwal aktif"}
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
    fontSize: 29,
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
  cardTitle: {
    color: "#f1f5f9",
    fontSize: 18,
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
  cancelButton: {
    minHeight: 38,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelButtonText: {
    color: "#fca5a5",
    fontSize: 13,
    fontWeight: "600",
  },
  clearButton: {
    minHeight: 46,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 13,
    backgroundColor: "#b91c1c",
  },
  pushButton: {
    minHeight: 50,
    paddingHorizontal: 16,
    borderRadius: 13,
    backgroundColor: "#4f46e5",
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
  detailsCard: {
    padding: 16,
    gap: 8,
    borderRadius: 16,
    backgroundColor: "#101a29",
    borderWidth: 1,
    borderColor: "#24344a",
  },
  infoLabel: {
    color: "#9aa9bd",
    fontSize: 12,
    fontWeight: "600",
  },
  infoText: {
    color: "#dbeafe",
    fontSize: 12,
    lineHeight: 18,
  },
});
