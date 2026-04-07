import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, FlatList, Alert, Modal, ActivityIndicator, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { collection, query, where, onSnapshot, doc, DocumentSnapshot } from 'firebase/firestore';
import { db } from '@/firebase/config';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/utils/api';
import { Ride, ManualPassenger, Bus, Route } from '@/types';
import { Colors, Spacing, BorderRadius, FontSizes } from '@/constants/theme';
import { Button, Card, Badge } from '@/components/ui';

export default function ConductorDashboard() {
    const router = useRouter();
    const { user, logout } = useAuth();
    const [activePassengers, setActivePassengers] = useState<Ride[]>([]);
    const [bus, setBus] = useState<Bus | null>(null);
    const [route, setRoute] = useState<Route | null>(null);

    // Alert State
    const [isAlertModalVisible, setIsAlertModalVisible] = useState(false);
    const [alertDescription, setAlertDescription] = useState('');

    const handleLogout = async () => {
        await logout();
        router.replace('/auth' as any);
    };

    useEffect(() => {
        if (!user?.busId) return;

        // Real-time listener: passengers on this bus
        const ridesQuery = query(
            collection(db, 'rides'),
            where('busId', '==', user.busId),
            where('status', '==', 'on_ride')
        );
        const unsubRides = onSnapshot(ridesQuery, (snap) => {
            const data = snap.docs.map(d => ({ id: d.id, ...d.data() } as Ride));
            setActivePassengers(data);
        });

        // Real-time listener: this bus's data
        const unsubBus = onSnapshot(doc(db, 'buses', user.busId), (snap: DocumentSnapshot) => {
            if (snap.exists()) {
                const myBus = { id: snap.id, ...snap.data() } as Bus;
                setBus(myBus);
                api.getRouteDetails(myBus.routeId).then(res => {
                    if (res.data) setRoute(res.data);
                });
            }
        });

        return () => {
            unsubRides();
            unsubBus();
        };
    }, [user?.busId]);

    // Kept for manual refresh compatibility
    const fetchPassengers = async () => {};

    const handleManualBoarding = async () => {
        if (user?.busId) {
            const stopId = bus?.nextStopId || 'S1';
            const res = await api.addManualPassenger(user.busId, {
                tempId: `Passenger ${activePassengers.length + 1}`,
                entryStopId: stopId,
                fare: route?.baseFare || 25
            });
            if (res.data) fetchPassengers();
        }
    };

    const handleCompleteRide = async (rideId: string) => {
        const res = await api.completeRide(rideId);
        if (res.data) fetchPassengers();
    };

    const [isShowingQR, setIsShowingQR] = useState(false);

    const showQR = () => {
        setIsShowingQR(true);
    };

    const getStopName = (stopId: string) => {
        return route?.stops.find(s => s.id === stopId)?.name || stopId;
    };

    const handleSendAlert = async () => {
        if (!alertDescription) {
            Alert.alert('Error', 'Please describe the emergency.');
            return;
        }
        if (user?.busId) {
            const res = await api.sendAlert({ busId: user.busId, description: alertDescription, severity: 'critical' });
            if (res.data) {
                Alert.alert('Success', 'Alert dispatched to admin console immediately.');
                setIsAlertModalVisible(false);
                setAlertDescription('');
            }
        }
    };

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <View style={styles.headerTop}>
                    <View>
                        <Text style={styles.headerLabel}>Conductor Dashboard</Text>
                        <Text style={styles.busLabel}>{user?.busId || 'No Bus Assigned'}</Text>
                    </View>
                    <TouchableOpacity onPress={handleLogout}>
                        <Ionicons name="log-out-outline" size={24} color={Colors.white} />
                    </TouchableOpacity>
                </View>

                <View style={styles.statsRow}>
                    <View style={styles.statBox}>
                        <Text style={styles.statValue}>{activePassengers.length}</Text>
                        <Text style={styles.statLabel}>Passengers</Text>
                    </View>
                </View>
            </View>

            <View style={styles.content}>
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Boarded Passengers</Text>
                    <Badge variant="success">Live</Badge>
                </View>

                {activePassengers.length > 0 ? (
                    <FlatList
                        data={activePassengers}
                        keyExtractor={(item) => item.id}
                        renderItem={({ item }) => (
                            <Card style={styles.passengerCard}>
                                <View style={styles.passengerMain}>
                                    <View style={styles.passengerInfo}>
                                        <Text style={styles.passengerName}>
                                            {item.passengerName} {item.isManualEntry && '(Manual)'}
                                        </Text>
                                        <Text style={styles.entryStop}>Boarded: {getStopName(item.entryStopId)}</Text>
                                    </View>
                                    <View style={[styles.fareInfo, { flexDirection: 'row', alignItems: 'center' }]}>
                                        {item.requestedExitStopId && (
                                            <Badge variant="warning">Stop Req</Badge>
                                        )}
                                        {(item.isManualEntry || item.requestedExitStopId) && (
                                            <Button
                                                title="Reached"
                                                onPress={() => handleCompleteRide(item.id)}
                                                size="sm"
                                                style={{ paddingHorizontal: 10, paddingVertical: 4, minHeight: 30 }}
                                            />
                                        )}
                                    </View>
                                </View>
                            </Card>
                        )}
                        contentContainerStyle={styles.listContent}
                    />
                ) : (
                    <View style={styles.emptyContainer}>
                        <Ionicons name="people-outline" size={64} color="#ddd" />
                        <Text style={styles.emptyText}>No passengers on board</Text>
                    </View>
                )}
            </View>

            <View style={styles.footer}>
                <Button
                    title="Manual"
                    icon={<Ionicons name="add" size={20} color="white" />}
                    onPress={handleManualBoarding}
                    style={styles.actionButton}
                />
                <Button
                    title="Bus QR"
                    icon={<Ionicons name="qr-code" size={20} color={Colors.primary} />}
                    onPress={showQR}
                    variant="secondary"
                    style={styles.actionButton}
                />
                <Button
                    title="Alert"
                    icon={<Ionicons name="warning" size={20} color="white" />}
                    onPress={() => setIsAlertModalVisible(true)}
                    style={[styles.actionButton, { backgroundColor: Colors.destructive, borderColor: Colors.destructive }]}
                />
            </View>
            <Modal visible={isShowingQR} animationType="fade" transparent={true}>
                <View style={styles.scannerModal}>
                    <View style={[styles.scannerBox, { backgroundColor: 'white', borderRadius: 20, width: '80%' }]}>
                        <Text style={{ fontWeight: 'bold', fontSize: 22, marginBottom: 20, color: 'black' }}>Bus: {user?.busId || 'B1'}</Text>
                        <Ionicons name="qr-code" size={180} color={Colors.primary} />
                        <Text style={[styles.scannerText, { color: 'rgba(0,0,0,0.6)', fontSize: 14, textAlign: 'center' }]}>Passengers must scan this code to board</Text>
                        <Button title="Close" onPress={() => setIsShowingQR(false)} style={{ marginTop: 30, width: '100%' }} />
                    </View>
                </View>
            </Modal>

            <Modal visible={isAlertModalVisible} animationType="slide" transparent={true}>
                <View style={styles.scannerModal}>
                    <View style={[styles.scannerBox, { backgroundColor: 'white', borderRadius: 20, width: '90%' }]}>
                        <Ionicons name="warning" size={60} color={Colors.destructive} style={{ marginBottom: 10 }} />
                        <Text style={{ fontWeight: 'bold', fontSize: 20, marginBottom: 10, color: 'black' }}>Emergency Alert</Text>
                        <Text style={{ color: 'gray', marginBottom: 20, textAlign: 'center' }}>Detail the situation causing a delay or requiring assistance.</Text>

                        <View style={{ width: '100%', marginBottom: 20, borderWidth: 1, borderColor: '#ccc', borderRadius: 10, padding: 10 }}>
                            <TextInput
                                placeholder="E.g. Bus broke down at Ratnapark"
                                value={alertDescription}
                                onChangeText={setAlertDescription}
                                multiline
                                numberOfLines={4}
                                style={{ height: 80, textAlignVertical: 'top' }}
                            />
                        </View>

                        <View style={{ flexDirection: 'row', gap: 10, width: '100%' }}>
                            <Button title="Cancel" variant="outline" onPress={() => setIsAlertModalVisible(false)} style={{ flex: 1 }} />
                            <Button title="Send Alert" onPress={handleSendAlert} style={{ flex: 1, backgroundColor: Colors.destructive, borderColor: Colors.destructive }} />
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
        paddingBottom: 25,
        paddingHorizontal: Spacing.lg,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
    },
    headerTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: Spacing.xl,
    },
    headerLabel: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.7)',
    },
    busLabel: {
        fontSize: 22,
        fontWeight: 'bold',
        color: Colors.white,
    },
    statsRow: {
        flexDirection: 'row',
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderRadius: 20,
        padding: Spacing.md,
    },
    statBox: {
        flex: 1,
        alignItems: 'center',
    },
    statValue: {
        fontSize: 20,
        fontWeight: 'bold',
        color: Colors.white,
    },
    statLabel: {
        fontSize: 12,
        color: 'rgba(255,255,255,0.7)',
    },
    statDivider: {
        width: 1,
        backgroundColor: 'rgba(255,255,255,0.2)',
    },
    content: {
        flex: 1,
        paddingHorizontal: Spacing.lg,
        paddingTop: Spacing.xl,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: Spacing.lg,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: Colors.textPrimary,
    },
    listContent: {
        paddingBottom: 20,
    },
    passengerCard: {
        padding: Spacing.md,
        marginBottom: Spacing.sm,
        borderRadius: 15,
    },
    passengerMain: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    passengerInfo: {
        flex: 1,
    },
    passengerName: {
        fontSize: 16,
        fontWeight: '600',
        color: Colors.textPrimary,
    },
    entryStop: {
        fontSize: 12,
        color: Colors.textMuted,
        marginTop: 2,
    },
    fareInfo: {
        alignItems: 'flex-end',
        gap: 8,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        opacity: 0.5,
    },
    emptyText: {
        marginTop: 10,
        fontSize: 16,
        color: Colors.textMuted,
    },
    footer: {
        padding: Spacing.lg,
        paddingBottom: 40,
        flexDirection: 'row',
        gap: Spacing.md,
    },
    actionButton: {
        flex: 1,
        height: 55,
        borderRadius: 15,
    },
    scannerModal: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.92)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    scannerBox: {
        alignItems: 'center',
        padding: 40,
    },
    scannerText: {
        color: Colors.white,
        fontSize: 18,
        marginTop: 20,
        fontWeight: 'bold',
    },
});
