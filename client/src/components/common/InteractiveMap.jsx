import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import ErrorBoundary from './ErrorBoundary';
import { formatINR } from '../../utils/currency';

// Fix default Leaflet icon paths in React bundle
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

function MapFocusController({ destinations, focusedCity, markerRefs }) {
  const map = useMap();

  useEffect(() => {
    if (!focusedCity || destinations.length === 0) return;
    const needle = String(focusedCity).toLowerCase().trim();
    const match = destinations.find((d) => {
      const name = String(d.name || '').toLowerCase();
      const state = String(d.country_state || '').toLowerCase();
      return name.includes(needle) || needle.includes(name) || state.includes(needle);
    });

    if (match && match.latitude && match.longitude) {
      map.flyTo([Number(match.latitude), Number(match.longitude)], 8, { duration: 1.0 });
      const timer = setTimeout(() => {
        const marker = markerRefs.current[match.id];
        if (marker && typeof marker.openPopup === 'function') {
          marker.openPopup();
        }
      }, 650);
      return () => clearTimeout(timer);
    }
  }, [focusedCity, destinations, map, markerRefs]);

  return null;
}

function MapInner({ destinations, height, zoom, center, focusedCity }) {
  const markerRefs = useRef({});
  const validLocations = destinations.filter((d) => d.latitude && d.longitude);

  const mapCenter =
    validLocations.length > 0
      ? [Number(validLocations[0].latitude), Number(validLocations[0].longitude)]
      : center;

  return (
    <div
      className="no-print w-full rounded-[20px] overflow-hidden border border-hairline z-10 relative"
      style={{ height }}
    >
      <MapContainer
        center={mapCenter}
        zoom={zoom}
        scrollWheelZoom={false}
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapFocusController
          destinations={validLocations}
          focusedCity={focusedCity}
          markerRefs={markerRefs}
        />

        {validLocations.map((loc) => (
          <Marker
            key={loc.id}
            position={[Number(loc.latitude), Number(loc.longitude)]}
            ref={(el) => {
              if (el) markerRefs.current[loc.id] = el;
            }}
          >
            <Popup>
              <div className="p-1 max-w-[210px] space-y-1">
                {loc.image_url && (
                  <img
                    src={loc.image_url}
                    alt={loc.name}
                    className="w-full h-24 object-cover rounded-xl mb-1"
                  />
                )}
                <h4 className="font-semibold text-sm text-ink m-0">{loc.name}</h4>
                <p className="text-[11px] text-stone-muted m-0">{loc.country_state}</p>
                <p className="text-xs font-bold text-pine m-0">
                  Avg budget: {formatINR(loc.estimated_budget)}
                </p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}

export default function InteractiveMap({
  destinations = [],
  height = '400px',
  zoom = 5,
  center = [20.5937, 78.9629],
  focusedCity = '',
}) {
  const [retryKey, setRetryKey] = useState(0);

  return (
    <ErrorBoundary
      variant="map"
      height={height}
      onRetry={() => setRetryKey((k) => k + 1)}
    >
      <MapInner
        key={retryKey}
        destinations={destinations}
        height={height}
        zoom={zoom}
        center={center}
        focusedCity={focusedCity}
      />
    </ErrorBoundary>
  );
}
