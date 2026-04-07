import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, FontSizes } from '@/constants/theme';

export default function AuthScreen() {
  const router = useRouter();

  const roles = [
    {
      id: 'passenger',
      title: 'Passenger',
      description: 'Track buses, scan QR to ride, and pay digitally',
      icon: 'person' as const,
      color: Colors.passenger.primary,
      bgColor: '#e8eaf6',
    },
    {
      id: 'driver',
      title: 'Driver / Conductor',
      description: 'Manage trips, track passengers, and handle payments',
      icon: 'car' as const,
      color: Colors.primary,
      bgColor: '#dcfce7',
    },
    {
      id: 'admin',
      title: 'Admin (Yatayat)',
      description: 'Manage fleet, drivers, routes, and transactions',
      icon: 'shield-checkmark' as const,
      color: Colors.admin.primary,
      bgColor: '#fef3c7',
    },
  ];

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.logoContainer}>
          <View style={styles.logoBg}>
            <Ionicons name="bus" size={40} color={Colors.primary} />
          </View>
        </View>
        <Text style={styles.title}>Yatra</Text>
        <Text style={styles.subtitle}>Smart Public Transport</Text>
      </View>

      {/* Role Selection */}
      <View style={styles.rolesContainer}>
        <Text style={styles.selectText}>Select your role to continue</Text>

        {roles.map((role) => (
          <TouchableOpacity
            key={role.id}
            style={styles.roleCard}
            onPress={() => router.push(`/auth/login?role=${role.id}`)}
            activeOpacity={0.7}
          >
            <View style={[styles.roleIconContainer, { backgroundColor: role.bgColor }]}>
              <Ionicons name={role.icon} size={28} color={role.color} />
            </View>
            <View style={styles.roleContent}>
              <Text style={styles.roleTitle}>{role.title}</Text>
              <Text style={styles.roleDescription}>{role.description}</Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color={Colors.textMuted} />
          </TouchableOpacity>
        ))}
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          By continuing, you agree to our{' '}
          <Text style={styles.linkText}>Terms of Service</Text> and{' '}
          <Text style={styles.linkText}>Privacy Policy</Text>
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    backgroundColor: Colors.primary,
    paddingTop: 60,
    paddingBottom: 40,
    alignItems: 'center',
    borderBottomLeftRadius: BorderRadius.xl,
    borderBottomRightRadius: BorderRadius.xl,
  },
  logoContainer: {
    marginBottom: Spacing.md,
  },
  logoBg: {
    width: 80,
    height: 80,
    backgroundColor: Colors.secondary,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: Colors.white,
  },
  subtitle: {
    fontSize: FontSizes.md,
    color: 'rgba(255,255,255,0.8)',
    marginTop: Spacing.xs,
  },
  rolesContainer: {
    flex: 1,
    padding: Spacing.lg,
  },
  selectText: {
    fontSize: FontSizes.lg,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: Spacing.lg,
  },
  roleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  roleIconContainer: {
    width: 56,
    height: 56,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  roleContent: {
    flex: 1,
  },
  roleTitle: {
    fontSize: FontSizes.lg,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  roleDescription: {
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  footer: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  footerText: {
    fontSize: FontSizes.xs,
    color: Colors.textMuted,
    textAlign: 'center',
    lineHeight: 18,
  },
  linkText: {
    color: Colors.primary,
    fontWeight: '500',
  },
});
