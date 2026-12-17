import React, { useState, useEffect } from "react";
import {
  Package,
  Search,
  ShieldCheck,
  Store,
  Footprints,
  Zap,
  Clock,
  Loader2,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";

const STATUS_LABELS = {
  expected: { text: "Expected at Picker", color: "bg-amber-50 text-amber-700 border-amber-200" },
  arrived_at_picker: { text: "Arrived at Shop", color: "bg-blue-50 text-blue-700 border-blue-200" },
  out_for_delivery: { text: "Out for Home Drop", color: "bg-purple-50 text-purple-700 border-purple-200" },
  delivered: { text: "Delivered", color: "bg-emerald-50 text-emerald-700 border-emerald-200" },
};

const PREF_OPTIONS = [
  { id: "self_pickup", label: "Self Pickup (₹15)", icon: Footprints },
  { id: "send_now", label: "Send Now (₹25)", icon: Zap },
  { id: "evening_slot", label: "After 7 PM (₹25)", icon: Clock },
];

export default function MyParcels({ apiBaseUrl, onBack }) {
  const [phone, setPhone] = useState(() => localStorage.getItem("cozydrop_user_phone") || "");
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [searched, setSearched] = useState(false);

  const fetchParcels = async (phoneNumber) => {
    const cleanPhone = phoneNumber.trim();
    if (!cleanPhone) return;

    setLoading(true);
    setErrorMsg("");
    setSearched(true);
    localStorage.setItem("cozydrop_user_phone", cleanPhone);

    try {
      const res = await fetch(
        `${apiBaseUrl}/api/parcels/customer/${encodeURIComponent(cleanPhone)}`
      );
      const data = await res.json();

      if (data.success && Array.isArray(data.parcels)) {
        setParcels(data.parcels);
      } else {
        setErrorMsg("Parcels load nahi ho paye.");
      }
    } catch {
      setErrorMsg("Server se connect nahi ho pa raha.");
    } finally {
      setLoading(false);
    }
  };

  // Agar phone pehle se saved hai toh page khulte hi auto-fetch ho jaye
  useEffect(() => {
    if (phone) {
      fetchParcels(phone);
    }
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchParcels(phone);
  };

  // Live mood / preference update karne ka function
  const handleUpdatePreference = async (parcelId, newPref) => {
    setUpdatingId(parcelId);
    try {
      const res = await fetch(`${apiBaseUrl}/api/parcels/${parcelId}/update`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deliveryPreference: newPref }),
      });
      const data = await res.json();

      if (data.success && data.parcel) {
        setParcels((prev) =>
          prev.map((p) => (p._id === parcelId ? data.parcel : p))
        );
      }
    } catch {
      alert("Preference update nahi ho payi. Dobara try karo.");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#fff8f3] text-neutral-900 pb-20">
      <main className="max-w-3xl mx-auto px-4 pt-6 space-y-6">
        {/* Search by Phone Card */}
        <section className="bg-white rounded-3xl p-5 sm:p-6 shadow-sm border border-orange-100">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#fe3d00]">
              Live Tracking & Mood Control
            </span>
            {searched && (
              <button
                onClick={() => fetchParcels(phone)}
                className="text-xs font-medium text-neutral-500 hover:text-[#fe3d00] flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Refresh
              </button>
            )}
          </div>

          <h2 className="text-xl font-bold text-neutral-900 mb-1">My Cozy Parcels</h2>
          <p className="text-sm text-neutral-500 mb-4">
            Apna mobile number daalo jisse booking ki thi — saare parcels, OTP aur delivery mood yahin se control honge.
          </p>

          <form onSubmit={handleSearchSubmit} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Ex: +91 98200 XXXXX ya 98200XXXXX"
                className="w-full pl-10 pr-4 py-3 rounded-2xl bg-[#fff8f3] border border-orange-200 focus:outline-none focus:border-[#fe3d00] text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-3 rounded-2xl bg-[#fe3d00] hover:bg-[#e53700] text-white font-semibold text-sm transition cursor-pointer flex items-center gap-2 disabled:opacity-60"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Track"}
            </button>
          </form>

          {errorMsg && (
            <p className="mt-3 text-xs text-rose-600 bg-rose-50 px-3 py-2 rounded-xl">
              {errorMsg}
            </p>
          )}
        </section>

        {/* Parcels List */}
        {loading ? (
          <div className="bg-white rounded-2xl p-10 text-center border border-orange-100 flex flex-col items-center gap-2">
            <Loader2 className="w-6 h-6 text-[#fe3d00] animate-spin" />
            <p className="text-sm text-neutral-500">Aapke parcels dhoondh rahe hain...</p>
          </div>
        ) : searched && parcels.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center border border-orange-100 space-y-2">
            <Package className="w-8 h-8 text-neutral-300 mx-auto" />
            <p className="font-semibold text-neutral-800">Is number pe koi parcel nahi mila.</p>
            <p className="text-xs text-neutral-500">
              Booking ke waqt jo exact number daala tha wahi try karo, ya naya parcel book karo.
            </p>
            <button
              onClick={onBack}
              className="mt-2 inline-block px-4 py-2 rounded-xl bg-neutral-900 text-white text-xs font-semibold cursor-pointer"
            >
              Find Nearby Pickers
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {parcels.map((parcel) => {
              const statusInfo = STATUS_LABELS[parcel.status] || STATUS_LABELS.expected;
              const isDelivered = parcel.status === "delivered";

              return (
                <div
                  key={parcel._id}
                  className="bg-white rounded-2xl p-5 border border-orange-100 shadow-xs space-y-4"
                >
                  {/* Top Row: Code, Platform & Status */}
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-base text-neutral-900">
                          {parcel.parcelCode}
                        </span>
                        <span className="text-[11px] font-semibold bg-orange-50 text-[#fe3d00] px-2 py-0.5 rounded-md">
                          {parcel.platform}
                        </span>
                      </div>
                      <p className="text-xs text-neutral-500 mt-1 flex items-center gap-1">
                        <Store className="w-3.5 h-3.5 text-neutral-400" />
                        Picker: <strong className="text-neutral-700">{parcel.pickerShopName}</strong>
                      </p>
                    </div>

                    <span
                      className={`text-xs font-semibold px-3 py-1 rounded-full border ${statusInfo.color}`}
                    >
                      {statusInfo.text}
                    </span>
                  </div>

                  {/* OTP & Fee Strip */}
                  <div className="flex items-center justify-between bg-[#fff8f3] border border-orange-100 rounded-xl px-4 py-3">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-5 h-5 text-[#fe3d00]" />
                      <div>
                        <p className="text-[11px] text-neutral-500">Handover OTP</p>
                        <p className="text-lg font-extrabold tracking-widest text-neutral-900 leading-none">
                          {parcel.handoverOtp}
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <p className="text-[11px] text-neutral-500">Cozy Fee</p>
                      <p className="text-base font-bold text-[#fe3d00]">₹{parcel.fee}</p>
                    </div>
                  </div>

                  {/* Cozy Note if any */}
                  {parcel.cozyNote && (
                    <p className="text-xs text-neutral-600 bg-neutral-50 px-3 py-2 rounded-xl border border-neutral-100">
                      <strong>Note:</strong> {parcel.cozyNote}
                    </p>
                  )}

                  {/* Live Mood / Preference Switcher */}
                  {!isDelivered ? (
                    <div className="pt-2 border-t border-neutral-100">
                      <p className="text-xs font-semibold text-neutral-700 mb-2">
                        Delivery Mood Change Karo:
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {PREF_OPTIONS.map((opt) => {
                          const Icon = opt.icon;
                          const isActive = parcel.deliveryPreference === opt.id;
                          return (
                            <button
                              key={opt.id}
                              disabled={updatingId === parcel._id || isActive}
                              onClick={() => handleUpdatePreference(parcel._id, opt.id)}
                              className={`py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border transition cursor-pointer ${
                                isActive
                                  ? "bg-[#fe3d00] text-white border-[#fe3d00]"
                                  : "bg-white hover:bg-orange-50 text-neutral-700 border-orange-200"
                              } disabled:cursor-default`}
                            >
                              {updatingId === parcel._id && !isActive ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Icon className="w-3.5 h-3.5" />
                              )}
                              <span>{opt.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600 pt-1">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Parcel safely handover ho chuka hai!</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}