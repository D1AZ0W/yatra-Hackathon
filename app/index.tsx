import { useEffect, useState } from "react";
import { View, Text, StyleSheet, Animated } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/context/AuthContext";
import { Colors, Spacing } from "@/constants/theme";

export default function SplashScreen() {
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const [spinValue] = useState(new Animated.Value(0));
  const [pulseValue] = useState(new Animated.Value(1));

  useEffect(() => {
    // Start animations
    Animated.loop(
      Animated.timing(spinValue, {
        toValue: 1,
        duration: 2000,
        useNativeDriver: true,
      }),
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseValue, {
          toValue: 1.1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseValue, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, []);

  useEffect(() => {
    if (!isLoading) {
      const timer = setTimeout(() => {
        if (user) {
          // Navigate based on user role
          switch (user.role) {
            case "passenger":
              router.replace("/(passenger)/home" as any);
              break;
            case "conductor":
              router.replace("/(conductor)/dashboard" as any);
              break;
            case "admin":
              router.replace("/(admin)/dashboard" as any);
              break;
            default:
              router.replace("/auth" as any);
          }
        } else {
          router.replace("/auth");
        }
      }, 2000);

      return () => clearTimeout(timer);
    }
  }, [isLoading, user]);

  return (
    <View style={styles.container}>
      {/* Background decorative element */}
      <Animated.View
        style={[
          styles.decorativeCircle,
          { transform: [{ scale: pulseValue }] },
        ]}
      >
        <View style={styles.innerCircle}>
          <Ionicons name="bus" size={80} color={Colors.primary} />
        </View>
      </Animated.View>

      {/* Map pin decoration */}
      <View style={styles.mapPinContainer}>
        <View style={styles.mapPinBox}>
          <Ionicons name="location" size={32} color="#ef4444" />
        </View>
      </View>

      {/* Logo and title */}
      <View style={styles.titleContainer}>
        <Text style={styles.title}>Welcome to Yatra</Text>

        {/* Loading indicator */}
        <View style={styles.loadingContainer}>
          <Animated.View
            style={[
              styles.loadingSpinner,
              {
                transform: [
                  {
                    rotate: spinValue.interpolate({
                      inputRange: [0, 1],
                      outputRange: ["0deg", "360deg"],
                    }),
                  },
                ],
              },
            ]}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  decorativeCircle: {
    width: 280,
    height: 280,
    backgroundColor: Colors.secondary,
    borderRadius: 140,
    alignItems: "center",
    justifyContent: "center",
    transform: [{ rotate: "10deg" }],
  },
  innerCircle: {
    width: 180,
    height: 180,
    backgroundColor: "rgba(26, 35, 126, 0.2)",
    borderRadius: 90,
    alignItems: "center",
    justifyContent: "center",
  },
  mapPinContainer: {
    position: "absolute",
    bottom: 200,
  },
  mapPinBox: {
    width: 60,
    height: 60,
    backgroundColor: "#22c55e",
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    transform: [{ rotate: "3deg" }],
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  titleContainer: {
    position: "absolute",
    bottom: 100,
    alignItems: "center",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: Colors.white,
    fontStyle: "italic",
  },
  loadingContainer: {
    marginTop: Spacing.lg,
  },
  loadingSpinner: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.3)",
    borderTopColor: Colors.white,
  },
});
