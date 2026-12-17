import React, { useEffect, useMemo } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Circle,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Crosshair } from "lucide-react";

// Custom User Pin (Blue pulsing pin — Vite build mein kabhi break nahi hota)
const userPinIcon = L.divIcon({
  className: "custom-user-pin",
  html: `<div style="position:relative;width:22px;height:22px;">
    <span style="position:absolute;inset:-6px;border-radius:9999px;background:rgba(37,99,235,0.28);animation:ping 1.5s cubic-bezier(0,0,0.2,1) infinite;"></span>
    <span style="position:relative;display:block;width:22px;height:22px;border-radius:9999px;background:#2563eb;border:3px solid #ffffff;box-shadow:0 3px 10px rgba(0,0,0,0.3);"></span>
  </div>`,
  iconSize: [22, 22],
  iconAnchor: [11, 11],
});

// Custom Picker Shop Pin (Dameeto Orange)
const pickerPinIcon = L.divIcon({
  className: "custom-picker-pin",
  html: `<div style="width:28px;height:28px;border-radius:10px;background:#fe3d00;border:2.5px solid #ffffff;box-shadow:0 3px 10px rgba(254,61,0,0.45);display:flex;align-items:center;justify-content:center;color:white;font-weight:800;font-size:12px;">
    P
  </div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 14],
});

// Map center ko smooth move karne ke liye
function RecenterMap({ coords }) {
  const map = useMap();
  useEffect(() => {
    if (coords) {
      map.flyTo([coords.lat, coords.lng], Math.max(map.getZoom(), 13), {
        duration: 0.8,
      });
    }
  }, [coords, map]);
  return null;
}

// Map pe kahin bhi click/tap karke location pick karne ke liye
function MapClickHandler({ onMapLocationSelect }) {
  useMapEvents({
    click(e) {
      if (onMapLocationSelect) {
        onMapLocationSelect({
          lat: e.latlng.lat,
          lng: e.latlng.lng,
        });
      }
    },
  });
  return null;
}

export default function PickerMap({
  userCoords,
  pickers = [],
  radiusKm = 10,
  onSelectPicker,
  onMapLocationSelect,
}) {
  // Default center: Mumbai
  const defaultCenter = [19.1663, 72.8493];
  const center = userCoords ? [userCoords.lat, userCoords.lng] : defaultCenter;

  // User pin ko drag karke chhodne pe naya coordinate set karna
  const userMarkerEventHandlers = useMemo(
    () => ({
      dragend(e) {
        const marker = e.target;
        const pos = marker.getLatLng();
        if (onMapLocationSelect) {
          onMapLocationSelect({ lat: pos.lat, lng: pos.lng });
        }
      },
    }),
    [onMapLocationSelect]
  );

  return (
    <div className="mb-6">
      {/* Helpful Hint Strip */}
      <div className="flex items-center justify-between gap-2 mb-2 px-1">
        <span className="text-xs font-semibold text-neutral-700 flex items-center gap-1.5">
          <Crosshair className="w-3.5 h-3.5 text-[#fe3d00]" />
          Map pe zoom karke kahin bhi tap karo ya blue pin drag karo
        </span>
        {userCoords && (
          <span className="text-[11px] font-mono text-neutral-500 hidden sm:inline">
            {userCoords.lat.toFixed(4)}, {userCoords.lng.toFixed(4)}
          </span>
        )}
      </div>

      {/* Map Container */}
      <div className="w-full h-72 sm:h-80 rounded-3xl overflow-hidden border border-orange-200 shadow-sm relative z-10">
        <MapContainer
          center={center}
          zoom={12}
          scrollWheelZoom={true}
          className="w-full h-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <RecenterMap coords={userCoords} />
          <MapClickHandler onMapLocationSelect={onMapLocationSelect} />

          {/* User Selected Point + Radius Circle */}
          {userCoords && (
            <>
              <Marker
                position={[userCoords.lat, userCoords.lng]}
                icon={userPinIcon}
                draggable={true}
                eventHandlers={userMarkerEventHandlers}
              >
                <Popup>
                  <div className="text-xs font-semibold text-neutral-900">
                    Aapki Selected Location
                    <p className="text-[11px] font-normal text-neutral-500 mt-0.5">
                      Pin ko drag karke adjust kar sakte ho
                    </p>
                  </div>
                </Popup>
              </Marker>

              {radiusKm !== "all" && (
                <Circle
                  center={[userCoords.lat, userCoords.lng]}
                  radius={radiusKm * 1000}
                  pathOptions={{
                    color: "#fe3d00",
                    fillColor: "#fe3d00",
                    fillOpacity: 0.08,
                    weight: 1.5,
                    dashArray: "6 6",
                  }}
                />
              )}
            </>
          )}

          {/* All Pickers Markers */}
          {pickers.map((picker) => (
            <Marker
              key={picker.id}
              position={[picker.lat, picker.lng]}
              icon={pickerPinIcon}
              eventHandlers={{
                click: () => onSelectPicker && onSelectPicker(picker),
              }}
            >
              <Popup>
                <div className="text-xs space-y-1">
                  <p className="font-bold text-neutral-900">{picker.shopName}</p>
                  <p className="text-neutral-600">{picker.address}</p>
                  {picker.distKm !== undefined && (
                    <p className="font-bold text-[#fe3d00]">
                      {picker.distKm < 1
                        ? `${Math.round(picker.distKm * 1000)} m away`
                        : `${picker.distKm.toFixed(1)} km away`}
                    </p>
                  )}
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
}