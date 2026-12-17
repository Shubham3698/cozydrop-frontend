import React, { useState } from "react";
import {
  ArrowLeft,
  Package,
  Store,
  Clock,
  Footprints,
  Zap,
  CheckCircle2,
  Copy,
  Check,
  Loader2,
  ShieldCheck,
} from "lucide-react";

const PREFERENCES = [
  {
    id: "self_pickup",
    title: "Main khud aake le lunga",
    desc: "Shop pe safe rahega, jab free ho tab le jao",
    price: 15,
    icon: Footprints,
  },
  {
    id: "send_now",
    title: "Aate hi ghar bhej do",
    desc: "Parcel aate hi local buddy ghar pe drop karega",
    price: 25,
    icon: Zap,
  },
  {
    id: "evening_slot",
    title: "Shaam 7 baje ke baad bhejna",
    desc: "Office/college se aane ke baad aaram se lo",
    price: 25,
    icon: Clock,
  },
];

export default function BookParcel({ apiBaseUrl, picker, onBack }) {
  const [formData, setFormData] = useState({
    customerName: "",
    customerPhone: "",
    customerAddress: "",
    platform: "Amazon",
    trackingId: "",
    deliveryPreference: "self_pickup",
    cozyNote: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [bookedParcel, setBookedParcel] = useState(null);
  const [copied, setCopied] = useState(false);

  const selectedPref = PREFERENCES.find((p) => p.id === formData.deliveryPreference);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.deliveryPreference !== "self_pickup" && !formData.customerAddress.trim()) {
      setErrorMsg("Home drop ke liye apna flat/room number aur building naam daalo.");
      return;
    }

    setIsSubmitting(true);
    setErrorMsg("");

    try {
      const res = await fetch(`${apiBaseUrl}/api/parcels/book`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pickerId: picker.id,
          pickerShopName: picker.shopName,
          ...formData,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Booking fail ho gayi.");
      }

      setBookedParcel(data.parcel);
    } catch (err) {
      setErrorMsg(err.message || "Server error aaya hai.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyAddress = () => {
    const addr = `C/O ${picker.shopName} (${bookedParcel.parcelCode}), ${picker.address}, Pincode - ${picker.pincode}`;
    navigator.clipboard.writeText(addr);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Booking Success Screen (OTP + C/O Address ke saath)
  if (bookedParcel) {
    return (
      <div className="min-h-screen bg-[#fff8f3] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl p-6 shadow-sm border border-orange-100 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div>
            <h2 className="text-xl font-bold text-neutral-900">Cozy Booking Confirmed!</h2>
            <p className="text-xs text-neutral-500 mt-1">
              Booking ID: <strong className="text-neutral-800">{bookedParcel.parcelCode}</strong>
            </p>
          </div>

          {/* Handover OTP Box */}
          <div className="bg-orange-50 border border-orange-200 rounded-2xl p-4">
            <p className="text-xs font-semibold text-neutral-600 flex items-center justify-center gap-1">
              <ShieldCheck className="w-4 h-4 text-[#fe3d00]" />
              Aapka Secret Handover OTP
            </p>
            <p className="text-3xl font-extrabold tracking-widest text-[#fe3d00] mt-1">
              {bookedParcel.handoverOtp}
            </p>
            <p className="text-[11px] text-neutral-500 mt-1">
              Parcel lete waqt ye OTP picker ko batana
            </p>
          </div>

          {/* Copy Address Box */}
          <div className="text-left bg-[#fff8f3] p-3.5 rounded-2xl border border-orange-100">
            <p className="text-xs font-semibold text-neutral-800 mb-1">
              {bookedParcel.platform} pe ye delivery address daalo:
            </p>
            <p className="font-mono text-[11px] bg-white p-2.5 rounded-xl border border-orange-100 text-neutral-700 select-all">
              C/O {picker.shopName} ({bookedParcel.parcelCode}), {picker.address}, {picker.pincode}
            </p>
            <button
              onClick={handleCopyAddress}
              className="mt-2.5 w-full py-2 rounded-xl bg-neutral-900 text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? "Address Copied!" : "Copy Delivery Address"}</span>
            </button>
          </div>

          <button
            onClick={onBack}
            className="w-full py-2.5 rounded-xl bg-orange-100 hover:bg-orange-200 text-neutral-900 text-sm font-semibold transition cursor-pointer"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fff8f3] text-neutral-900 pb-16">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-white/90 backdrop-blur-md border-b border-orange-100">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 rounded-xl hover:bg-orange-50 text-neutral-700 transition cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="font-bold text-base leading-tight">Book Cozy Parcel</h1>
            <p className="text-xs text-neutral-500">Apne comfort ke hisaab se delivery set karo</p>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 pt-6 space-y-5">
        {/* Selected Picker Summary */}
        <div className="bg-white rounded-2xl p-4 border border-orange-200 flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-orange-50 text-[#fe3d00] flex items-center justify-center shrink-0">
            <Store className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase text-[#fe3d00]">Selected Picker</p>
            <h2 className="font-bold text-sm text-neutral-900">{picker.shopName}</h2>
            <p className="text-xs text-neutral-500">{picker.address} ({picker.pincode})</p>
          </div>
        </div>

        {/* Booking Form */}
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-3xl p-5 sm:p-6 shadow-sm border border-orange-100 space-y-5"
        >
          {/* Step 1: Cozy Preference */}
          <div>
            <label className="block text-sm font-bold text-neutral-900 mb-2.5">
              1. Parcel aane pe kya karna hai? (Cozy Preference)
            </label>
            <div className="space-y-2.5">
              {PREFERENCES.map((pref) => {
                const Icon = pref.icon;
                const active = formData.deliveryPreference === pref.id;
                return (
                  <button
                    type="button"
                    key={pref.id}
                    onClick={() => setFormData({ ...formData, deliveryPreference: pref.id })}
                    className={`w-full text-left p-3.5 rounded-2xl border transition flex items-center justify-between gap-3 cursor-pointer ${
                      active
                        ? "border-[#fe3d00] bg-orange-50/60 ring-2 ring-[#fe3d00]/15"
                        : "border-orange-100 hover:border-orange-300 bg-white"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                          active ? "bg-[#fe3d00] text-white" : "bg-orange-50 text-neutral-600"
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="font-bold text-sm text-neutral-900">{pref.title}</p>
                        <p className="text-xs text-neutral-500">{pref.desc}</p>
                      </div>
                    </div>
                    <span className="font-bold text-sm text-[#fe3d00] shrink-0">
                      ₹{pref.price}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Customer Details */}
          <div className="space-y-3.5 pt-2 border-t border-orange-100">
            <label className="block text-sm font-bold text-neutral-900">
              2. Aapki Details
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <input
                type="text"
                name="customerName"
                required
                value={formData.customerName}
                onChange={handleChange}
                placeholder="Aapka Naam *"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#fff8f3] border border-orange-200 text-sm focus:outline-none focus:border-[#fe3d00]"
              />
              <input
                type="tel"
                name="customerPhone"
                required
                value={formData.customerPhone}
                onChange={handleChange}
                placeholder="Mobile / WhatsApp Number *"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#fff8f3] border border-orange-200 text-sm focus:outline-none focus:border-[#fe3d00]"
              />
            </div>

            {formData.deliveryPreference !== "self_pickup" && (
              <input
                type="text"
                name="customerAddress"
                required
                value={formData.customerAddress}
                onChange={handleChange}
                placeholder="Aapka Flat / Room No. aur Building ka naam *"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#fff8f3] border border-orange-200 text-sm focus:outline-none focus:border-[#fe3d00]"
              />
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <select
                name="platform"
                value={formData.platform}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#fff8f3] border border-orange-200 text-sm focus:outline-none focus:border-[#fe3d00]"
              >
                <option value="Amazon">Amazon</option>
                <option value="Flipkart">Flipkart</option>
                <option value="Myntra">Myntra</option>
                <option value="Meesho">Meesho</option>
                <option value="Other">Other Courier</option>
              </select>

              <input
                type="text"
                name="trackingId"
                value={formData.trackingId}
                onChange={handleChange}
                placeholder="Order / Tracking ID (Optional)"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#fff8f3] border border-orange-200 text-sm focus:outline-none focus:border-[#fe3d00]"
              />
            </div>

            <input
              type="text"
              name="cozyNote"
              value={formData.cozyNote}
              onChange={handleChange}
              placeholder="Cozy Note (Ex: Call mat karna, seedha bell bajana)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#fff8f3] border border-orange-200 text-sm focus:outline-none focus:border-[#fe3d00]"
            />
          </div>

          {errorMsg && (
            <p className="text-xs text-rose-600 bg-rose-50 px-3 py-2 rounded-xl">{errorMsg}</p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 rounded-2xl bg-[#fe3d00] hover:bg-[#e53700] text-white font-semibold text-sm transition cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Booking...</span>
              </>
            ) : (
              <>
                <Package className="w-4 h-4" />
                <span>Confirm Cozy Booking (₹{selectedPref?.price})</span>
              </>
            )}
          </button>
        </form>
      </main>
    </div>
  );
}