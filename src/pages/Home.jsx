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
  Truck,
  ArrowDown,
  Store,
  Sparkles,
  CheckCircle2,
  Briefcase,
  PhoneOff,
  Radio,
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

// Real-life Scenario Cards
const SCENARIOS = [
  {
    tag: "Office & College",
    title: "Ghar pe koi nahi hai?",
    desc: "Delivery missed hone ka tension khatam. Aapka parcel nazdeeki verified shop pe safe rahega, shaam ko aaram se le lo.",
    img: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=800&q=80",
    icon: Briefcase,
  },
  {
    tag: "Zero Irritation",
    title: "Delivery boy ke 10 calls?",
    desc: "Meeting ya neend mein baar-baar address samjhane ki zaroorat nahi. Seedha local picker hub pe drop hoga.",
    img: "https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?auto=format&fit=crop&w=800&q=80",
    icon: PhoneOff,
  },
  {
    tag: "ProShip Cargo",
    title: "Pan-India Express Dispatch",
    desc: "Dukaan, brand ya personal parcels — fast pickup, live tracking aur reliable multi-city cargo network.",
    img: "https://images.unsplash.com/photo-1519003722824-194d4455a60c?auto=format&fit=crop&w=800&q=80",
    icon: Truck,
  },
];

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
  const [copiedMapId, setCopiedMapId] = useState(null);

  const scrollToCozyDrop = () => {
    const el = document.getElementById("cozydrop-finder");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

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
        setErrorMsg(
          "Ye location nahi mili. Thoda clear area ya pincode daalo (jaise 'Malad West, Mumbai')."
        );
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
        setErrorMsg(
          "Location permission deny ho gayi. Browser settings se allow karo ya address type karo."
        );
        setIsSearching(false);
      },
      { enableHighAccuracy: true }
    );
  };

  // Map pe tap ya blue pin drag karke location set karne ka function
  const handleMapLocationSelect = async (coords) => {
    setUserCoords(coords);
    setErrorMsg("");
    setActiveLocationName(
      `Pinned (${coords.lat.toFixed(3)}, ${coords.lng.toFixed(3)})`
    );

    // Background mein area ka naam fetch kar lo (Reverse Geocoding)
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${coords.lat}&lon=${coords.lng}`
      );
      const data = await res.json();
      if (data?.address) {
        const area =
          data.address.suburb ||
          data.address.neighbourhood ||
          data.address.road ||
          data.address.city ||
          "Pinned Location";
        const city = data.address.city || data.address.state_district || "";
        setActiveLocationName(city ? `${area}, ${city}` : area);
      }
    } catch {
      // Agar reverse geocode fail ho toh coordinates wala naam already set hai
    }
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

  // Google Maps link copy karne ke liye
  const handleCopyMapLink = (picker) => {
    const mapUrl = `https://www.google.com/maps?q=${picker.lat},${picker.lng}`;
    navigator.clipboard.writeText(mapUrl);
    setCopiedMapId(picker.id);
    setTimeout(() => setCopiedMapId(null), 2000);
  };

  // Seedha WhatsApp pe shop details + Map link share karne ke liye
  const handleShareWhatsApp = (picker) => {
    const mapUrl = `https://www.google.com/maps?q=${picker.lat},${picker.lng}`;
    const text = `📍 *${picker.shopName}* (CozyDrop Picker: ${picker.id})\n🏠 ${picker.address}, ${picker.pincode}\n🗺️ Live Map Location: ${mapUrl}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
  };

  return (
    <div className="min-h-screen bg-[#fff8f3] text-neutral-900 pb-20 overflow-x-hidden">
      {/* Custom Smooth Keyframe Animations */}
      <style>{`
        @keyframes floatY {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        @keyframes floatSlow {
          0%, 100% { transform: translateY(0px) translateX(0px); }
          50% { transform: translateY(8px) translateX(5px); }
        }
        @keyframes progressFlow {
          0% { width: 22%; }
          50% { width: 82%; }
          100% { width: 22%; }
        }
        .animate-float { animation: floatY 4.5s ease-in-out infinite; }
        .animate-float-slow { animation: floatSlow 6s ease-in-out infinite; }
        .animate-progress-flow { animation: progressFlow 5s ease-in-out infinite; }
      `}</style>

      {/* =========================================
          1. DAMEETO PROSHIP — ALIVE CARGO HERO
         ========================================= */}
      <section className="bg-neutral-950 text-white relative overflow-hidden">
        {/* Glowing Abstract Shapes */}
        <div className="absolute -top-24 -left-24 w-80 h-80 bg-[#fe3d00]/25 rounded-full blur-3xl pointer-events-none animate-pulse" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-orange-500/15 rounded-full blur-3xl pointer-events-none" />
        <div
          className="absolute inset-0 opacity-[0.08] pointer-events-none"
          style={{
            backgroundImage: "radial-gradient(#ffffff 1px, transparent 1px)",
            backgroundSize: "26px 26px",
          }}
        />

        <div className="max-w-5xl mx-auto px-4 pt-10 pb-14 sm:pt-14 sm:pb-16 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* LEFT: Brand Copy & CTAs */}
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-[11px] font-bold tracking-wider uppercase text-orange-300 mb-5">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#fe3d00] opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#fe3d00]"></span>
                </span>
                <span>Dameeto ProShip • Live Logistics Network</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.12]">
                Smart Courier, Cargo &{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#fe3d00] to-amber-400">
                  Cozy Last-Mile
                </span>{" "}
                Delivery.
              </h1>

              <p className="text-sm sm:text-base text-neutral-400 mt-4 max-w-xl leading-relaxed">
                Pan-India cargo dispatch se lekar aapke mohalle ke trusted local picker tak — Dameeto ProShip banata hai har delivery ko fast, live-tracked aur zero-stress.
              </p>

              {/* Hero CTAs */}
              <div className="flex flex-wrap items-center gap-3 mt-7">
                <button
                  onClick={scrollToCozyDrop}
                  className="px-5 py-3.5 rounded-2xl bg-[#fe3d00] hover:bg-[#e53700] text-white font-semibold text-sm transition cursor-pointer flex items-center gap-2 shadow-lg shadow-[#fe3d00]/30"
                >
                  <span>Explore CozyDrop</span>
                  <ArrowDown className="w-4 h-4 animate-bounce" />
                </button>

                <button
                  onClick={onOpenRegister}
                  className="px-5 py-3.5 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold text-sm transition cursor-pointer flex items-center gap-2"
                >
                  <Store className="w-4 h-4 text-orange-300" />
                  <span>Join as Local Picker</span>
                </button>
              </div>

              {/* Live Metrics Strip */}
              <div className="grid grid-cols-3 gap-4 mt-8 pt-6 border-t border-white/10 max-w-md">
                <div>
                  <p className="text-xl sm:text-2xl font-extrabold text-white">
                    {pickers.length > 0 ? `${pickers.length}+` : "50+"}
                  </p>
                  <p className="text-[11px] text-neutral-400">Active Local Hubs</p>
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-extrabold text-[#fe3d00]">4-Digit</p>
                  <p className="text-[11px] text-neutral-400">OTP Safe Handover</p>
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-extrabold text-emerald-400">Zero</p>
                  <p className="text-[11px] text-neutral-400">Missed Deliveries</p>
                </div>
              </div>
            </div>

            {/* RIGHT: Alive Visual Stage + Floating Live Cards */}
            <div className="lg:col-span-5 relative">
              <div className="relative rounded-3xl overflow-hidden border border-white/15 shadow-2xl bg-neutral-900">
                <img
                  src="https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=900&q=80"
                  alt="Dameeto ProShip Logistics"
                  className="w-full h-72 sm:h-80 object-cover opacity-80"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/30 to-transparent" />

                {/* Floating Card 1: Live Working Progress */}
                <div className="absolute top-4 left-4 right-4 sm:right-auto sm:w-64 bg-neutral-950/85 backdrop-blur-md border border-white/15 rounded-2xl p-3.5 shadow-xl animate-float">
                  <div className="flex items-center justify-between text-[11px] mb-2">
                    <span className="font-bold text-white flex items-center gap-1.5">
                      <Radio className="w-3.5 h-3.5 text-[#fe3d00] animate-pulse" />
                      Live Dispatch #DP-402
                    </span>
                    <span className="text-emerald-400 font-semibold">In Transit</span>
                  </div>
                  <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-[#fe3d00] to-amber-400 rounded-full animate-progress-flow" />
                  </div>
                  <p className="text-[10px] text-neutral-400 mt-1.5">
                    Heading to Malad West CozyDrop Hub • ETA 18 mins
                  </p>
                </div>

                {/* Floating Card 2: OTP Handover Verified */}
                <div className="absolute bottom-4 right-4 left-4 sm:left-auto sm:w-60 bg-white/95 backdrop-blur-md text-neutral-900 rounded-2xl p-3.5 shadow-xl border border-orange-100 animate-float-slow">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-extrabold text-neutral-900">
                        Safe at Local Picker
                      </p>
                      <p className="text-[11px] text-neutral-500">
                        OTP Ready • Pick at 7:30 PM
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================
          2. REAL-WORLD SCENARIOS (VISUAL CARDS)
         ========================================= */}
      <section className="max-w-5xl mx-auto px-4 pt-10">
        <div className="text-center max-w-xl mx-auto mb-7">
          <span className="text-xs font-bold uppercase tracking-wider text-[#fe3d00]">
            Built for Real Life
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 mt-1">
            Har Delivery Situation ka Smart Solution
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {SCENARIOS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="group bg-white rounded-3xl overflow-hidden border border-orange-100 shadow-xs hover:shadow-md hover:-translate-y-1 transition-all duration-300"
              >
                <div className="relative h-44 overflow-hidden">
                  <img
                    src={item.img}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                  <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 text-[11px] font-bold bg-white/95 text-neutral-900 px-2.5 py-1 rounded-full shadow-xs">
                    <Icon className="w-3.5 h-3.5 text-[#fe3d00]" />
                    {item.tag}
                  </span>
                </div>
                <div className="p-5">
                  <h3 className="font-bold text-base text-neutral-900">{item.title}</h3>
                  <p className="text-xs text-neutral-600 mt-1.5 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* =========================================
          3. INTRODUCING COZYDROP (LIVE FLOW BRIDGE)
         ========================================= */}
      <section className="max-w-3xl mx-auto px-4 pt-10 pb-2">
        <div className="relative bg-gradient-to-br from-orange-50 via-white to-amber-50/60 rounded-3xl p-6 border border-orange-200 shadow-xs overflow-hidden">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#fe3d00] bg-white px-3 py-1 rounded-full border border-orange-200 mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Introducing CozyDrop by ProShip</span>
          </div>

          <h2 className="text-xl sm:text-2xl font-extrabold text-neutral-900">
            Find Your Nearest Trusted Picker
          </h2>
          <p className="text-sm text-neutral-600 mt-1.5 leading-relaxed">
            Apne area ke bharosemand local shop pe parcel drop karwao — aur jab free ho tab khud le jao ya shaam ko ghar mangwa lo.
          </p>

          {/* Animated Working Progress Steps */}
          <div className="mt-6 pt-5 border-t border-orange-100">
            <div className="relative grid grid-cols-3 gap-2 text-center">
              {/* Connecting Animated Bar */}
              <div className="hidden sm:block absolute top-4 left-[16%] right-[16%] h-1 bg-orange-100 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-[#fe3d00] to-emerald-500 animate-progress-flow rounded-full" />
              </div>

              <div className="relative z-10">
                <span className="inline-flex w-8 h-8 rounded-full bg-[#fe3d00] text-white text-xs font-bold items-center justify-center mb-1.5 shadow-sm ring-4 ring-white">
                  1
                </span>
                <p className="text-xs font-bold text-neutral-900">Select Picker</p>
                <p className="text-[11px] text-neutral-500 hidden sm:block">
                  Sabse nazdeeki shop chuno
                </p>
              </div>

              <div className="relative z-10">
                <span className="inline-flex w-8 h-8 rounded-full bg-neutral-900 text-white text-xs font-bold items-center justify-center mb-1.5 shadow-sm ring-4 ring-white">
                  2
                </span>
                <p className="text-xs font-bold text-neutral-900">Safe Drop</p>
                <p className="text-[11px] text-neutral-500 hidden sm:block">
                  C/O address pe order karo
                </p>
              </div>

              <div className="relative z-10">
                <span className="inline-flex w-8 h-8 rounded-full bg-emerald-600 text-white text-xs font-bold items-center justify-center mb-1.5 shadow-sm ring-4 ring-white">
                  3
                </span>
                <p className="text-xs font-bold text-neutral-900">Cozy Handover</p>
                <p className="text-[11px] text-neutral-500 hidden sm:block">
                  4-digit OTP dikhao, parcel lo
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================
          4. COZYDROP LIVE PICKER FINDER & MAP
         ========================================= */}
      <main id="cozydrop-finder" className="max-w-3xl mx-auto px-4 pt-6">
        {/* Search Box */}
        <section className="bg-white rounded-3xl p-5 sm:p-6 shadow-sm border border-orange-100 mb-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#fe3d00] flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              CozyDrop Live Search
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

          <h3 className="text-lg sm:text-xl font-bold text-neutral-900 mb-1">
            Apne area ke nazdeeki pickers dhoondho
          </h3>
          <p className="text-xs sm:text-sm text-neutral-500 mb-4">
            Area ya pincode daalo, GPS choose karo, ya neeche map pe tap karke apna exact point select karo.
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

        {/* Live Map View (Tap-to-Pin + Draggable Blue Pin) */}
        <PickerMap
          userCoords={userCoords}
          pickers={sortedPickers}
          radiusKm={radiusKm}
          onSelectPicker={(picker) => setSelectedPicker(picker)}
          onMapLocationSelect={handleMapLocationSelect}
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
                        className="mt-3 p-3.5 rounded-xl bg-orange-50/70 border border-orange-200 text-xs text-neutral-700 space-y-3"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div>
                          <p className="font-semibold text-neutral-900 mb-1">
                            Quick C/O Address:
                          </p>
                          <p className="font-mono text-[11px] bg-white p-2 rounded-lg border border-orange-100 select-all">
                            C/O {picker.shopName} ({picker.id}), {picker.address}, {picker.pincode}
                          </p>
                        </div>

                        {/* Map Share & Copy Buttons */}
                        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-orange-200/70">
                          <button
                            onClick={() => handleShareWhatsApp(picker)}
                            className="flex-1 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition cursor-pointer flex items-center justify-center gap-1.5"
                          >
                            <Navigation className="w-3.5 h-3.5" />
                            <span>Share on WhatsApp</span>
                          </button>

                          <button
                            onClick={() => handleCopyMapLink(picker)}
                            className="py-2 px-3 rounded-xl bg-white hover:bg-orange-100 text-neutral-800 border border-orange-200 font-semibold text-xs transition cursor-pointer flex items-center justify-center gap-1.5"
                          >
                            {copiedMapId === picker.id ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                                <span>Map Link Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5 text-[#fe3d00]" />
                                <span>Copy Map Link</span>
                              </>
                            )}
                          </button>

                          <a
                            href={`https://www.google.com/maps?q=${picker.lat},${picker.lng}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="py-2 px-3 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white font-semibold text-xs transition flex items-center justify-center gap-1.5"
                          >
                            <MapPin className="w-3.5 h-3.5 text-[#fe3d00]" />
                            <span>Open Map</span>
                          </a>
                        </div>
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