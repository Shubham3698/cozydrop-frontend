import React, { useState } from "react";
import { ArrowLeft, MapPin, Navigation, Store, CheckCircle2, Loader2 } from "lucide-react";

export default function RegisterPicker({ apiBaseUrl, onBack, onPickerRegistered }) {
  const [formData, setFormData] = useState({
    shopName: "",
    ownerName: "",
    phone: "",
    address: "",
    pincode: "",
    timings: "9:00 AM - 10:00 PM",
    lat: "",
    lng: "",
  });

  const [isLocating, setIsLocating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Current GPS se shop ki exact location lena
  const handleGetGPS = () => {
    if (!navigator.geolocation) {
      setErrorMsg("Browser mein GPS support nahi hai.");
      return;
    }
    setIsLocating(true);
    setErrorMsg("");
    setStatusMsg("");

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setFormData((prev) => ({
          ...prev,
          lat: pos.coords.latitude.toFixed(6),
          lng: pos.coords.longitude.toFixed(6),
        }));
        setStatusMsg("Exact GPS location capture ho gayi!");
        setIsLocating(false);
      },
      () => {
        setErrorMsg("GPS permission deny ho gayi. Address daal kar 'Fetch from Address' try karo.");
        setIsLocating(false);
      },
      { enableHighAccuracy: true }
    );
  };

  // Typed address se coordinates nikalna
  const handleGeocodeAddress = async () => {
    const query = `${formData.address} ${formData.pincode}`.trim();
    if (!query) {
      setErrorMsg("Pehle address ya pincode daalo.");
      return;
    }
    setIsLocating(true);
    setErrorMsg("");
    setStatusMsg("");

    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          query
        )}&countrycodes=in&limit=1`
      );
      const data = await res.json();
      if (data && data.length > 0) {
        setFormData((prev) => ({
          ...prev,
          lat: parseFloat(data[0].lat).toFixed(6),
          lng: parseFloat(data[0].lon).toFixed(6),
        }));
        setStatusMsg("Address se map coordinates mil gaye!");
      } else {
        setErrorMsg("Is address ki location nahi mili. Area aur city ka naam clearly likho.");
      }
    } catch {
      setErrorMsg("Location fetch karne mein error aaya.");
    } finally {
      setIsLocating(false);
    }
  };

  // Backend API mein Picker save karna
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.lat || !formData.lng) {
      setErrorMsg("Submit karne se pehle GPS location ya Address coordinates set karo.");
      return;
    }

    setIsSubmitting(true);
    setErrorMsg("");

    try {
      const res = await fetch(`${apiBaseUrl}/api/pickers/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shopName: formData.shopName.trim(),
          ownerName: formData.ownerName.trim(),
          phone: formData.phone.trim(),
          address: formData.address.trim(),
          pincode: formData.pincode.trim(),
          timings: formData.timings.trim(),
          lat: parseFloat(formData.lat),
          lng: parseFloat(formData.lng),
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Registration fail ho gaya.");
      }

      onPickerRegistered(data.picker);
    } catch (err) {
      setErrorMsg(err.message || "Server error aaya hai. Dobara try karo.");
    } finally {
      setIsSubmitting(false);
    }
  };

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
            <h1 className="font-bold text-base leading-tight">Become a Local Picker</h1>
            <p className="text-xs text-neutral-500">Apni shop register karo aur per-parcel kamao</p>
          </div>
        </div>
      </header>

      {/* Form */}
      <main className="max-w-2xl mx-auto px-4 pt-6">
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-3xl p-5 sm:p-6 shadow-sm border border-orange-100 space-y-4"
        >
          <div className="flex items-center gap-2 text-[#fe3d00] mb-2">
            <Store className="w-5 h-5" />
            <h2 className="font-bold text-lg text-neutral-900">Shop & Contact Details</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">
                Shop / Hub Name *
              </label>
              <input
                type="text"
                name="shopName"
                required
                value={formData.shopName}
                onChange={handleChange}
                placeholder="Ex: Om Sai Kirana Store"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#fff8f3] border border-orange-200 text-sm focus:outline-none focus:border-[#fe3d00]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">
                Owner Name *
              </label>
              <input
                type="text"
                name="ownerName"
                required
                value={formData.ownerName}
                onChange={handleChange}
                placeholder="Ex: Suresh Gupta"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#fff8f3] border border-orange-200 text-sm focus:outline-none focus:border-[#fe3d00]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">
                Mobile / WhatsApp Number *
              </label>
              <input
                type="tel"
                name="phone"
                required
                value={formData.phone}
                onChange={handleChange}
                placeholder="+91 98200 XXXXX"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#fff8f3] border border-orange-200 text-sm focus:outline-none focus:border-[#fe3d00]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">
                Shop Timings *
              </label>
              <input
                type="text"
                name="timings"
                required
                value={formData.timings}
                onChange={handleChange}
                placeholder="9:00 AM - 10:00 PM"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#fff8f3] border border-orange-200 text-sm focus:outline-none focus:border-[#fe3d00]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1">
              Full Shop Address (with Landmark & City) *
            </label>
            <textarea
              name="address"
              rows={2}
              required
              value={formData.address}
              onChange={handleChange}
              placeholder="Shop No. 2, Near Metro Station, Malad West, Mumbai"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#fff8f3] border border-orange-200 text-sm focus:outline-none focus:border-[#fe3d00]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1">
              Pincode *
            </label>
            <input
              type="text"
              name="pincode"
              required
              maxLength={6}
              value={formData.pincode}
              onChange={handleChange}
              placeholder="400064"
              className="w-full sm:w-1/2 px-3.5 py-2.5 rounded-xl bg-[#fff8f3] border border-orange-200 text-sm focus:outline-none focus:border-[#fe3d00]"
            />
          </div>

          {/* GPS Location Capture Box */}
          <div className="p-4 rounded-2xl bg-orange-50/70 border border-orange-200 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="text-xs font-bold text-neutral-800 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#fe3d00]" />
                Shop Map Location (GPS) *
              </span>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleGetGPS}
                  disabled={isLocating}
                  className="flex items-center gap-1.5 text-xs font-semibold bg-[#fe3d00] hover:bg-[#e53700] text-white px-3 py-1.5 rounded-xl transition cursor-pointer disabled:opacity-50"
                >
                  {isLocating ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Navigation className="w-3.5 h-3.5" />
                  )}
                  <span>Use Current GPS</span>
                </button>

                <button
                  type="button"
                  onClick={handleGeocodeAddress}
                  disabled={isLocating}
                  className="text-xs font-semibold bg-white hover:bg-orange-100 text-neutral-800 border border-orange-200 px-3 py-1.5 rounded-xl transition cursor-pointer disabled:opacity-50"
                >
                  Fetch from Address
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                name="lat"
                readOnly
                value={formData.lat}
                placeholder="Latitude"
                className="px-3 py-2 rounded-xl bg-white border border-orange-100 text-xs text-neutral-600"
              />
              <input
                type="text"
                name="lng"
                readOnly
                value={formData.lng}
                placeholder="Longitude"
                className="px-3 py-2 rounded-xl bg-white border border-orange-100 text-xs text-neutral-600"
              />
            </div>

            {statusMsg && (
              <p className="text-xs text-emerald-700 font-medium flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> {statusMsg}
              </p>
            )}
          </div>

          {errorMsg && (
            <p className="text-xs text-rose-600 bg-rose-50 px-3 py-2 rounded-xl">
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 rounded-2xl bg-neutral-900 hover:bg-neutral-800 text-white font-semibold text-sm transition cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Saving Shop...</span>
              </>
            ) : (
              "Register Shop as Picker"
            )}
          </button>
        </form>
      </main>
    </div>
  );
}