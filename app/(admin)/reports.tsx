import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, FontSizes } from '@/constants/theme';
import { Card, Button } from '@/components/ui';

export default function ReportsScreen() {
    const router = useRouter();

    const reportItems = [
        { title: 'Daily Revenue', date: 'April 04, 2026', amount: 'Rs. 45,230', trend: '+12%', icon: 'cash' },
        { title: 'Passenger Count', date: 'April 04, 2026', amount: '1,245', trend: '+5%', icon: 'people' },
        { title: 'Active Hours', date: 'April 04, 2026', amount: '182 hrs', trend: '-2%', icon: 'time' },
    ];

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={24} color={Colors.white} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>System Reports</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                <Text style={styles.sectionTitle}>Performance Overview</Text>
                {reportItems.map((item, index) => (
                    <Card key={index} style={styles.reportCard}>
                        <View style={styles.row}>
                            <View style={styles.iconContainer}>
                                <Ionicons name={item.icon as any} size={24} color={Colors.primary} />
                            </View>
                            <View style={styles.info}>
                                <Text style={styles.title}>{item.title}</Text>
                                <Text style={styles.date}>{item.date}</Text>
                            </View>
                            <View style={styles.stats}>
                                <Text style={styles.amount}>{item.amount}</Text>
                                <Text style={[styles.trend, { color: item.trend.startsWith('+') ? Colors.success : Colors.destructive }]}>
                                    {item.trend}
                                </Text>
                            </View>
                        </View>
                    </Card>
                ))}

                <Button title="Export CSV Report" onPress={() => Alert.alert('Success', 'Report saved successfully!')} style={styles.exportButton} />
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
        backgroundColor: Colors.admin.primary,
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
    content: {
        padding: Spacing.lg,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: Spacing.lg,
    },
    reportCard: {
        padding: Spacing.lg,
        marginBottom: Spacing.md,
        borderRadius: 20,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconContainer: {
        width: 45,
        height: 45,
        borderRadius: 12,
        backgroundColor: '#f0f4ff',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: Spacing.md,
    },
    info: {
        flex: 1,
    },
    title: {
        fontSize: 15,
        fontWeight: '600',
        color: Colors.textPrimary,
    },
    date: {
        fontSize: 12,
        color: Colors.textMuted,
    },
    stats: {
        alignItems: 'flex-end',
    },
    amount: {
        fontSize: 16,
        fontWeight: 'bold',
        color: Colors.textPrimary,
    },
    trend: {
        fontSize: 12,
        fontWeight: '600',
    },
    exportButton: {
        marginTop: Spacing.xl,
        borderRadius: 15,
    }
});
