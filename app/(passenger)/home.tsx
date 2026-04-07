import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { useMap } from '@/context/MapContext';
import { Colors, Spacing, BorderRadius, FontSizes } from '@/constants/theme';
import { LeafletMap, Card } from '@/components/ui';

export default function PassengerHomeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { buses, routes, activeRoute, userLocation } = useMap();
  const activeBusesCount = buses.length;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.greeting}>Good Morning,</Text>
            <Text style={styles.userName}>{user?.name || 'Passenger'}</Text>
          </View>
          <TouchableOpacity style={styles.profileButton} onPress={() => router.push('/(passenger)/profile' as any)}>
            <Ionicons name="person-circle" size={40} color={Colors.white} />
          </TouchableOpacity>
        </View>

        {/* Quick Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{activeBusesCount}</Text>
            <Text style={styles.statLabel}>Buses Active</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{routes.length}</Text>
            <Text style={styles.statLabel}>Total Routes</Text>
          </View>
        </View>
      </View>

      <ScrollView style={styles.mainContent}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Live Tracking</Text>
        </View>
        <View style={styles.miniMapContainer}>
          <LeafletMap buses={buses} routes={routes} activeRoute={activeRoute} userLocation={userLocation} />
          <TouchableOpacity style={styles.mapOverlay} onPress={() => router.push('/(passenger)/map' as any)} />
        </View>

        <View style={[styles.sectionHeader, { marginTop: 20 }]}>
          <Text style={styles.sectionTitle}>Available Routes</Text>
        </View>

        <View style={styles.routesList}>
          {routes.map(r => (
            <Card key={r.id} style={styles.routeCard}>
              <View style={styles.routeHeader}>
                <View style={[styles.colorIndicator, { backgroundColor: r.color }]} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.routeName}>{r.name}</Text>
                  <Text style={styles.routeStops}>{r.stops.length} Stops • Rs. {r.baseFare}</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={Colors.textMuted} />
              </View>
            </Card>
          ))}
        </View>
      </ScrollView>

      {/* Floating Scan Button */}
      <TouchableOpacity
        style={styles.scanFab}
        onPress={() => router.push('/(passenger)/scan' as any)}
      >
        <Ionicons name="qr-code" size={32} color={Colors.white} />
        <Text style={styles.scanFabText}>Scan to Board</Text>
      </TouchableOpacity>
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
    paddingBottom: 30,
    paddingHorizontal: Spacing.lg,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  greeting: {
    fontSize: FontSizes.md,
    color: 'rgba(255,255,255,0.7)',
  },
  userName: {
    fontSize: FontSizes.xxl,
    fontWeight: 'bold',
    color: Colors.white,
  },
  profileButton: {
    padding: 2,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 15,
    padding: Spacing.md,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: FontSizes.lg,
    fontWeight: 'bold',
    color: Colors.white,
  },
  statLabel: {
    fontSize: FontSizes.xs,
    color: 'rgba(255,255,255,0.7)',
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  mainContent: {
    flex: 1,
    marginTop: -20,
    backgroundColor: Colors.white,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    paddingTop: Spacing.xl,
    paddingHorizontal: Spacing.lg,
  },
  sectionHeader: {
    marginBottom: Spacing.sm,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.textPrimary,
  },
  miniMapContainer: {
    height: 180,
    borderRadius: 15,
    overflow: 'hidden',
    position: 'relative',
  },
  mapOverlay: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0)',
  },
  routesList: {
    paddingBottom: 100,
  },
  routeCard: {
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderRadius: 15,
  },
  routeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  colorIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 10,
  },
  routeName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.textPrimary,
  },
  routeStops: {
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 2,
  },
  scanFab: {
    position: 'absolute',
    bottom: 30,
    left: 30,
    right: 30,
    backgroundColor: Colors.secondary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    borderRadius: 30,
    gap: 12,
    shadowColor: Colors.secondary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
  },
  scanFabText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.white,
  },
});
