import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Modal, TextInput, Alert, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { api } from '@/utils/api';
import { Route } from '@/types';
import { Colors, Spacing, BorderRadius, FontSizes } from '@/constants/theme';
import { Card, Button, Badge, LeafletMap } from '@/components/ui';

export default function ManageRoutes() {
  const router = useRouter();
  const [routes, setRoutes] = useState<Route[]>([]);
  const [isModalVisible, setModalVisible] = useState(false);
  const [newRoute, setNewRoute] = useState({ name: '', baseFare: '25', color: '#3f51b5' });
  const [stops, setStops] = useState([{ name: 'Start Point', lat: '27.7061', lng: '85.3148' }, { name: 'End Point', lat: '27.6938', lng: '85.2817' }]);

  const handleAddStop = () => {
    setStops([...stops, { name: `Stop ${stops.length + 1}`, lat: '27.70', lng: '85.31' }]);
  };

  const handleUpdateStop = (index: number, field: string, value: string) => {
    const updated = [...stops];
    (updated[index] as any)[field] = value;
    setStops(updated);
  };

  const handleRemoveStop = (index: number) => {
    setStops(stops.filter((_, i) => i !== index));
  };

  useEffect(() => {
    fetchRoutes();
  }, []);

  const fetchRoutes = async () => {
    const res = await api.getRoutes();
    if (res.data) setRoutes(res.data);
  };

  const handleAddRoute = async () => {
    if (!newRoute.name || stops.length < 2) {
      Alert.alert('Error', 'Please enter a route name and ensure at least 2 stops are configured.');
      return;
    }

    const route: Route = {
      id: `R${routes.length + 100}`,
      name: newRoute.name,
      stops: stops.map((s, i) => ({
        id: `S${i + 1}`,
        name: s.name,
        lat: parseFloat(s.lat) || 27.7061,
        lng: parseFloat(s.lng) || 85.3148,
        order: i + 1
      })),
      baseFare: parseInt(newRoute.baseFare),
      farePerKm: 5, // Default fare per km
      color: newRoute.color
    };

    const res = await api.addRoute(route);
    if (res.data) {
      await fetchRoutes();
      setModalVisible(false);
      setNewRoute({ name: '', baseFare: '25', color: '#3f51b5' });
      Alert.alert('Success', 'Route added and is now active for all users!');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={Colors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Route Management</Text>
        <TouchableOpacity onPress={() => setModalVisible(true)}>
          <Ionicons name="add-circle" size={28} color={Colors.white} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={routes}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <Card style={styles.routeCard}>
            <View style={styles.routeHeader}>
              <View style={[styles.colorIndicator, { backgroundColor: item.color }]} />
              <View style={styles.routeTitleGroup}>
                <Text style={styles.routeName}>{item.name}</Text>
                <Text style={styles.routeId}>ID: {item.id}</Text>
              </View>
              <View style={styles.row}>
                <TouchableOpacity style={styles.actionIcon}>
                  <Ionicons name="trash-outline" size={20} color={Colors.destructive} />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.routeStats}>
              <View style={styles.stat}>
                <Text style={styles.statValue}>{item.stops.length}</Text>
                <Text style={styles.statLabel}>Stops</Text>
              </View>
              <View style={styles.stat}>
                <Text style={styles.statValue}>Rs. {item.baseFare}</Text>
                <Text style={styles.statLabel}>Fare</Text>
              </View>
              <View style={styles.stat}>
                <Badge variant="success">Active</Badge>
              </View>
            </View>
          </Card>
        )}
      />

      <Modal visible={isModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add New Route</Text>
            <TextInput
              style={styles.input}
              placeholder="Route Name"
              value={newRoute.name}
              onChangeText={(text) => setNewRoute({ ...newRoute, name: text })}
            />
            <TextInput
              style={styles.input}
              placeholder="Base Fare"
              keyboardType="numeric"
              value={newRoute.baseFare}
              onChangeText={(text) => setNewRoute({ ...newRoute, baseFare: text })}
            />

            <View style={styles.stopsSection}>
              <View style={styles.stopsHeader}>
                <Text style={styles.stopsTitle}>Route Stops (Tap Map!)</Text>
                <TouchableOpacity onPress={handleAddStop}>
                  <Text style={styles.addStopText}>+ Manual</Text>
                </TouchableOpacity>
              </View>

              <View style={{ height: 180, borderRadius: 10, overflow: 'hidden', marginBottom: 10 }}>
                <LeafletMap
                  buses={[]}
                  routes={[{
                    id: 'draft',
                    name: newRoute.name || 'Draft Route',
                    baseFare: 0,
                    farePerKm: 0,
                    color: newRoute.color || '#3f51b5',
                    stops: stops.filter(s => parseFloat(s.lat) && parseFloat(s.lng)).map((s, i) => ({
                      id: `S${i}`,
                      name: s.name,
                      lat: parseFloat(s.lat),
                      lng: parseFloat(s.lng),
                      order: i
                    }))
                  }]}
                  activeRoute={{
                    id: 'draft',
                    name: newRoute.name || 'Draft Route',
                    baseFare: 0,
                    farePerKm: 0,
                    color: newRoute.color || '#3f51b5',
                    stops: stops.filter(s => parseFloat(s.lat) && parseFloat(s.lng)).map((s, i) => ({
                      id: `S${i}`,
                      name: s.name,
                      lat: parseFloat(s.lat),
                      lng: parseFloat(s.lng),
                      order: i
                    }))
                  }}
                  onMapPress={(coords) => {
                    setStops([...stops, {
                      name: `Stop ${stops.length + 1}`,
                      lat: coords.lat.toFixed(4),
                      lng: coords.lng.toFixed(4)
                    }]);
                  }}
                />
              </View>

              <ScrollView style={styles.stopsScroll}>
                {stops.map((stop, index) => (
                  <View key={index} style={styles.stopInputRow}>
                    <View style={{ flex: 1 }}>
                      <TextInput
                        style={[styles.input, { marginBottom: 8 }]}
                        placeholder="Stop Name"
                        value={stop.name}
                        onChangeText={(t) => handleUpdateStop(index, 'name', t)}
                      />
                      <View style={{ flexDirection: 'row', gap: 8 }}>
                        <TextInput style={[styles.input, { flex: 1 }]} placeholder="Lat" value={stop.lat} onChangeText={(t) => handleUpdateStop(index, 'lat', t)} keyboardType="numeric" />
                        <TextInput style={[styles.input, { flex: 1 }]} placeholder="Lng" value={stop.lng} onChangeText={(t) => handleUpdateStop(index, 'lng', t)} keyboardType="numeric" />
                      </View>
                    </View>
                    {stops.length > 2 && (
                      <TouchableOpacity onPress={() => handleRemoveStop(index)} style={{ padding: 10 }}>
                        <Ionicons name="trash" size={20} color={Colors.destructive} />
                      </TouchableOpacity>
                    )}
                  </View>
                ))}
              </ScrollView>
            </View>
            <View style={styles.modalButtons}>
              <Button title="Cancel" variant="outline" onPress={() => setModalVisible(false)} style={styles.flex1} />
              <Button title="Create" onPress={handleAddRoute} style={styles.flex1} />
            </View>
          </View>
        </View>
      </Modal>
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
    paddingBottom: 20,
    paddingHorizontal: Spacing.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.white,
  },
  listContent: {
    padding: Spacing.lg,
    paddingBottom: 40,
  },
  routeCard: {
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    borderRadius: 20,
  },
  routeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  colorIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 10,
  },
  routeTitleGroup: {
    flex: 1,
  },
  routeName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.textPrimary,
  },
  routeId: {
    fontSize: 11,
    color: Colors.textMuted,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  actionIcon: {
    padding: 4,
  },
  routeStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderTopWidth: 1,
    borderColor: '#f5f5f5',
  },
  stat: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: Colors.textPrimary,
  },
  statLabel: {
    fontSize: 11,
    color: Colors.textMuted,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  modalContent: {
    backgroundColor: Colors.white,
    borderRadius: 25,
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: Spacing.md,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#eee',
    borderRadius: 15,
    padding: Spacing.md,
    fontSize: 16,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginTop: Spacing.md,
  },
  flex1: {
    flex: 1,
  },
  stopsSection: {
    marginTop: Spacing.sm,
    maxHeight: 250,
  },
  stopsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  stopsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.textPrimary,
  },
  addStopText: {
    color: Colors.primary,
    fontWeight: 'bold',
  },
  stopsScroll: {
    backgroundColor: '#fafafa',
    borderRadius: 10,
    padding: Spacing.sm,
  },
  stopInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    paddingBottom: Spacing.md,
  }
});
