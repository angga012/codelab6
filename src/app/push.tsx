import * as Clipboard from "expo-clipboard";
import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { AndroidImportance } from "expo-notifications";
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

async function configureAndroidNotificationChannel(): Promise<void> {
  if (Platform.OS !== "android") return;

  await Notifications.setNotificationChannelAsync("default", {
    name: "default",
    importance: AndroidImportance.MAX,
    vibrationPattern: [0, 250, 250, 250],
    lightColor: "#FF231F7C",
  });
}

async function registerForPushNotificationsAsync(): Promise<string | null> {
  if (Platform.OS === "web") {
    Alert.alert(
      "Platform Tidak Didukung",
      "Push notification hanya bisa diuji di perangkat fisik.",
    );
    return null;
  }

  if (!Device.isDevice) {
    Alert.alert(
      "Gunakan Perangkat Fisik",
      "Push token membutuhkan HP fisik (bukan emulator).",
    );
    return null;
  }

  if (Platform.OS === "android") {
    try {
      await configureAndroidNotificationChannel();
    } catch (error) {
      console.warn("Gagal membuat Android notification channel:", error);
    }
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== "granted") {
    Alert.alert(
      "Izin Ditolak",
      "Aktifkan izin notifikasi untuk mengambil push token.",
    );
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

async function prepareLocalNotifications(): Promise<boolean> {
  if (Platform.OS === "web") {
    Alert.alert(
      "Platform Tidak Didukung",
      "Notifikasi hanya tersedia di aplikasi perangkat.",
    );
    return false;
  }

  await configureAndroidNotificationChannel();
  const { status } = await Notifications.getPermissionsAsync();
  const finalStatus =
    status === "granted"
      ? status
      : (await Notifications.requestPermissionsAsync()).status;

  if (finalStatus !== "granted") {
    Alert.alert(
      "Izin Ditolak",
      "Aktifkan izin notifikasi untuk mencoba fitur ini.",
    );
    return false;
  }

  return true;
}

export default function PushScreen() {
  const [expoPushToken, setExpoPushToken] = useState("");
  const [loading, setLoading] = useState(false);
  const [scheduledNotificationId, setScheduledNotificationId] = useState<
    string | null
  >(null);
  const [statusMessage, setStatusMessage] = useState("Token belum diambil.");

  const handleGetToken = async () => {
    try {
      setLoading(true);
      const token = await registerForPushNotificationsAsync();
      if (token) {
        setExpoPushToken(token);
        setStatusMessage("Push token berhasil diperoleh.");
      }
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat mengambil token.";
      Alert.alert("Error Push Token", message);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyToken = async () => {
    if (!expoPushToken) {
      Alert.alert("Token Kosong", "Ambil push token terlebih dahulu.");
      return;
    }

    try {
      await Clipboard.setStringAsync(expoPushToken);
      Alert.alert("Tersalin", "Expo Push Token berhasil disalin ke clipboard.");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Token tidak dapat disalin.";
      Alert.alert("Gagal Menyalin", message);
    }
  };

  const handleSendImmediateNotification = async () => {
    try {
      if (!(await prepareLocalNotifications())) return;

      await Notifications.scheduleNotificationAsync({
        content: {
          title: "Notifikasi Instan",
          body: "Notifikasi ini dikirim saat tombol ditekan.",
          data: { screen: "/push" },
        },
        trigger: null,
      });
      setStatusMessage("Notifikasi instan berhasil dikirim.");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Notifikasi tidak dapat dikirim.";
      Alert.alert("Gagal Mengirim Notifikasi", message);
    }
  };

  const handleScheduleNotification = async () => {
    try {
      if (!(await prepareLocalNotifications())) return;

      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: "Pengingat 10 Detik",
          body: "Notifikasi yang Anda jadwalkan 10 detik lalu.",
          data: { screen: "/push" },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: 10,
          repeats: false,
        },
      });
      setScheduledNotificationId(notificationId);
      setStatusMessage("Pengingat berhasil dijadwalkan untuk 10 detik lagi.");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Notifikasi tidak dapat dijadwalkan.";
      Alert.alert("Gagal Menjadwalkan", message);
    }
  };

  const handleCancelScheduledNotification = async () => {
    if (!scheduledNotificationId) {
      Alert.alert("Belum Ada Jadwal", "Jadwalkan notifikasi terlebih dahulu.");
      return;
    }

    try {
      await Notifications.cancelScheduledNotificationAsync(
        scheduledNotificationId,
      );
      setScheduledNotificationId(null);
      setStatusMessage("Jadwal notifikasi berhasil dibatalkan.");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Jadwal tidak dapat dibatalkan.";
      Alert.alert("Gagal Membatalkan", message);
    }
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={styles.eyebrow}>MODUL 6 · NOTIFIKASI</Text>
        <Text style={styles.title}>Push Token</Text>
        <Text style={styles.subtitle}>
          Ambil token perangkat dan uji notifikasi lokal dari satu tempat.
        </Text>
      </View>

      <View style={styles.statusCard}>
        <View style={styles.statusDot} />
        <Text style={styles.statusText}>{statusMessage}</Text>
      </View>

      <View style={styles.card}>
        <View style={styles.cardHeading}>
          <View>
            <Text style={styles.cardEyebrow}>EXPO PUSH SERVICE</Text>
            <Text style={styles.cardTitle}>Token perangkat</Text>
          </View>
          <Text style={styles.cardBadge}>
            {expoPushToken ? "AKTIF" : "KOSONG"}
          </Text>
        </View>

        <View style={styles.tokenBox}>
          <Text selectable style={styles.tokenText}>
            {expoPushToken || "Token akan muncul di sini setelah diambil."}
          </Text>
        </View>

        <TouchableOpacity
          accessibilityRole="button"
          style={[styles.primaryButton, loading && styles.disabledButton]}
          onPress={handleGetToken}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? "Mengambil Token..." : "Ambil Push Token"}
          </Text>
          <Text style={styles.buttonArrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity
          accessibilityRole="button"
          style={styles.outlineButton}
          onPress={handleCopyToken}
        >
          <Text style={styles.outlineButtonText}>Salin Token</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>Uji Notifikasi Lokal</Text>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Kirim sekarang</Text>
        <Text style={styles.cardDescription}>
          Tampilkan notifikasi langsung setelah tombol ditekan.
        </Text>
        <TouchableOpacity
          accessibilityRole="button"
          style={styles.secondaryButton}
          onPress={handleSendImmediateNotification}
        >
          <Text style={styles.buttonText}>Kirim Notifikasi Instan</Text>
          <Text style={styles.buttonArrow}>›</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <View style={styles.cardHeading}>
          <View>
            <Text style={styles.cardTitle}>Jadwalkan pengingat</Text>
            <Text style={styles.cardDescription}>
              Notifikasi muncul 10 detik lagi.
            </Text>
          </View>
          <Text style={styles.cardBadge}>10 DETIK</Text>
        </View>
        <TouchableOpacity
          accessibilityRole="button"
          style={styles.secondaryButton}
          onPress={handleScheduleNotification}
        >
          <Text style={styles.buttonText}>Jadwalkan Notifikasi</Text>
          <Text style={styles.buttonArrow}>›</Text>
        </TouchableOpacity>
        <TouchableOpacity
          accessibilityRole="button"
          style={styles.cancelButton}
          onPress={handleCancelScheduledNotification}
        >
          <Text style={styles.cancelButtonText}>Batalkan jadwal terakhir</Text>
        </TouchableOpacity>
        {scheduledNotificationId ? (
          <Text selectable style={styles.scheduleId}>
            ID jadwal: {scheduledNotificationId}
          </Text>
        ) : null}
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
  tokenBox: {
    minHeight: 74,
    justifyContent: "center",
    padding: 13,
    borderRadius: 12,
    backgroundColor: "#0b1220",
    borderWidth: 1,
    borderColor: "#263850",
  },
  tokenText: {
    color: "#cbd5e1",
    fontSize: 12,
    lineHeight: 18,
    fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace",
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
  disabledButton: {
    opacity: 0.6,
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
  outlineButton: {
    minHeight: 46,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 13,
    borderWidth: 1,
    borderColor: "#3b526e",
  },
  outlineButtonText: {
    color: "#bfdbfe",
    fontSize: 14,
    fontWeight: "700",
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
  scheduleId: {
    color: "#9aa9bd",
    fontSize: 11,
    lineHeight: 16,
  },
});
