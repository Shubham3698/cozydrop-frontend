import React, { useState, useMemo } from "react";
import {
  MapPin,
  Search,
  Clock,
  Phone,
  Copy,
  Check,
  Navigation,
  ShieldCheck,
  Loader2,
  RefreshCw,
  Package,
} from "lucide-react";
import PickerMap from "../components/PickerMap";

function calculateDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function formatDistance(km) {
  if (km < 1) return `${Math.round(km * 1000)} m`;
  return `${km.toFixed(1)} km`;
}

export default function Home({
  pickers = [],
  loading = false,
  fetchError = "",
  onRetry,
  onOpenRegister,
  onBookParcel,
}) {
  const [addressInput, setAddressInput] = useState("");
  const [userCoords, setUserCoords] = useState(null);
  const [activeLocationName, setActiveLocationName] = useState("");
  const [radiusKm, setRadiusKm] = useState(10);
  const [isSearching, setIsSearching] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [selectedPicker, setSelectedPicker] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  const handleAddressSearch = async (e) => {
    e.preventDefault();
    if (!addressInput.trim()) return;

    setIsSearching(true);
    setErrorMsg("");

    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          addressInput
        )}&countrycodes=in&limit=1`
      );
      const data = await res.json();

      if (data && data.length > 0) {
        const lat = parseFloat(data[0].lat);
        const lng = parseFloat(data[0].lon);
        setUserCoords({ lat, lng });
        setActiveLocationName(data[0].display_name.split(",").slice(0, 2).join(","));
      } else {
        setErrorMsg("Ye location nahi mili. Thoda clear area ya pincode daalo (jaise 'Malad West, Mumbai').");
      }
    } catch {
      setErrorMsg("Location search karne mein dikkat aayi. Internet check karo.");
    } finally {
      setIsSearching(false);
    }
  };

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      setErrorMsg("Aapke browser mein GPS location support nahi hai.");
      return;
    }

    setIsSearching(true);
    setErrorMsg("");

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setUserCoords({ lat: latitude, lng: longitude });
        setActiveLocationName("Your Current GPS Location");
        setAddressInput("");
        setIsSearching(false);
      },
      () => {
        setErrorMsg("Location permission deny ho gayi. Browser settings se allow karo ya address type karo.");
        setIsSearching(false);
      },
      { enableHighAccuracy: true }
    );
  };

  const sortedPickers = useMemo(() => {
    if (!userCoords) return pickers;

    return pickers
      .map((picker) => {
        const distKm = calculateDistanceKm(
          userCoords.lat,
          userCoords.lng,
          picker.lat,
          picker.lng
        );
        return { ...picker, distKm };
      })
      .filter((picker) => radiusKm === "all" || picker.distKm <= radiusKm)
      .sort((a, b) => a.distKm - b.distKm);
  }, [userCoords, radiusKm, pickers]);

  const handleCopyAddress = (picker) => {
    const formattedAddress = `C/O ${picker.shopName} (${picker.id}), ${picker.address}, Pincode - ${picker.pincode}`;
    navigator.clipboard.writeText(formattedAddress);
    setCopiedId(picker.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="min-h-screen bg-[#fff8f3] text-neutral-900 pb-20">
      {/* Main Content */}
      <main className="max-w-3xl mx-auto px-4 pt-6">
        {/* Search Box */}
        <section className="bg-white rounded-3xl p-5 sm:p-6 shadow-sm border border-orange-100 mb-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#fe3d00]">
              Find Nearby Pickers
            </span>
            <button
              type="button"
              onClick={handleDetectLocation}
              disabled={isSearching}
              className="flex items-center gap-1.5 text-xs font-semibold text-[#fe3d00] bg-orange-50 hover:bg-orange-100 px-3 py-1.5 rounded-full transition cursor-pointer disabled:opacity-50"
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>Use Current Location</span>
            </button>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold text-neutral-900 mb-1">
            Apne area ke nazdeeki pickers dhoondho
          </h2>
          <p className="text-sm text-neutral-500 mb-4">
            Apna area ya pincode daalo, ya current GPS choose karo — sabse paas wala picker upar dikhega.
          </p>

          <form onSubmit={handleAddressSearch} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="w-5 h-5 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={addressInput}
                onChange={(e) => setAddressInput(e.target.value)}
                placeholder="Ex: Malad West, Goregaon, 400064..."
                className="w-full pl-11 pr-4 py-3 rounded-2xl bg-[#fff8f3] border border-orange-200 focus:outline-none focus:ring-2 focus:ring-[#fe3d00]/30 focus:border-[#fe3d00] text-sm transition"
              />
            </div>
            <button
              type="submit"
              disabled={isSearching}
              className="px-5 py-3 rounded-2xl bg-[#fe3d00] hover:bg-[#e53700] text-white font-semibold text-sm transition cursor-pointer flex items-center gap-2 disabled:opacity-60"
            >
              {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : "Search"}
            </button>
          </form>

          {errorMsg && (
            <p className="mt-3 text-xs text-rose-600 bg-rose-50 px-3 py-2 rounded-xl">
              {errorMsg}
            </p>
          )}

          {userCoords && (
            <div className="mt-4 pt-3 border-t border-orange-100 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 text-xs text-neutral-600">
                <MapPin className="w-4 h-4 text-[#fe3d00] shrink-0" />
                <span>
                  Showing near: <strong className="text-neutral-900">{activeLocationName}</strong>
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                {[2, 5, 10, "all"].map((r) => (
                  <button
                    key={r}
                    onClick={() => setRadiusKm(r)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition cursor-pointer ${
                      radiusKm === r
                        ? "bg-neutral-900 text-white"
                        : "bg-orange-50 text-neutral-600 hover:bg-orange-100"
                    }`}
                  >
                    {r === "all" ? "All" : `${r} km`}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Live Map View */}
        <PickerMap
          userCoords={userCoords}
          pickers={sortedPickers}
          radiusKm={radiusKm}
          onSelectPicker={(picker) => setSelectedPicker(picker)}
        />

        {/* Results Header */}
        <div className="flex items-center justify-between mb-3 px-1">
          <h3 className="font-semibold text-sm text-neutral-700">
            {userCoords
              ? `Nearby Pickers (${sortedPickers.length})`
              : `All Registered Pickers (${sortedPickers.length})`}
          </h3>
          <span className="text-xs text-neutral-500">
            {userCoords ? "Sorted: Closest first" : "Location daalo distance dekhne ke liye"}
          </span>
        </div>

        {/* Loading / Error / Cards */}
        {loading ? (
          <div className="bg-white rounded-2xl p-10 text-center border border-orange-100 flex flex-col items-center gap-2">
            <Loader2 className="w-6 h-6 text-[#fe3d00] animate-spin" />
            <p className="text-sm text-neutral-500">Pickers load ho rahe hain...</p>
          </div>
        ) : fetchError ? (
          <div className="bg-white rounded-2xl p-8 text-center border border-rose-200">
            <p className="text-sm text-rose-600 font-medium">{fetchError}</p>
            <button
              onClick={onRetry}
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold bg-neutral-900 text-white px-4 py-2 rounded-xl cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Retry
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {sortedPickers.length === 0 ? (
              <div className="bg-white rounded-2xl p-8 text-center border border-orange-100">
                <p className="text-neutral-700 font-medium">
                  {userCoords
                    ? `${radiusKm} km ke andar koi picker nahi mila.`
                    : "Abhi koi picker registered nahi hai."}
                </p>
                {userCoords ? (
                  <button
                    onClick={() => setRadiusKm("all")}
                    className="mt-3 text-xs font-semibold text-[#fe3d00] underline cursor-pointer"
                  >
                    Saare pickers dekho (All)
                  </button>
                ) : (
                  <button
                    onClick={onOpenRegister}
                    className="mt-3 text-xs font-semibold text-[#fe3d00] underline cursor-pointer"
                  >
                    Pehla Picker register karo
                  </button>
                )}
              </div>
            ) : (
              sortedPickers.map((picker) => {
                const isSelected = selectedPicker?.id === picker.id;
                return (
                  <div
                    key={picker.id}
                    onClick={() => setSelectedPicker(isSelected ? null : picker)}
                    className={`bg-white rounded-2xl p-4 sm:p-5 border transition shadow-xs cursor-pointer ${
                      isSelected
                        ? "border-[#fe3d00] ring-2 ring-[#fe3d00]/15"
                        : "border-orange-100 hover:border-orange-300"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h4 className="font-bold text-base text-neutral-900">
                            {picker.shopName}
                          </h4>
                          {picker.verified && (
                            <ShieldCheck
                              className="w-4 h-4 text-emerald-600 shrink-0"
                              title="Verified Picker"
                            />
                          )}
                        </div>
                        <p className="text-xs text-neutral-500 mt-0.5">
                          Owner: {picker.ownerName} • ID: {picker.id}
                        </p>
                      </div>

                      <div className="flex flex-col items-end shrink-0">
                        {picker.distKm !== undefined && (
                          <span className="text-xs font-bold text-[#fe3d00] bg-orange-50 px-2.5 py-1 rounded-full">
                            {formatDistance(picker.distKm)} away
                          </span>
                        )}
                        <span
                          className={`text-[11px] font-medium mt-1 ${
                            picker.isOpen ? "text-emerald-600" : "text-rose-500"
                          }`}
                        >
                          {picker.isOpen ? "● Open Now" : "● Closed"}
                        </span>
                      </div>
                    </div>

                    {/* Details */}
                    <div className="mt-3 space-y-1.5 text-xs sm:text-sm text-neutral-600">
                      <div className="flex items-start gap-2">
                        <MapPin className="w-4 h-4 text-neutral-400 shrink-0 mt-0.5" />
                        <span>
                          {picker.address} ({picker.pincode})
                        </span>
                      </div>
                      <div className="flex items-center gap-4 flex-wrap pt-1">
                        <span className="flex items-center gap-1.5">
                          <Clock className="w-4 h-4 text-neutral-400" />
                          {picker.timings}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Phone className="w-4 h-4 text-neutral-400" />
                          {picker.phone}
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div
                      className="mt-4 pt-3 border-t border-neutral-100 flex items-center justify-between gap-2"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        onClick={() => onBookParcel(picker)}
                        className="flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-semibold bg-[#fe3d00] hover:bg-[#e53700] text-white transition cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <Package className="w-4 h-4" />
                        <span>Book Cozy Parcel</span>
                      </button>

                      <button
                        onClick={() => handleCopyAddress(picker)}
                        className="py-2.5 px-3.5 rounded-xl text-xs sm:text-sm font-medium bg-orange-50 hover:bg-orange-100 text-neutral-800 transition cursor-pointer flex items-center gap-1.5"
                      >
                        {copiedId === picker.id ? (
                          <>
                            <Check className="w-4 h-4 text-emerald-600" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4 text-[#fe3d00]" />
                            <span>Copy Address</span>
                          </>
                        )}
                      </button>
                    </div>

                    {isSelected && (
                      <div
                        className="mt-3 p-3 rounded-xl bg-orange-50/70 border border-orange-200 text-xs text-neutral-700"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <p className="font-semibold text-neutral-900 mb-1">
                          Quick C/O Address:
                        </p>
                        <p className="font-mono text-[11px] bg-white p-2 rounded-lg border border-orange-100 select-all">
                          C/O {picker.shopName} ({picker.id}), {picker.address}, {picker.pincode}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}
      </main>
    </div>
  );
}