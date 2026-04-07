import React, { useRef, useEffect } from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { WebView } from 'react-native-webview';
import { Bus, Route, Stop } from '@/types';

interface LeafletMapProps {
    buses: Bus[];
    routes: Route[];
    activeRoute: Route | null;
    onBusPress?: (bus: Bus) => void;
    onStopPress?: (stop: Stop) => void;
    onMapPress?: (coords: { lat: number; lng: number }) => void;
    style?: ViewStyle;
    userLocation?: { lat: number; lng: number } | null;
}

export const LeafletMap: React.FC<LeafletMapProps> = ({
    buses,
    routes,
    activeRoute,
    onBusPress,
    onStopPress,
    onMapPress,
    style,
    userLocation,
}) => {
    const webViewRef = useRef<WebView>(null);

    // Update routes only when they change
    useEffect(() => {
        const routeData = {
            routes,
            activeRouteId: activeRoute?.id,
        };
        const js = `
            if (window.updateRoutes) {
                window.updateRoutes(${JSON.stringify(routeData)});
            }
        `;
        webViewRef.current?.injectJavaScript(js);
    }, [routes, activeRoute?.id]);

    // Update bus positions frequently
    useEffect(() => {
        const busData = { buses };
        const js = `
            if (window.updateBuses) {
                window.updateBuses(${JSON.stringify(busData)});
            }
        `;
        webViewRef.current?.injectJavaScript(js);
    }, [buses]);

    // Update user location
    useEffect(() => {
        if (!userLocation) return;
        const js = `
            if (window.updateUserLocation) {
                window.updateUserLocation(${JSON.stringify(userLocation)});
            }
        `;
        webViewRef.current?.injectJavaScript(js);
    }, [userLocation?.lat, userLocation?.lng]);

    const html = `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css" />
        <script src="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js"></script>
        <style>
            body { margin: 0; padding: 0; }
            #map { width: 100%; height: 100vh; }
            .bus-marker { background: none; border: none; }
        </style>
    </head>
    <body>
        <div id="map"></div>
        <script>
            const map = L.map('map', { zoomControl: false }).setView([27.7172, 85.324], 14);
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '© OSM',
                maxZoom: 19
            }).addTo(map);

            map.on('click', function(e) {
                if (window.ReactNativeWebView) {
                    window.ReactNativeWebView.postMessage(JSON.stringify({
                        type: 'MAP_PRESS',
                        data: { lat: e.latlng.lat, lng: e.latlng.lng }
                    }));
                }
            });

            let busMarkers = {};
            let routeLines = {};
            let stopMarkers = [];
            let userMarker = null;

            window.updateRoutes = (data) => {
                const { routes, activeRouteId } = data;
                
                routes.forEach(route => {
                    const isSelected = route.id === activeRouteId;
                    
                    if (routeLines[route.id]) {
                        if (routeLines[route.id]._isSelected !== isSelected) {
                            map.removeLayer(routeLines[route.id]);
                        } else {
                            return; 
                        }
                    }

                    const polyline = L.polyline(
                        route.stops.map(s => [s.lat, s.lng]),
                        {
                            color: route.color,
                            weight: isSelected ? 5 : 3,
                            opacity: isSelected ? 0.9 : 0.4
                        }
                    ).addTo(map);
                    polyline._isSelected = isSelected;
                    routeLines[route.id] = polyline;
                    
                    if (isSelected) {
                        stopMarkers.forEach(m => map.removeLayer(m));
                        stopMarkers = route.stops.map(stop => {
                            const marker = L.circleMarker([stop.lat, stop.lng], {
                                radius: 6,
                                fillColor: 'white',
                                color: route.color,
                                weight: 2,
                                fillOpacity: 1
                            }).addTo(map);
                            marker.bindPopup(stop.name);
                            return marker;
                        });
                    }
                });
            };

            window.updateBuses = (data) => {
                const { buses } = data;
                buses.forEach(bus => {
                    const busHtml = '<div style="width:30px;height:30px;border-radius:50%;background:#1a237e;border:2px solid white;display:flex;align-items:center;justify-content:center;color:white;font-size:14px;box-shadow:0 2px 4px rgba(0,0,0,0.3);">🚌</div>';
                    
                    const icon = L.divIcon({
                        html: busHtml,
                        className: 'bus-marker',
                        iconSize: [30, 30],
                        iconAnchor: [15, 15]
                    });

                    if (busMarkers[bus.id]) {
                        busMarkers[bus.id].setLatLng([bus.lat, bus.lng]);
                    } else {
                        const marker = L.marker([bus.lat, bus.lng], { icon }).addTo(map);
                        marker.on('click', () => {
                            window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'BUS_PRESS', data: bus }));
                        });
                        busMarkers[bus.id] = marker;
                    }
                });
            };

            window.updateUserLocation = (coords) => {
                const { lat, lng } = coords;
                const userIcon = L.divIcon({
                    html: '<div style="width:20px;height:20px;border-radius:50%;background:#2196F3;border:3px solid white;box-shadow:0 0 10px rgba(33,150,243,0.5);"></div>',
                    className: 'user-marker',
                    iconSize: [20, 20],
                    iconAnchor: [10, 10]
                });

                if (userMarker) {
                    userMarker.setLatLng([lat, lng]);
                } else {
                    userMarker = L.marker([lat, lng], { icon: userIcon, zIndexOffset: 1000 }).addTo(map);
                    // Center map on user location first time
                    map.setView([lat, lng], 15);
                }
            };
        </script>
    </body>
    </html>
    `;

    return (
        <View style={[styles.container, style]}>
            <WebView
                ref={webViewRef}
                originWhitelist={['*']}
                source={{ html }}
                style={styles.map}
                onMessage={(event) => {
                    try {
                        const message = JSON.parse(event.nativeEvent.data);
                        if (message.type === 'BUS_PRESS' && onBusPress) {
                            onBusPress(message.data);
                        }
                        if (message.type === 'MAP_PRESS' && onMapPress) {
                            onMapPress(message.data);
                        }
                    } catch (e) {
                        console.error('Map message error:', e);
                    }
                }}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        overflow: 'hidden',
    },
    map: {
        flex: 1,
    },
});
