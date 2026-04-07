import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useMap } from '@/context/MapContext';
import { Colors, Spacing, BorderRadius, FontSizes } from '@/constants/theme';
import { Button, Card, Badge } from '@/components/ui';

export default function ActiveRideScreen() {
  const router = useRouter();
  const { activeRide, activeRoute, requestDesembark, getStopName } = useMap();

  // Redirect back home if the ride is completed/ended
  useEffect(() => {
    if (!activeRide) {
      router.replace('/(passenger)/home' as any);
    }
  }, [activeRide]);

  if (!activeRide) {
    return (
      <View style={styles.centerContainer}>
        <Text>No active ride found.</Text>
        <Button title="Go Home" onPress={() => router.replace('/(passenger)/home' as any)} />
      </View>
    );
  }

  const handleDisembark = async () => {
    const success = await requestDesembark('S3'); // Demo stop
    if (success) {
      Alert.alert('Request Sent', 'Disembarkation request sent to conductor!');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Current Ride</Text>
        <Text style={styles.busLabel}>Bus: {activeRide.busId}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Card style={styles.statusCard}>
          <View style={styles.statusRow}>
            <View>
              <Text style={styles.label}>Boarded At</Text>
              <Text style={styles.value}>
                {activeRide.routeId && activeRide.entryStopId 
                  ? getStopName(activeRide.routeId, activeRide.entryStopId) 
                  : activeRide.entryStopId}
              </Text>
            </View>
            <View style={styles.divider} />
            <View>
              <Text style={styles.label}>Base Fare</Text>
              <Text style={styles.value}>Rs. {activeRide.fare}</Text>
            </View>
          </View>
          <View style={[styles.statusRow, { marginTop: 15, borderTopWidth: 1, borderTopColor: '#eee', paddingTop: 10 }]}>
            <View>
              <Text style={styles.label}>Ride Status</Text>
              <Badge variant={activeRide.status === 'on_ride' ? 'success' : 'warning'}>
                {activeRide.status === 'on_ride' ? 'In Progress' : activeRide.status}
              </Badge>
            </View>
            <View>
              <Text style={styles.label}>Payment</Text>
              <Badge variant={activeRide.isPaid ? 'success' : 'destructive'}>
                {activeRide.isPaid ? 'Verified' : 'Pending'}
              </Badge>
            </View>
          </View>
        </Card>

        <View style={styles.journeyContainer}>
          <Text style={styles.sectionTitle}>Journey Progress</Text>
          {activeRoute?.stops.map((stop, index) => (
            <View key={stop.id} style={styles.stopItem}>
              <View style={styles.timeline}>
                <View style={[styles.dot, stop.id === activeRide.entryStopId && styles.activeDot]} />
                {index < activeRoute.stops.length - 1 && <View style={styles.line} />}
              </View>
              <Text style={[styles.stopName, stop.id === activeRide.entryStopId && styles.activeStopName]}>
                {stop.name}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button
          title="Request Stop"
          onPress={handleDisembark}
          style={styles.actionButton}
        />
        <Button
          title="Digital Payment"
          onPress={() => {
            Alert.alert(
              'Digital Payment',
              'Choose your preferred digital wallet provider:',
              [
                { text: 'eSewa', onPress: () => Alert.alert('eSewa', 'Redirecting to eSewa payment gateway...') },
                { text: 'Khalti', onPress: () => Alert.alert('Khalti', 'Redirecting to Khalti payment gateway...') },
                { text: 'Cancel', style: 'cancel' }
              ]
            );
          }}
          variant="secondary"
          style={styles.actionButton}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  header: {
    backgroundColor: Colors.primary,
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: Spacing.lg,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.white,
  },
  busLabel: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 4,
  },
  content: {
    padding: Spacing.lg,
  },
  statusCard: {
    padding: Spacing.lg,
    borderRadius: 20,
    marginBottom: Spacing.xl,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  divider: {
    width: 1,
    height: 40,
    backgroundColor: '#eee',
  },
  label: {
    fontSize: 12,
    color: Colors.textMuted,
    marginBottom: 4,
  },
  value: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.textPrimary,
  },
  journeyContainer: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: Spacing.lg,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: Spacing.lg,
  },
  stopItem: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 50,
  },
  timeline: {
    width: 30,
    alignItems: 'center',
    height: '100%',
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#ddd',
    zIndex: 1,
  },
  activeDot: {
    backgroundColor: Colors.primary,
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  line: {
    width: 2,
    flex: 1,
    backgroundColor: '#eee',
  },
  stopName: {
    fontSize: 14,
    color: Colors.textMuted,
    marginLeft: Spacing.md,
  },
  activeStopName: {
    color: Colors.textPrimary,
    fontWeight: 'bold',
  },
  footer: {
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  actionButton: {
    borderRadius: 15,
  }
});
