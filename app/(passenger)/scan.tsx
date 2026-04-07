import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useCameraPermissions, CameraView } from 'expo-camera';
import { useMap } from '@/context/MapContext';
import { Colors, Spacing, FontSizes } from '@/constants/theme';
import { Button } from '@/components/ui';

export default function ScanScreen() {
  const router = useRouter();
  const { boardBus } = useMap();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);

  const handleBarCodeScanned = async ({ data }: { data: string }) => {
    if (scanned) return;
    setScanned(true);

    try {
      // Expected format: "bus_id:stop_id" or JSON
      // For this demo, we assume the QR contains the bus ID
      const busId = data.includes(':') ? data.split(':')[0] : data;
      const stopId = data.includes(':') ? data.split(':')[1] : 'S1';

      const success = await boardBus(busId, stopId);
      if (success) {
        router.replace('/(passenger)/ride' as any);
      } else {
        Alert.alert('Invalid QR code');
        setScanned(false);
      }
    } catch (e) {
      console.error('Scan error:', e);
      setScanned(false);
    }
  };

  const handleManualScan = async () => {
    // Simulate successful scan for our seeded BUS-101
    const success = await boardBus('BUS-101', 'S1');
    if (success) {
      router.replace('/(passenger)/ride' as any);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={Colors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Scan QR Code</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.scannerContainer}>
        {!permission ? (
          <View />
        ) : !permission.granted ? (
          <View style={styles.permissionContainer}>
            <Text style={styles.permissionText}>We need your permission to show the camera</Text>
            <Button title="Grant Permission" onPress={requestPermission} />
          </View>
        ) : (
          <CameraView
            style={StyleSheet.absoluteFillObject}
            onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
            barcodeScannerSettings={{
              barcodeTypes: ['qr'],
            }}
          />
        )}
        
        <View style={styles.overlay}>
          <View style={styles.scanFrame} />
        </View>
        <Text style={styles.hintText}>Align the bus QR code within the frame</Text>
      </View>

      <View style={styles.footer}>
        <Button
          title="Simulate Scan (Demo)"
          onPress={handleManualScan}
          variant="secondary"
        />
        <TouchableOpacity style={styles.manualEntry}>
          <Text style={styles.manualEntryText}>Having trouble? Enter bus code manually</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingTop: 60,
    paddingBottom: 20,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.white,
  },
  scannerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  overlay: {
    width: 250,
    height: 250,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanFrame: {
    width: 200,
    height: 200,
    borderWidth: 2,
    borderColor: Colors.secondary,
    borderRadius: 10,
  },
  hintText: {
    color: Colors.white,
    marginTop: 40,
    textAlign: 'center',
    paddingHorizontal: 40,
  },
  footer: {
    padding: Spacing.xl,
    backgroundColor: 'transparent',
  },
  manualEntry: {
    marginTop: 20,
    alignItems: 'center',
  },
  manualEntryText: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 14,
  },
  permissionContainer: {
    padding: 40,
    alignItems: 'center',
    gap: 20,
  },
  permissionText: {
    color: Colors.white,
    textAlign: 'center',
    fontSize: 16,
  },
});
