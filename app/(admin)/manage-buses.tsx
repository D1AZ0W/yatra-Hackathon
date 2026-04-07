import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Modal, TextInput, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { db } from '@/firebase/config';
import { api } from '@/utils/api';
import { Bus, Route } from '@/types';
import { Colors, Spacing, BorderRadius, FontSizes } from '@/constants/theme';
import { Card, Button, Badge } from '@/components/ui';

export default function ManageBuses() {
    const router = useRouter();
    const [buses, setBuses] = useState<Bus[]>([]);
    const [routes, setRoutes] = useState<Route[]>([]);
    const [isModalVisible, setModalVisible] = useState(false);
    const [newBus, setNewBus] = useState({ id: '', routeId: 'R1' });

    useEffect(() => {
        const unsubBuses = onSnapshot(query(collection(db, 'buses')), (snap) => {
            const data = snap.docs.map(d => ({ id: d.id, ...d.data() } as Bus));
            setBuses(data);
        });

        const unsubRoutes = onSnapshot(collection(db, 'routes'), (snap) => {
            const data = snap.docs.map(d => ({ id: d.id, ...d.data() } as Route));
            setRoutes(data);
        });

        return () => {
            unsubBuses();
            unsubRoutes();
        };
    }, []);

    const handleAddBus = async () => {
        if (!newBus.id) {
            Alert.alert('Error', 'Please enter a bus number');
            return;
        }

        const targetRoute = routes.find(r => r.id === newBus.routeId);
        const startLat = targetRoute?.stops?.[0]?.lat ?? 27.7061;
        const startLng = targetRoute?.stops?.[0]?.lng ?? 85.3148;

        const bus: Bus = {
            id: newBus.id,
            label: newBus.id,
            routeId: newBus.routeId,
            lat: startLat,
            lng: startLng,
            heading: 0,
            speed: 0,
            lastUpdate: new Date().toISOString(),
            occupancy: 0,
            maxCapacity: 40,
            active: true
        };

        const res = await api.addBus(bus);
        if (res.data) {
            setModalVisible(false);
            setNewBus({ id: '', routeId: 'R1' });
            Alert.alert('Success', 'Bus registered and is now live on the map!');
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={24} color={Colors.white} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Fleet Management</Text>
                <TouchableOpacity onPress={() => setModalVisible(true)}>
                    <Ionicons name="add-circle" size={28} color={Colors.white} />
                </TouchableOpacity>
            </View>

            <FlatList
                data={buses}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.listContent}
                renderItem={({ item }) => (
                    <Card style={styles.busCard}>
                        <View style={styles.busHeader}>
                            <View style={styles.busIconContainer}>
                                <Ionicons name="bus" size={24} color={Colors.primary} />
                            </View>
                            <View style={styles.busInfo}>
                                <Text style={styles.busId}>{item.label || item.id}</Text>
                                <Text style={styles.routeId}>Route: {item.routeId}</Text>
                            </View>
                            <Badge variant={item.active ? 'success' : 'destructive'}>
                                {item.active ? 'Active' : 'Offline'}
                            </Badge>
                        </View>

                        <View style={styles.busStats}>
                            <View style={styles.stat}>
                                <Ionicons name="people-outline" size={16} color={Colors.textMuted} />
                                <Text style={styles.statValue}>{item.occupancy}% full</Text>
                            </View>
                            <View style={styles.stat}>
                                <Ionicons name="location-outline" size={16} color={Colors.textMuted} />
                                <Text style={styles.statValue}>Live</Text>
                            </View>
                        </View>
                    </Card>
                )}
            />

            <Modal visible={isModalVisible} animationType="slide" transparent>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Add New Bus</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Bus Number (e.g., BA 2 PA 1234)"
                            value={newBus.id}
                            onChangeText={(text) => setNewBus({ ...newBus, id: text })}
                        />
                        <TextInput
                            style={styles.input}
                            placeholder="Route ID (e.g. R1)"
                            value={newBus.routeId}
                            onChangeText={(text) => setNewBus({ ...newBus, routeId: text })}
                        />
                        <View style={styles.modalButtons}>
                            <Button title="Cancel" variant="outline" onPress={() => setModalVisible(false)} style={styles.flex1} />
                            <Button title="Register" onPress={handleAddBus} style={styles.flex1} />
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
    },
    busCard: {
        padding: Spacing.lg,
        marginBottom: Spacing.md,
        borderRadius: 20,
    },
    busHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: Spacing.md,
    },
    busIconContainer: {
        width: 45,
        height: 45,
        borderRadius: 12,
        backgroundColor: '#f0f4ff',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: Spacing.md,
    },
    busInfo: {
        flex: 1,
    },
    busId: {
        fontSize: 16,
        fontWeight: 'bold',
        color: Colors.textPrimary,
    },
    routeId: {
        fontSize: 12,
        color: Colors.textMuted,
    },
    busStats: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: Spacing.md,
        borderTopWidth: 1,
        borderColor: '#f5f5f5',
    },
    stat: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    statValue: {
        fontSize: 13,
        color: Colors.textSecondary,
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
    }
});
