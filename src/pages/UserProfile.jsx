import React, { useState } from "react";
import {
  User,
  Store,
  Package,
  MapPin,
  ShieldCheck,
  Check,
  Phone,
  Edit3,
  ArrowRight,
  LogOut,
  Mail,
} from "lucide-react";

export default function UserProfile({
  currentUser,
  userMode,
  onSwitchMode,
  onNavigate,
  onLogout,
}) {
  const [profile, setProfile] = useState(() => {
    const saved = localStorage.getItem("cozydrop_user_profile");
    const parsed = saved ? JSON.parse(saved) : {};
    return {
      name: currentUser?.name || parsed.name || "CozyDrop User",
      email: currentUser?.email || parsed.email || "",
      phone: parsed.phone || localStorage.getItem("cozydrop_user_phone") || "",
      pickerId: parsed.pickerId || "",
    };
  });

  const [isEditing, setIsEditing] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    localStorage.setItem("cozydrop_user_profile", JSON.stringify(profile));
    if (profile.name.trim()) {
      localStorage.setItem("userName", profile.name.trim());
    }
    if (profile.phone.trim()) {
      localStorage.setItem("cozydrop_user_phone", profile.phone.trim());
    }
    setIsEditing(false);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#fff8f3] text-neutral-900 pb-20">
      <main className="max-w-2xl mx-auto px-4 pt-6 space-y-5">
        {/* 1. Mode Switcher Card */}
        <section className="bg-white rounded-3xl p-5 shadow-sm border border-orange-100">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#fe3d00]">
              Switch Experience
            </span>
            <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-orange-50 text-[#fe3d00]">
              {userMode === "customer" ? "Customer Active" : "Picker Active"}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 p-1.5 bg-[#fff8f3] rounded-2xl border border-orange-100">
            <button
              onClick={() => onSwitchMode("customer")}
              className={`py-3 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
                userMode === "customer"
                  ? "bg-[#fe3d00] text-white shadow-sm"
                  : "text-neutral-600 hover:bg-orange-100/60"
              }`}
            >
              <User className="w-4 h-4" />
              <span>Customer Mode</span>
            </button>

            <button
              onClick={() => onSwitchMode("picker")}
              className={`py-3 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
                userMode === "picker"
                  ? "bg-neutral-900 text-white shadow-sm"
                  : "text-neutral-600 hover:bg-orange-100/60"
              }`}
            >
              <Store className="w-4 h-4" />
              <span>Picker Mode</span>
            </button>
          </div>

          <p className="text-xs text-neutral-500 mt-3 text-center">
            {userMode === "customer"
              ? "Parcels book karo, nearest picker dhoondho aur apna delivery mood set karo."
              : "Apni shop pe aaye parcels manage karo aur OTP verify karke kamao."}
          </p>
        </section>

        {/* 2. User Profile Info Card */}
        <section className="bg-white rounded-3xl p-5 sm:p-6 shadow-sm border border-orange-100">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white font-bold text-lg shrink-0 ${
                  userMode === "picker" ? "bg-neutral-900" : "bg-[#fe3d00]"
                }`}
              >
                {profile.name ? profile.name.charAt(0).toUpperCase() : "U"}
              </div>
              <div className="min-w-0">
                <h2 className="font-bold text-base text-neutral-900 truncate">
                  {profile.name}
                </h2>
                {profile.email && (
                  <p className="text-xs text-neutral-500 flex items-center gap-1 truncate">
                    <Mail className="w-3 h-3 shrink-0" />
                    {profile.email}
                  </p>
                )}
                <p className="text-xs text-neutral-500 flex items-center gap-1 mt-0.5">
                  <Phone className="w-3 h-3 shrink-0" />
                  {profile.phone || "Phone number add karo"}
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsEditing((prev) => !prev)}
              className="text-xs font-semibold text-[#fe3d00] bg-orange-50 hover:bg-orange-100 px-3 py-1.5 rounded-xl flex items-center gap-1 cursor-pointer transition shrink-0"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>{isEditing ? "Cancel" : "Edit"}</span>
            </button>
          </div>

          {savedToast && (
            <div className="mb-3 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-xl flex items-center gap-1.5">
              <Check className="w-4 h-4" />
              Profile details save ho gayi!
            </div>
          )}

          {isEditing && (
            <form
              onSubmit={handleSaveProfile}
              className="space-y-3 pt-3 border-t border-orange-100"
            >
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  Aapka Naam
                </label>
                <input
                  type="text"
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  placeholder="Ex: Shubham Pandey"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#fff8f3] border border-orange-200 text-sm focus:outline-none focus:border-[#fe3d00]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  Mobile / WhatsApp Number
                </label>
                <input
                  type="tel"
                  value={profile.phone}
                  onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                  placeholder="+91 98200 XXXXX"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#fff8f3] border border-orange-200 text-sm focus:outline-none focus:border-[#fe3d00]"
                />
              </div>

              {userMode === "picker" && (
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1">
                    Registered Picker ID (Optional)
                  </label>
                  <input
                    type="text"
                    value={profile.pickerId}
                    onChange={(e) =>
                      setProfile({ ...profile, pickerId: e.target.value })
                    }
                    placeholder="Ex: PKR-4821"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#fff8f3] border border-orange-200 text-sm focus:outline-none focus:border-[#fe3d00]"
                  />
                </div>
              )}

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-semibold cursor-pointer transition"
              >
                Save Details
              </button>
            </form>
          )}
        </section>

        {/* 3. Mode-Specific Quick Actions */}
        <section className="space-y-3">
          <h3 className="font-bold text-sm text-neutral-700 px-1">
            {userMode === "customer" ? "Customer Quick Actions" : "Picker Hub Actions"}
          </h3>

          {userMode === "customer" ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                onClick={() => onNavigate("my-parcels")}
                className="bg-white p-4 rounded-2xl border border-orange-100 hover:border-[#fe3d00] text-left transition cursor-pointer flex items-center justify-between group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-orange-50 text-[#fe3d00] flex items-center justify-center">
                    <Package className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-bold text-sm text-neutral-900">My Parcels</p>
                    <p className="text-xs text-neutral-500">OTP aur live status dekho</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-neutral-400 group-hover:text-[#fe3d00] transition" />
              </button>

              <button
                onClick={() => onNavigate("home")}
                className="bg-white p-4 rounded-2xl border border-orange-100 hover:border-[#fe3d00] text-left transition cursor-pointer flex items-center justify-between group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-orange-50 text-[#fe3d00] flex items-center justify-center">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-bold text-sm text-neutral-900">Find Pickers</p>
                    <p className="text-xs text-neutral-500">Apne area ke shops dekho</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-neutral-400 group-hover:text-[#fe3d00] transition" />
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                onClick={() => onNavigate("register")}
                className="bg-white p-4 rounded-2xl border border-orange-100 hover:border-neutral-900 text-left transition cursor-pointer flex items-center justify-between group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-neutral-100 text-neutral-900 flex items-center justify-center">
                    <Store className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-bold text-sm text-neutral-900">Register New Shop</p>
                    <p className="text-xs text-neutral-500">Naya picker hub add karo</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-neutral-400 group-hover:text-neutral-900 transition" />
              </button>

              <div className="bg-white p-4 rounded-2xl border border-dashed border-orange-200 flex items-center gap-3 opacity-80">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-bold text-sm text-neutral-900">Picker Dashboard</p>
                  <p className="text-xs text-neutral-500">
                    Incoming parcels & OTP verify (Next Step)
                  </p>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* 4. Sign Out Button */}
        <button
          onClick={onLogout}
          className="w-full py-3.5 rounded-2xl bg-white hover:bg-rose-50 border border-rose-200 text-rose-600 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </main>
    </div>
  );
}