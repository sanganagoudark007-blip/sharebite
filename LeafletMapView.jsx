import React, { useEffect, useRef } from 'react';
import L from 'leaflet';

// Fix Leaflet's default icon path issue with bundlers
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

export default function LeafletMapView({ 
  providerLocation, 
  ngoLocation, 
  providerName = 'Food Provider', 
  height = '240px' 
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    const pLat = providerLocation?.lat || 12.9716;
    const pLng = providerLocation?.lng || 77.6412;

    // Destroy existing instance if any
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    // Initialize Map
    const map = L.map(mapContainerRef.current, {
      zoomControl: false,
      attributionControl: false
    }).setView([pLat, pLng], 14);

    mapInstanceRef.current = map;

    // Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
    }).addTo(map);

    // Add Provider marker
    const providerIcon = L.divIcon({
      className: 'custom-pin-provider',
      html: `<div style="background-color: #059669; color: white; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 16px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.2); border: 2px solid white;">🍲</div>`,
      iconSize: [32, 32],
      iconAnchor: [16, 16],
    });

    const providerMarker = L.marker([pLat, pLng], { icon: providerIcon })
      .addTo(map)
      .bindPopup(`<strong>${providerName}</strong><br/>Pickup Point: ${providerLocation?.address || 'Pickup'}`)
      .openPopup();

    // If NGO location exists, also plot NGO position and draw line
    if (ngoLocation?.lat && ngoLocation?.lng) {
      const ngoIcon = L.divIcon({
        className: 'custom-pin-ngo',
        html: `<div style="background-color: #0d9488; color: white; width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 15px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.2); border: 2px solid white;">🏢</div>`,
        iconSize: [30, 30],
        iconAnchor: [15, 15],
      });

      L.marker([ngoLocation.lat, ngoLocation.lng], { icon: ngoIcon })
        .addTo(map)
        .bindPopup(`<strong>Your NGO Base</strong>`);

      // Fit bounds to show both
      const bounds = L.latLngBounds([
        [pLat, pLng],
        [ngoLocation.lat, ngoLocation.lng]
      ]);
      map.fitBounds(bounds, { padding: [40, 40] });

      // Draw connecting dashed line
      L.polyline([[pLat, pLng], [ngoLocation.lat, ngoLocation.lng]], {
        color: '#059669',
        weight: 3,
        dashArray: '6, 6',
        opacity: 0.8
      }).addTo(map);
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [providerLocation, ngoLocation, providerName]);

  return (
    <div 
      ref={mapContainerRef} 
      style={{ height, width: '100%' }} 
      className="rounded-2xl border border-slate-200 overflow-hidden shadow-inner"
    />
  );
}
