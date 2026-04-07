import { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, Modal, TextInput, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, FontSizes } from '@/constants/theme';
import { Card, Badge, Button } from '@/components/ui';

export default function ManageConductors() {
    const router = useRouter();
    const [conductors, setConductors] = useState([
        { id: '1', name: 'Ram Thapa', busId: 'B1', status: 'On Duty', phone: '9841234567' },
        { id: '2', name: 'Sita Devi', busId: 'B2', status: 'On Duty', phone: '9841234568' },
        { id: '3', name: 'Hari Prasad', busId: 'None', status: 'Off Duty', phone: '9841234569' },
    ]);
    const [isModalVisible, setModalVisible] = useState(false);
    const [newConductor, setNewConductor] = useState({ name: '', phone: '', busId: '' });

    const handleAddConductor = () => {
        if (!newConductor.name || !newConductor.phone) {
            Alert.alert('Error', 'Please provide at least a name and phone number.');
            return;
        }

        const addedConductor = {
            id: String(conductors.length + 1),
            name: newConductor.name,
            busId: newConductor.busId || 'None',
            status: 'Off Duty',
            phone: newConductor.phone
        };

        setConductors([...conductors, addedConductor]);
        setNewConductor({ name: '', phone: '', busId: '' });
        setModalVisible(false);
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={24} color={Colors.white} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Conductors</Text>
                <TouchableOpacity onPress={() => setModalVisible(true)}>
                    <Ionicons name="person-add" size={24} color={Colors.white} />
                </TouchableOpacity>
            </View>

            <FlatList
                data={conductors}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.listContent}
                renderItem={({ item }) => (
                    <Card style={styles.conductorCard}>
                        <View style={styles.row}>
                            <View style={styles.avatar}>
                                <Text style={styles.avatarText}>{item.name.charAt(0)}</Text>
                            </View>
                            <View style={styles.info}>
                                <Text style={styles.name}>{item.name}</Text>
                                <Text style={styles.phone}>{item.phone}</Text>
                                <Text style={styles.bus}>Assigned Bus: {item.busId}</Text>
                            </View>
                            <Badge variant={item.status === 'On Duty' ? 'success' : 'secondary'}>
                                {item.status}
                            </Badge>
                        </View>
                    </Card>
                )}
            />

            <Modal visible={isModalVisible} animationType="slide" transparent>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Add New Conductor</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Full Name"
                            value={newConductor.name}
                            onChangeText={(text) => setNewConductor({ ...newConductor, name: text })}
                        />
                        <TextInput
                            style={styles.input}
                            placeholder="Phone Number"
                            keyboardType="phone-pad"
                            value={newConductor.phone}
                            onChangeText={(text) => setNewConductor({ ...newConductor, phone: text })}
                        />
                        <TextInput
                            style={styles.input}
                            placeholder="Assign Bus (Optional)"
                            value={newConductor.busId}
                            onChangeText={(text) => setNewConductor({ ...newConductor, busId: text })}
                        />
                        <View style={styles.modalButtons}>
                            <Button title="Cancel" variant="outline" onPress={() => setModalVisible(false)} style={styles.flex1} />
                            <Button title="Add Employee" onPress={handleAddConductor} style={styles.flex1} />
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
    conductorCard: {
        padding: Spacing.md,
        marginBottom: Spacing.sm,
        borderRadius: 15,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    avatar: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#eee',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: Spacing.md,
    },
    avatarText: {
        fontSize: 20,
        fontWeight: 'bold',
        color: Colors.primary,
    },
    info: {
        flex: 1,
    },
    name: {
        fontSize: 16,
        fontWeight: 'bold',
        color: Colors.textPrimary,
    },
    phone: {
        fontSize: 12,
        color: Colors.textMuted,
        marginTop: 2,
    },
    bus: {
        fontSize: 12,
        color: Colors.primary,
        fontWeight: '600',
        marginTop: 4,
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
});
