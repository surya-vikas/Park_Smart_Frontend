import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Navigation, Star, Clock } from 'lucide-react';

const DEFAULT_ICON = L.icon({
  iconUrl:
    'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl:
    'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const FitToBounds = ({ points }) => {
  const map = useMap();
  useEffect(() => {
    if (!points?.length) return;
    if (points.length === 1) {
      map.setView([points[0].latitude, points[0].longitude], 15);
      return;
    }
    map.fitBounds(
      points.map((p) => [p.latitude, p.longitude]),
      { padding: [40, 40] }
    );
  }, [points, map]);
  return null;
};

export const ParkingMap = ({
  lots = [],
  center = [17.3871, 78.4911],
  zoom = 12,
  onSelect,
  selectedId,
}) => {
  return (
    <MapContainer center={center} zoom={zoom} className="h-full w-full">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <FitToBounds points={lots} />
      {lots.map((lot) => (
        <Marker
          key={lot._id}
          position={[lot.latitude, lot.longitude]}
          icon={DEFAULT_ICON}
          eventHandlers={{ click: () => onSelect && onSelect(lot) }}
        >
          <Popup>
            <div className="w-52">
              <p className="font-semibold text-slate-900">{lot.name}</p>
              <div className="mt-1 flex items-center gap-3 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1">
                  <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                  {lot.rating || 'New'}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  ₹{lot.pricePerHour}/hr
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                {lot.availableSlots} slots available
              </p>
              <a
                className="mt-2 flex items-center justify-center gap-1 rounded-lg bg-brand-600 px-2 py-1.5 text-xs font-semibold text-white"
                href={`https://www.google.com/maps/dir/?api=1&destination=${lot.latitude},${lot.longitude}`}
                target="_blank"
                rel="noreferrer"
              >
                <Navigation className="h-3 w-3" /> Navigate
              </a>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
};

export const openNavigation = (lot) => {
  window.open(
    `https://www.google.com/maps/dir/?api=1&destination=${lot.latitude},${lot.longitude}`,
    '_blank'
  );
};