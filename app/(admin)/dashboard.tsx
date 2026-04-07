import { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { collection, onSnapshot, query, orderBy, getDocs, doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '@/firebase/config';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/utils/api';
import { Route, Bus } from '@/types';
import { Colors, Spacing, BorderRadius, FontSizes } from '@/constants/theme';
import { Card, Badge, Button } from '@/components/ui';

export default function AdminDashboard() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [alerts, setAlerts] = useState<any[]>([]);
  const [activeBusCount, setActiveBusCount] = useState(0);
  const [routeCount, setRouteCount] = useState(0);
  const [cachedRoutes, setCachedRoutes] = useState<Route[]>([]);

  useEffect(() => {
    // ── Real-time alert listener ──────────────────────────────────────────
    const alertsQuery = query(collection(db, 'alerts'), orderBy('timestamp', 'desc'));
    const unsubAlerts = onSnapshot(alertsQuery, (snap) => {
      setAlerts(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    // ── Live stats listeners ──────────────────────────────────────────────
    const unsubBuses = onSnapshot(collection(db, 'buses'), (snap) => {
      setActiveBusCount(snap.docs.filter(d => d.data().active).length);
    });
    const unsubRoutes = onSnapshot(collection(db, 'routes'), (snap) => {
      const routes = snap.docs.map(d => ({ id: d.id, ...d.data() } as Route));
      setRouteCount(routes.length);
      setCachedRoutes(routes);
    });

    return () => {
      unsubAlerts();
      unsubBuses();
      unsubRoutes();
    };
  }, []);

  const stats = [
    { label: 'Active Buses', value: String(activeBusCount), icon: 'bus', color: Colors.primary },
    { label: 'Total Routes', value: String(routeCount), icon: 'map', color: Colors.secondary },
    { label: 'Daily Riders', value: '1.2k', icon: 'people', color: '#4caf50' },
    { label: 'Revenue', value: 'Rs. 45k', icon: 'wallet', color: '#ff9800' },
  ];

  const handleLogout = async () => {
    await logout();
    router.replace('/auth' as any);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.headerLabel}>Admin Console</Text>
            <Text style={styles.userName}>{user?.organization || 'Yatra Admin'}</Text>
          </View>
          <TouchableOpacity onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={28} color={Colors.white} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Simulation Status */}
        <Card style={[styles.statCard, { width: '100%', flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.lg, paddingVertical: 12 }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: '#4caf50' }} />
            <Text style={{ fontWeight: '600' }}>Simulation Engine Active</Text>
          </View>
          <Text style={{ color: Colors.textMuted, fontSize: 12 }}>Updating Live Map...</Text>
        </Card>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          {stats.map((stat, index) => (
            <Card key={index} style={styles.statCard}>
              <View style={[styles.iconBg, { backgroundColor: stat.color + '20' }]}>
                <Ionicons name={stat.icon as any} size={24} color={stat.color} />
              </View>
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </Card>
          ))}
        </View>

        {/* Quick Actions */}
        <Text style={styles.sectionTitle}>Management</Text>
        <View style={styles.actionGrid}>
          <TouchableOpacity style={styles.actionCard} onPress={() => router.push('/(admin)/routes' as any)}>
            <Ionicons name="git-network-outline" size={32} color={Colors.primary} />
            <Text style={styles.actionLabel}>Manage Routes</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionCard} onPress={() => router.push('/(admin)/manage-buses' as any)}>
            <Ionicons name="bus-outline" size={32} color={Colors.primary} />
            <Text style={styles.actionLabel}>Manage Buses</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionCard} onPress={() => router.push('/(admin)/conductors' as any)}>
            <Ionicons name="people-outline" size={32} color={Colors.primary} />
            <Text style={styles.actionLabel}>Conductors</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionCard} onPress={() => router.push('/(admin)/reports' as any)}>
            <Ionicons name="analytics-outline" size={32} color={Colors.primary} />
            <Text style={styles.actionLabel}>Reports</Text>
          </TouchableOpacity>
        </View>

        {/* Recent Alerts */}
        <Text style={styles.sectionTitle}>System Alerts</Text>
        {alerts.length > 0 ? alerts.map(alert => (
          <Card key={alert.id} style={styles.alertCard}>
            <View style={styles.alertHeader}>
              <Badge variant={alert.severity === 'critical' ? 'destructive' : 'warning'}>
                {alert.severity ? alert.severity.toUpperCase() : 'WARNING'}
              </Badge>
              <Text style={styles.alertTime}>
                {new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </Text>
            </View>
            <Text style={styles.alertText}>Bus {alert.busId} reported: {alert.description}</Text>
          </Card>
        )) : (
          <Card style={styles.alertCard}>
            <Text style={[styles.alertText, { textAlign: 'center', opacity: 0.5 }]}>No active alerts.</Text>
          </Card>
        )}
      </ScrollView>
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
  },
  headerLabel: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
  },
  userName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.white,
  },
  content: {
    padding: Spacing.lg,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  statCard: {
    width: '47%',
    padding: Spacing.md,
    alignItems: 'center',
    borderRadius: 20,
  },
  iconBg: {
    padding: 12,
    borderRadius: 15,
    marginBottom: 8,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.textPrimary,
  },
  statLabel: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: Spacing.md,
    marginTop: Spacing.sm,
  },
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  actionCard: {
    width: '47%',
    backgroundColor: Colors.white,
    padding: Spacing.lg,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  actionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  alertCard: {
    padding: Spacing.md,
    borderRadius: 15,
    marginBottom: Spacing.sm,
  },
  alertHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  alertTime: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  alertText: {
    fontSize: 14,
    color: Colors.textPrimary,
    lineHeight: 20,
  },
});
