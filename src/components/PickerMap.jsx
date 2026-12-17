import React, { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// User ki location ke liye Blue Dot icon
const userIcon = L.divIcon({
  className: "custom-user-pin",
  html: `<div style="width:18px;height:18px;background:#2563eb;border:3px solid white;border-radius:50%;box-shadow:0 0 10px rgba(37,99,235,0.6);"></div>`,
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

// Pickers ke liye Orange Shop Pin icon
const pickerIcon = L.divIcon({
  className: "custom-picker-pin",
  html: `<div style="width:28px;height:28px;background:#fe3d00;border:2.5px solid white;border-radius:50% 50% 50% 0;transform:rotate(-45deg);box-shadow:0 2px 6px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;">
    <div style="width:8px;height:8px;background:white;border-radius:50%;"></div>
  </div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 28],
  popupAnchor: [0, -28],
});

// Jab userCoords change ho, toh map ko wahan smoothly move karne ke liye
function RecenterMap({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.flyTo([center.lat, center.lng], 14, { duration: 1.2 });
    }
  }, [center, map]);
  return null;
}

export default function PickerMap({ userCoords, pickers, radiusKm, onSelectPicker }) {
  // Default Mumbai center agar abhi tak location select nahi ki hai
  const defaultCenter = [19.1663, 72.8493];
  const centerPos = userCoords ? [userCoords.lat, userCoords.lng] : defaultCenter;

  return (
    <div className="w-full h-72 sm:h-80 rounded-3xl overflow-hidden border border-orange-200 shadow-sm mb-6 relative z-0">
      <MapContainer
        center={centerPos}
        zoom={12}
        scrollWheelZoom={true}
        className="w-full h-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {userCoords && <RecenterMap center={userCoords} />}

        {/* User ki Current / Searched Location + Radius Circle */}
        {userCoords && (
          <>
            <Marker position={[userCoords.lat, userCoords.lng]} icon={userIcon}>
              <Popup>
                <div className="text-xs font-semibold text-blue-600">
                  Aap yahan ho (Selected Location)
                </div>
              </Popup>
            </Marker>

            {radiusKm !== "all" && (
              <Circle
                center={[userCoords.lat, userCoords.lng]}
                radius={radiusKm * 1000} // meters mein
                pathOptions={{
                  color: "#fe3d00",
                  fillColor: "#fe3d00",
                  fillOpacity: 0.08,
                  weight: 1.5,
                }}
              />
            )}
          </>
        )}

        {/* Saare Nearby Pickers ke Pins */}
        {pickers.map((picker) => (
          <Marker
            key={picker.id}
            position={[picker.lat, picker.lng]}
            icon={pickerIcon}
          >
            <Popup>
              <div className="text-xs space-y-1 min-w-[160px]">
                <p className="font-bold text-neutral-900">{picker.shopName}</p>
                <p className="text-neutral-600">{picker.address}</p>
                {picker.distKm !== undefined && (
                  <p className="font-semibold text-[#fe3d00]">
                    {picker.distKm < 1
                      ? `${Math.round(picker.distKm * 1000)} m away`
                      : `${picker.distKm.toFixed(1)} km away`}
                  </p>
                )}
                <button
                  onClick={() => onSelectPicker(picker)}
                  className="mt-1.5 w-full bg-[#fe3d00] text-white py-1 px-2 rounded-lg font-medium cursor-pointer"
                >
                  Select Picker
                </button>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}