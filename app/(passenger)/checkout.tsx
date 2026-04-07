import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, FontSizes } from '@/constants/theme';

type PaymentMethod = 'esewa' | 'khalti' | 'cash';

export default function PassengerCheckoutScreen() {
  const router = useRouter();
  const { fare = '25', distance = '3.5', time = '420' } = useLocalSearchParams<{
    fare: string;
    distance: string;
    time: string;
  }>();

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('esewa');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isComplete, setIsComplete] = useState(false);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    return `${mins} min`;
  };

  const handlePayment = async () => {
    setIsProcessing(true);
    // Simulate payment processing
    await new Promise((resolve) => setTimeout(resolve, 2000));
    setIsProcessing(false);
    setIsComplete(true);
  };

  if (isComplete) {
    return (
      <View style={styles.successContainer}>
        <View style={styles.successIcon}>
          <Ionicons name="checkmark-circle" size={80} color={Colors.success} />
        </View>
        <Text style={styles.successTitle}>Payment Successful!</Text>
        <Text style={styles.successSubtitle}>Your ride has been completed</Text>

        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Distance</Text>
            <Text style={styles.summaryValue}>{distance} km</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Duration</Text>
            <Text style={styles.summaryValue}>{formatTime(parseInt(time))}</Text>
          </View>
          <View style={[styles.summaryRow, styles.summaryTotal]}>
            <Text style={styles.totalLabel}>Total Paid</Text>
            <Text style={styles.totalValue}>Rs. {fare}</Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.homeButton}
          onPress={() => router.replace('/(passenger)/map' as any)}
        >
          <Text style={styles.homeButtonText}>Back to Home</Text>
          <Ionicons name="arrow-forward" size={20} color={Colors.primary} />
        </TouchableOpacity>
      </View>
    );
  }

  const paymentMethods = [
    {
      id: 'esewa' as const,
      title: 'eSewa',
      subtitle: 'Pay via eSewa mobile wallet',
      icon: 'phone-portrait',
      color: '#60a917',
    },
    {
      id: 'khalti' as const,
      title: 'Khalti',
      subtitle: 'Pay via Khalti digital wallet',
      icon: 'phone-portrait',
      color: '#5C2D91',
    },
    {
      id: 'cash' as const,
      title: 'Cash Payment',
      subtitle: 'Pay to driver',
      icon: 'cash',
      color: Colors.success,
    },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Complete Payment</Text>
        <View style={styles.fareDisplay}>
          <Text style={styles.fareLabel}>Total Fare</Text>
          <Text style={styles.fareAmount}>Rs. {fare}</Text>
        </View>
      </View>

      {/* Trip Summary */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Trip Summary</Text>
        <View style={styles.tripDetails}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Distance Traveled</Text>
            <Text style={styles.detailValue}>{distance} km</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Duration</Text>
            <Text style={styles.detailValue}>{formatTime(parseInt(time))}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Base Fare</Text>
            <Text style={styles.detailValue}>Rs. 15</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Distance Fare</Text>
            <Text style={styles.detailValue}>Rs. {parseInt(fare) - 15}</Text>
          </View>
        </View>
      </View>

      {/* Payment Methods */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Payment Method</Text>
        <View style={styles.paymentMethods}>
          {paymentMethods.map((method) => (
            <TouchableOpacity
              key={method.id}
              style={[
                styles.paymentOption,
                paymentMethod === method.id && styles.paymentOptionSelected,
              ]}
              onPress={() => setPaymentMethod(method.id)}
            >
              <View style={styles.radioOuter}>
                {paymentMethod === method.id && <View style={styles.radioInner} />}
              </View>
              <View style={[styles.paymentIcon, { backgroundColor: method.color }]}>
                <Ionicons name={method.icon as any} size={24} color={Colors.white} />
              </View>
              <View style={styles.paymentInfo}>
                <Text style={styles.paymentTitle}>{method.title}</Text>
                <Text style={styles.paymentSubtitle}>{method.subtitle}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Pay Button */}
      <TouchableOpacity
        style={[styles.payButton, isProcessing && styles.payButtonDisabled]}
        onPress={handlePayment}
        disabled={isProcessing}
      >
        {isProcessing ? (
          <ActivityIndicator color={Colors.white} />
        ) : (
          <Text style={styles.payButtonText}>Pay Rs. {fare}</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  contentContainer: {
    paddingBottom: 100,
  },
  header: {
    backgroundColor: Colors.primary,
    paddingTop: 60,
    paddingBottom: 48,
    paddingHorizontal: Spacing.lg,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: FontSizes.xl,
    fontWeight: 'bold',
    color: Colors.white,
    marginBottom: Spacing.md,
  },
  fareDisplay: {
    alignItems: 'center',
  },
  fareLabel: {
    fontSize: FontSizes.sm,
    color: 'rgba(255,255,255,0.7)',
  },
  fareAmount: {
    fontSize: 40,
    fontWeight: 'bold',
    color: Colors.secondary,
  },
  card: {
    marginHorizontal: Spacing.md,
    marginTop: -Spacing.lg,
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardTitle: {
    fontSize: FontSizes.md,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  tripDetails: {
    gap: Spacing.sm,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: FontSizes.sm,
    color: Colors.textMuted,
  },
  detailValue: {
    fontSize: FontSizes.sm,
    color: Colors.textPrimary,
  },
  paymentMethods: {
    gap: Spacing.sm,
  },
  paymentOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 2,
    borderColor: Colors.border,
    gap: Spacing.sm,
  },
  paymentOptionSelected: {
    borderColor: Colors.primary,
    backgroundColor: 'rgba(26, 35, 126, 0.05)',
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.primary,
  },
  paymentIcon: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  paymentInfo: {
    flex: 1,
  },
  paymentTitle: {
    fontSize: FontSizes.md,
    fontWeight: '500',
    color: Colors.textPrimary,
  },
  paymentSubtitle: {
    fontSize: FontSizes.sm,
    color: Colors.textMuted,
  },
  payButton: {
    marginHorizontal: Spacing.md,
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    marginTop: Spacing.md,
  },
  payButtonDisabled: {
    opacity: 0.7,
  },
  payButtonText: {
    color: Colors.white,
    fontSize: FontSizes.lg,
    fontWeight: '600',
  },
  successContainer: {
    flex: 1,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  successIcon: {
    marginBottom: Spacing.lg,
  },
  successTitle: {
    fontSize: FontSizes.xxl,
    fontWeight: 'bold',
    color: Colors.white,
    marginBottom: Spacing.xs,
  },
  successSubtitle: {
    fontSize: FontSizes.md,
    color: 'rgba(255,255,255,0.7)',
    marginBottom: Spacing.xl,
  },
  summaryCard: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    width: '100%',
    maxWidth: 320,
    marginBottom: Spacing.xl,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm,
  },
  summaryLabel: {
    color: Colors.textMuted,
  },
  summaryValue: {
    fontWeight: '500',
    color: Colors.textPrimary,
  },
  summaryTotal: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    marginTop: Spacing.sm,
    paddingTop: Spacing.md,
  },
  totalLabel: {
    fontSize: FontSizes.lg,
    fontWeight: 'bold',
    color: Colors.textPrimary,
  },
  totalValue: {
    fontSize: FontSizes.lg,
    fontWeight: 'bold',
    color: Colors.success,
  },
  homeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.secondary,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    borderRadius: BorderRadius.full,
    gap: Spacing.sm,
  },
  homeButtonText: {
    color: Colors.primary,
    fontSize: FontSizes.md,
    fontWeight: '600',
  },
});
