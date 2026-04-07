import { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  ScrollView,
} from "react-native";
import { useRouter } from "expo-router";
import * as Location from "expo-location";
import { Ionicons } from "@expo/vector-icons";
import { WebView } from "react-native-webview";
import { Colors, Spacing, BorderRadius, FontSizes } from "@/constants/theme";
import { Bus } from "@/types";

const { width, height } = Dimensions.get("window");

// Mock bus data for Kathmandu with real coordinates
const mockBuses: Bus[] = [
  {
    id: "A1",
    label: "A",
    route: "A-Ring Road",
    fare: 30,
    lat: 27.7172,
    lng: 85.324,
    eta: "2 min",
    occupancy: 65,
  },
  {
    id: "B1",
    label: "B",
    route: "B-Kalanki-Koteshwor",
    fare: 35,
    lat: 27.6961,
    lng: 85.2976,
    eta: "5 min",
    occupancy: 40,
  },
  {
    id: "C1",
    label: "C",
    route: "C-Ratnapark-Bouddha",
    fare: 25,
    lat: 27.7151,
    lng: 85.3628,
    eta: "8 min",
    occupancy: 85,
  },
  {
    id: "G1",
    label: "G",
    route: "G-Gongabu-Tripureshwor",
    fare: 30,
    lat: 27.7286,
    lng: 85.3372,
    eta: "3 min",
    occupancy: 55,
  },
  {
    id: "D1",
    label: "D",
    route: "D-Lagankhel-Ratnapark",
    fare: 28,
    lat: 27.668,
    lng: 85.3206,
    eta: "6 min",
    occupancy: 70,
  },
];

const getRouteColor = (routeId: string) => {
  const colors: { [key: string]: string } = {
    "A-Ring Road": "#1a237e",
    "B-Kalanki-Koteshwor": "#e91e63",
    "C-Ratnapark-Bouddha": "#00bcd4",
    "D-Lagankhel-Ratnapark": "#ff9800",
    "G-Gongabu-Tripureshwor": "#4caf50",
  };
  return colors[routeId] || Colors.primary;
};

const getRouteName = (routeId: string) => {
  const names: { [key: string]: string } = {
    "A-Ring Road": "Ring Road Loop",
    "B-Kalanki-Koteshwor": "Kalanki - Koteshwor",
    "C-Ratnapark-Bouddha": "Ratnapark - Bouddha",
    "D-Lagankhel-Ratnapark": "Lagankhel - Ratnapark",
    "G-Gongabu-Tripureshwor": "Gongabu - Tripureshwor",
  };
  return names[routeId] || routeId;
};

const MAP_HTML = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Kathmandu Bus Map</title>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css" />
    <script src="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js"><\/script>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
        #map { width: 100%; height: 100vh; }
        .info { position: absolute; bottom: 20px; left: 20px; background: white; padding: 15px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); font-size: 12px; max-width: 200px; z-index: 400; }
        .info h3 { margin-bottom: 8px; font-size: 14px; color: #1a237e; }
        .bus-item { padding: 5px 0; border-bottom: 1px solid #eee; display: flex; align-items: center; gap: 8px; }
        .bus-item:last-child { border-bottom: none; }
        .bus-dot { width: 12px; height: 12px; border-radius: 50%; flex-shrink: 0; }
        .legend { position: absolute; bottom: 20px; right: 20px; background: white; padding: 15px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); font-size: 12px; z-index: 400; }
        .legend-item { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }
        .legend-item:last-child { margin-bottom: 0; }
        .legend-dot { width: 12px; height: 12px; border-radius: 50%; }
    </style>
</head>
<body>
    <div id="map"><\/div>
    <div class="info">
        <h3>🚌 Buses Operating</h3>
        <div id="busInfo"><\/div>
    </div>
    <div class="legend">
        <h3 style="margin-bottom: 8px; font-size: 14px; color: #1a237e;">Routes</h3>
        <div class="legend-item"><div class="legend-dot" style="background: #1a237e;"><\/div><span>A - Ring Road<\/span><\/div>
        <div class="legend-item"><div class="legend-dot" style="background: #e91e63;"><\/div><span>B - Kalanki<\/span><\/div>
        <div class="legend-item"><div class="legend-dot" style="background: #00bcd4;"><\/div><span>C - Ratnapark<\/span><\/div>
        <div class="legend-item"><div class="legend-dot" style="background: #ff9800;"><\/div><span>D - Lagankhel<\/span><\/div>
        <div class="legend-item"><div class="legend-dot" style="background: #4caf50;"><\/div><span>G - Gongabu<\/span><\/div>
    </div>
    <script>
        const map = L.map('map').setView([27.7172, 85.324], 13);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap',
            maxZoom: 19,
            minZoom: 10
        }).addTo(map);

        const routes = {
            "A-Ring Road": { color: "#1a237e", stops: [
                {lat: 27.6933, lng: 85.2814}, {lat: 27.6961, lng: 85.2976}, {lat: 27.7011, lng: 85.3099},
                {lat: 27.7015, lng: 85.3166}, {lat: 27.7085, lng: 85.3299}, {lat: 27.7151, lng: 85.3628},
                {lat: 27.7286, lng: 85.3372}, {lat: 27.6933, lng: 85.2814}
            ]},
            "B-Kalanki-Koteshwor": { color: "#e91e63", stops: [
                {lat: 27.6933, lng: 85.2814}, {lat: 27.6961, lng: 85.2976}, {lat: 27.7011, lng: 85.3099},
                {lat: 27.7015, lng: 85.3166}, {lat: 27.7119, lng: 85.3509}
            ]},
            "C-Ratnapark-Bouddha": { color: "#00bcd4", stops: [
                {lat: 27.7015, lng: 85.3166}, {lat: 27.7085, lng: 85.3299}, {lat: 27.7151, lng: 85.3628}
            ]},
            "D-Lagankhel-Ratnapark": { color: "#ff9800", stops: [
                {lat: 27.668, lng: 85.3206}, {lat: 27.6899, lng: 85.3099}, {lat: 27.7011, lng: 85.3099}, {lat: 27.7015, lng: 85.3166}
            ]},
            "G-Gongabu-Tripureshwor": { color: "#4caf50", stops: [
                {lat: 27.7336, lng: 85.3133}, {lat: 27.7286, lng: 85.3372}, {lat: 27.7011, lng: 85.3099}, {lat: 27.6899, lng: 85.3099}
            ]}
        };

        Object.entries(routes).forEach(([key, route]) => {
            L.polyline(route.stops.map(s => [s.lat, s.lng]), {color: route.color, weight: 3, opacity: 0.7, dashArray: '5,5'}).addTo(map);
        });

        const buses = [
            {label: 'A', route: 'A-Ring Road', lat: 27.7172, lng: 85.324, eta: '2 min', occupancy: 65, fare: 30},
            {label: 'B', route: 'B-Kalanki-Koteshwor', lat: 27.6961, lng: 85.2976, eta: '5 min', occupancy: 40, fare: 35},
            {label: 'C', route: 'C-Ratnapark-Bouddha', lat: 27.7151, lng: 85.3628, eta: '8 min', occupancy: 85, fare: 25},
            {label: 'G', route: 'G-Gongabu-Tripureshwor', lat: 27.7286, lng: 85.3372, eta: '3 min', occupancy: 55, fare: 30},
            {label: 'D', route: 'D-Lagankhel-Ratnapark', lat: 27.668, lng: 85.3206, eta: '6 min', occupancy: 70, fare: 28}
        ];

        function createBusIcon(color, label) {
            return L.divIcon({
                html: '<div style="width:40px;height:40px;border-radius:50%;background:' + color + ';border:2px solid white;display:flex;align-items:center;justify-content:center;color:white;font-weight:bold;font-size:16px;box-shadow:0 2px 4px rgba(0,0,0,0.3);">🚌</div>',
                className: 'bus-marker',
                iconSize: [40, 40],
                iconAnchor: [20, 20]
            });
        }

        buses.forEach(bus => {
            const route = routes[bus.route];
            const marker = L.marker([bus.lat, bus.lng], {icon: createBusIcon(route.color, bus.label)}).addTo(map);
            marker.bindPopup('<div style="font-size:12px;width:180px;"><strong style="color:' + route.color + ';">Bus ' + bus.label + '<\/strong><br/>ETA: ' + bus.eta + '<br/>Occupancy: ' + bus.occupancy + '%<br/><span style="color:#1a237e;font-weight:bold;">Rs. ' + bus.fare + '<\/span><\/div>');
        });

        L.circleMarker([27.7172, 85.324], {radius: 8, fillColor: '#2196F3', color: '#1976D2', weight: 2, opacity: 1, fillOpacity: 0.8}).addTo(map).bindPopup('📍 Your Location');

        const busInfoDiv = document.getElementById('busInfo');
        buses.forEach(bus => {
            const route = routes[bus.route];
            const item = document.createElement('div');
            item.className = 'bus-item';
            item.innerHTML = '<div class="bus-dot" style="background:' + route.color + ';"><\/div><span><strong>Bus ' + bus.label + '<\/strong><br/>' + bus.eta + '<\/span>';
            busInfoDiv.appendChild(item);
        });
    <\/script>
</body>
</html>
`;

export default function PassengerMapScreen() {
  const router = useRouter();
  const [selectedBus, setSelectedBus] = useState<Bus | null>(null);
  const [nearbyBuses, setNearbyBuses] = useState<Bus[]>(mockBuses);

  useEffect(() => {
    requestLocationPermission();
  }, []);

  const requestLocationPermission = async () => {
    try {
      await Location.requestForegroundPermissionsAsync();
    } catch (error) {
      console.log("Location permission error:", error);
    }
  };

  const handleBusSelect = (bus: Bus) => {
    setSelectedBus(bus);
  };

  return (
    <View style={styles.container}>
      <WebView
        source={{ html: MAP_HTML }}
        style={styles.webView}
        scalesPageToFit={true}
        scrollEnabled={true}
        originWhitelist={["*"]}
      />

      <View style={styles.header}>
        <TouchableOpacity
          style={styles.headerButton}
          onPress={() => router.back()}
        >
          <Ionicons name="chevron-back" size={24} color={Colors.white} />
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <Text style={styles.headerSubtitle}>Live Tracking</Text>
          <Text style={styles.headerTitle}>Kathmandu Buses</Text>
        </View>
        <View style={styles.headerButton} />
      </View>

      <View style={styles.infoCard}>
        <Ionicons name="information-circle" size={20} color={Colors.primary} />
        <Text style={styles.infoText}>{nearbyBuses.length} buses nearby</Text>
      </View>

      <View style={styles.bottomSheet}>
        <View style={styles.locationRow}>
          <View style={styles.locationDot} />
          <Text style={styles.locationText}>Kathmandu City - Live OSM Map</Text>
          <Text style={styles.updateText}>Live</Text>
        </View>

        <Text style={styles.sectionTitle}>Nearby Buses</Text>
        {nearbyBuses.length > 0 ? (
          <ScrollView style={styles.busList} showsVerticalScrollIndicator={false}>
            {nearbyBuses.map((bus) => (
              <TouchableOpacity
                key={bus.id}
                style={[
                  styles.busListItem,
                  selectedBus?.id === bus.id && styles.busListItemSelected,
                ]}
                onPress={() => handleBusSelect(bus)}
              >
                <View
                  style={[
                    styles.busLabel,
                    { backgroundColor: getRouteColor(bus.route) },
                  ]}
                >
                  <Text style={styles.busLabelText}>{bus.label}</Text>
                </View>
                <View style={styles.busListInfo}>
                  <Text
                    style={[
                      styles.busListRoute,
                      selectedBus?.id === bus.id && styles.textWhite,
                    ]}
                  >
                    {getRouteName(bus.route)}
                  </Text>
                  <View style={styles.busListStats}>
                    <View style={styles.statBadge}>
                      <Ionicons
                        name="time-outline"
                        size={12}
                        color={
                          selectedBus?.id === bus.id ? "#ccc" : Colors.textMuted
                        }
                      />
                      <Text
                        style={[
                          styles.busListStatText,
                          selectedBus?.id === bus.id && styles.textLightGray,
                        ]}
                      >
                        {bus.eta}
                      </Text>
                    </View>
                    <View style={styles.statBadge}>
                      <Ionicons
                        name="people-outline"
                        size={12}
                        color={
                          selectedBus?.id === bus.id ? "#ccc" : Colors.textMuted
                        }
                      />
                      <Text
                        style={[
                          styles.busListStatText,
                          selectedBus?.id === bus.id && styles.textLightGray,
                        ]}
                      >
                        {bus.occupancy}%
                      </Text>
                    </View>
                  </View>
                </View>
                <Text
                  style={[
                    styles.busFare,
                    selectedBus?.id === bus.id && styles.busFareSelected,
                  ]}
                >
                  Rs. {bus.fare}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No buses nearby</Text>
          </View>
        )}

        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => router.push("/(passenger)/scan")}
          >
            <Ionicons name="navigate" size={20} color={Colors.white} />
            <Text style={styles.primaryButtonText}>Ride a Bus</Text>
          </TouchableOpacity>
        </View>
      </View>

      {selectedBus && (
        <View style={styles.selectedBusCard}>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => setSelectedBus(null)}
          >
            <Ionicons name="close" size={20} color={Colors.textMuted} />
          </TouchableOpacity>
          <View style={styles.selectedBusContent}>
            <View
              style={[
                styles.busIconLarge,
                { backgroundColor: getRouteColor(selectedBus.route) },
              ]}
            >
              <Ionicons name="bus" size={32} color={Colors.white} />
            </View>
            <View style={styles.selectedBusInfo}>
              <Text style={styles.selectedBusTitle}>Bus {selectedBus.label}</Text>
              <Text style={styles.selectedBusRoute}>
                {getRouteName(selectedBus.route)}
              </Text>
              <View style={styles.selectedBusStats}>
                <View style={styles.statItem}>
                  <Ionicons
                    name="cash-outline"
                    size={14}
                    color={Colors.textMuted}
                  />
                  <Text style={styles.statText}>Rs. {selectedBus.fare}</Text>
                </View>
                <View style={styles.statItem}>
                  <Ionicons
                    name="people-outline"
                    size={14}
                    color={Colors.textMuted}
                  />
                  <Text style={styles.statText}>{selectedBus.occupancy}%</Text>
                </View>
                <View style={styles.statItem}>
                  <Ionicons
                    name="radio-button-on"
                    size={14}
                    color={Colors.success}
                  />
                  <Text style={[styles.statText, { color: Colors.success }]}>
                    Live
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  webView: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: height * 0.45,
    zIndex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.medium,
    paddingTop: Spacing.medium,
    paddingBottom: Spacing.small,
    backgroundColor: Colors.white,
    marginTop: height * 0.45,
    zIndex: 10,
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.round,
    justifyContent: "center",
    alignItems: "center",
  },
  headerInfo: {
    flex: 1,
    alignItems: "center",
  },
  headerTitle: {
    fontSize: FontSizes.large,
    fontWeight: "700",
    color: Colors.primary,
  },
  headerSubtitle: {
    fontSize: FontSizes.small,
    color: Colors.textMuted,
    opacity: 0.7,
  },
  infoCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.small,
    paddingHorizontal: Spacing.medium,
    marginBottom: Spacing.medium,
    zIndex: 10,
  },
  infoText: {
    fontSize: FontSizes.body,
    color: Colors.textSecondary,
  },
  bottomSheet: {
    flex: 1,
    paddingHorizontal: Spacing.medium,
    paddingTop: Spacing.medium,
    paddingBottom: Spacing.large,
    zIndex: 10,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.small,
    marginBottom: Spacing.medium,
  },
  locationDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.success,
  },
  locationText: {
    flex: 1,
    fontSize: FontSizes.body,
    fontWeight: "600",
    color: Colors.textPrimary,
  },
  updateText: {
    fontSize: FontSizes.small,
    fontWeight: "700",
    color: Colors.success,
  },
  sectionTitle: {
    fontSize: FontSizes.body,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginBottom: Spacing.small,
  },
  busList: {
    marginBottom: Spacing.medium,
  },
  busListItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.medium,
    paddingHorizontal: Spacing.medium,
    paddingVertical: Spacing.small,
    marginVertical: Spacing.xsmall,
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.medium,
    borderWidth: 1,
    borderColor: "#eee",
  },
  busListItemSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary,
  },
  busLabel: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  busLabelText: {
    fontSize: FontSizes.large,
    fontWeight: "700",
    color: Colors.white,
  },
  busListInfo: {
    flex: 1,
  },
  busListRoute: {
    fontSize: FontSizes.body,
    fontWeight: "600",
    color: Colors.textPrimary,
    marginBottom: Spacing.xsmall,
  },
  busListStats: {
    flexDirection: "row",
    gap: Spacing.small,
  },
  statBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xsmall,
  },
  busListStatText: {
    fontSize: FontSizes.xsmall,
    color: Colors.textMuted,
    fontWeight: "500",
  },
  busFare: {
    fontSize: FontSizes.body,
    fontWeight: "700",
    color: Colors.primary,
  },
  busFareSelected: {
    color: Colors.white,
  },
  emptyState: {
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: Spacing.large,
  },
  emptyText: {
    fontSize: FontSizes.body,
    color: Colors.textMuted,
  },
  actionButtons: {
    marginTop: Spacing.large,
    gap: Spacing.medium,
  },
  primaryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.small,
    paddingVertical: Spacing.medium,
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.large,
  },
  primaryButtonText: {
    fontSize: FontSizes.body,
    fontWeight: "700",
    color: Colors.white,
  },
  selectedBusCard: {
    position: "absolute",
    bottom: Spacing.large,
    left: Spacing.medium,
    right: Spacing.medium,
    paddingHorizontal: Spacing.medium,
    paddingVertical: Spacing.medium,
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.large,
    borderWidth: 1,
    borderColor: Colors.primary,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 10,
    zIndex: 20,
  },
  closeButton: {
    position: "absolute",
    top: Spacing.small,
    right: Spacing.small,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.lightGray,
    justifyContent: "center",
    alignItems: "center",
  },
  selectedBusContent: {
    flexDirection: "row",
    gap: Spacing.medium,
  },
  busIconLarge: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
  },
  selectedBusInfo: {
    flex: 1,
  },
  selectedBusTitle: {
    fontSize: FontSizes.large,
    fontWeight: "700",
    color: Colors.textPrimary,
  },
  selectedBusRoute: {
    fontSize: FontSizes.body,
    color: Colors.textSecondary,
    marginBottom: Spacing.small,
  },
  selectedBusStats: {
    flexDirection: "row",
    gap: Spacing.medium,
  },
  statItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xsmall,
  },
  statText: {
    fontSize: FontSizes.xsmall,
    color: Colors.textMuted,
    fontWeight: "500",
  },
  textWhite: {
    color: Colors.white,
  },
  textLightGray: {
    color: "#ccc",
  },
});
