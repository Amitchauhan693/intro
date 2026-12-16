import { useEffect, useMemo, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix default Leaflet icon paths under Vite.
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
L.Icon.Default.mergeOptions({ iconUrl: markerIcon, iconRetinaUrl: markerIcon2x, shadowUrl: markerShadow });

function truckIcon(status, selected) {
  const cls = `tt-truck-marker ${String(status || 'offline').toLowerCase().replace(/\s+/g, '')}${selected ? ' selected' : ''}`;
  return L.divIcon({
    className: '',
    html: `<div class="${cls}"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="4" width="13" height="11" rx="1"/><path d="M14 9h4l3 3v3h-7z"/><circle cx="6" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/></svg></div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 17],
    popupAnchor: [0, -16],
  });
}

function FitBounds({ points, focus }) {
  const map = useMap();
  const first = useRef(true);
  useEffect(() => {
    if (focus && focus.latitude != null && focus.longitude != null) {
      map.setView([Number(focus.latitude), Number(focus.longitude)], Math.max(map.getZoom(), 10), { animate: true });
      return undefined;
    }
    if (first.current && points.length > 1) {
      first.current = false;
      const bounds = L.latLngBounds(points.map((p) => [Number(p.latitude), Number(p.longitude)]));
      if (bounds.isValid()) map.fitBounds(bounds.pad(0.15));
    }
    return undefined;
  }, [focus, points, map]);
  return null;
}

export default function MapView({ positions = [], trucksById = {}, selectedTruckId, onSelect, history = [], height = 460 }) {
  const valid = useMemo(() => positions.filter((p) => p.latitude != null && p.longitude != null && !Number.isNaN(Number(p.latitude))), [positions]);
  const center = valid.length ? [Number(valid[0].latitude), Number(valid[0].longitude)] : [20.5937, 78.9629];
  const focus = valid.find((p) => p.truck_id === selectedTruckId) || null;
  const historyLine = history.filter((h) => h.latitude != null).map((h) => [Number(h.latitude), Number(h.longitude)]).reverse();

  return (
    <div className="tt-map-wrap" style={{ height }}>
      <MapContainer center={center} zoom={valid.length ? 7 : 5} style={{ height: '100%', width: '100%' }} scrollWheelZoom>
        <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <FitBounds points={valid} focus={focus} />
        {historyLine.length > 1 && <Polyline positions={historyLine} pathOptions={{ color: '#0071e3', weight: 3, opacity: 0.85 }} />}
        {valid.map((p) => {
          const truck = trucksById[p.truck_id];
          const status = truck?.status || 'Offline';
          return (
            <Marker key={`${p.truck_id}-${p.id || p.recorded_at}`} position={[Number(p.latitude), Number(p.longitude)]} icon={truckIcon(status, p.truck_id === selectedTruckId)} eventHandlers={{ click: () => onSelect?.(p.truck_id) }}>
              <Popup>
                <div style={{ minWidth: 190 }}>
                  <div style={{ fontWeight: 800 }}>{truck?.registration_number || 'Unknown truck'}</div>
                  <div>{truck?.name || ''}</div>
                  <div>Status: <strong>{status}</strong></div>
                  <div>Speed: {p.speed != null ? `${p.speed} km/h` : '—'}</div>
                  <div>Lat/Lng: {Number(p.latitude).toFixed(5)}, {Number(p.longitude).toFixed(5)}</div>
                  <div style={{ color: '#6b7a90', fontSize: 12 }}>Updated: {new Date(p.recorded_at).toLocaleString()}</div>
                  {p.simulated && <div style={{ color: '#664d03', fontWeight: 700, fontSize: 12 }}>Simulated demo position</div>}
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
