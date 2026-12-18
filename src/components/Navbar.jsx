import React, { useState, useRef, useEffect } from "react";
import {
  Bell,
  User,
  Store,
  Package,
  MapPin,
  LogOut,
  LogIn,
  CheckCircle2,
  Clock,
  RefreshCw,
  Truck,
} from "lucide-react";

const INITIAL_NOTIFICATIONS = [
  {
    id: 1,
    title: "Parcel Arrived at Picker",
    desc: "Aapka Amazon parcel Sharma Kirana pe aa gaya hai. OTP ready hai.",
    time: "5m ago",
    unread: true,
  },
  {
    id: 2,
    title: "Cozy Slot Confirmed",
    desc: "Shaam 7 baje ke baad delivery set ho gayi hai.",
    time: "1h ago",
    unread: false,
  },
];

export default function Navbar({
  activePage,
  onNavigate,
  userMode = "customer",
  currentUser = null,
  onOpenLogin,
  onLogout,
}) {
  const [showNotif, setShowNotif] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);

  const navRef = useRef(null);
  const unreadCount = notifications.filter((n) => n.unread).length;

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setShowNotif(false);
        setShowUserMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  return (
    <header
      ref={navRef}
      className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-orange-100"
    >
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
        {/* LEFT: Dameeto ProShip Logo */}
        <button
          onClick={() => onNavigate("home")}
          className="flex items-center gap-2.5 text-left cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#fe3d00] to-orange-600 text-white flex items-center justify-center shadow-sm shadow-[#fe3d00]/25 group-hover:scale-105 transition shrink-0">
            <Truck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-extrabold text-sm sm:text-base leading-tight text-neutral-900 tracking-tight">
              Dameeto <span className="text-[#fe3d00]">ProShip</span>
            </h1>
            <p className="text-[10px] sm:text-[11px] font-medium text-neutral-500 leading-tight">
              Courier & Logistics Solution
            </p>
          </div>
        </button>

        {/* RIGHT: Actions + Notification + Auth/User */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Become a Picker Button */}
          <button
            onClick={() => onNavigate("register")}
            className={`flex items-center gap-1.5 text-xs sm:text-sm font-medium px-3 py-2 rounded-xl transition cursor-pointer ${
              activePage === "register"
                ? "bg-[#fe3d00] text-white"
                : "bg-orange-50 hover:bg-orange-100 text-neutral-800"
            }`}
          >
            <Store
              className={`w-4 h-4 shrink-0 ${
                activePage === "register" ? "text-white" : "text-[#fe3d00]"
              }`}
            />
            <span className="hidden sm:inline">Become a Picker</span>
            <span className="sm:hidden">Picker</span>
          </button>

          {/* Notification Bell */}
          <div className="relative">
            <button
              onClick={() => {
                setShowNotif((prev) => !prev);
                setShowUserMenu(false);
              }}
              className="relative p-2.5 rounded-xl bg-[#fff8f3] hover:bg-orange-100 text-neutral-700 transition cursor-pointer"
              title="Notifications"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-[#fe3d00] rounded-full ring-2 ring-white" />
              )}
            </button>

            {showNotif && (
              <div className="absolute right-0 mt-2 w-72 sm:w-80 bg-white rounded-2xl shadow-lg border border-orange-100 overflow-hidden z-40">
                <div className="px-4 py-3 border-b border-orange-100 flex items-center justify-between">
                  <span className="font-bold text-sm text-neutral-900">
                    Notifications
                  </span>
                  {unreadCount > 0 && (
                    <button
                      onClick={handleMarkAllRead}
                      className="text-[11px] font-semibold text-[#fe3d00] hover:underline cursor-pointer"
                    >
                      Mark all read
                    </button>
                  )}
                </div>

                <div className="max-h-72 overflow-y-auto divide-y divide-orange-50">
                  {notifications.length === 0 ? (
                    <p className="p-4 text-xs text-center text-neutral-400">
                      Koi nayi notification nahi hai.
                    </p>
                  ) : (
                    notifications.map((item) => (
                      <div
                        key={item.id}
                        className={`p-3.5 text-left transition ${
                          item.unread ? "bg-orange-50/50" : "bg-white"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs font-bold text-neutral-900 flex items-center gap-1.5">
                            {item.unread ? (
                              <span className="w-2 h-2 rounded-full bg-[#fe3d00] shrink-0" />
                            ) : (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                            )}
                            {item.title}
                          </p>
                          <span className="text-[10px] text-neutral-400 shrink-0 flex items-center gap-0.5">
                            <Clock className="w-3 h-3" />
                            {item.time}
                          </span>
                        </div>
                        <p className="text-xs text-neutral-600 mt-1 leading-relaxed">
                          {item.desc}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Auth / User Profile Button */}
          {!currentUser ? (
            <button
              onClick={onOpenLogin}
              className="flex items-center gap-1.5 bg-neutral-900 hover:bg-[#fe3d00] text-white text-xs sm:text-sm font-semibold px-3.5 py-2 rounded-xl transition cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In</span>
            </button>
          ) : (
            <div className="relative">
              <button
                onClick={() => {
                  setShowUserMenu((prev) => !prev);
                  setShowNotif(false);
                }}
                className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm transition cursor-pointer ${
                  activePage === "profile"
                    ? "bg-[#fe3d00] text-white"
                    : "bg-neutral-900 hover:bg-neutral-800 text-white"
                }`}
                title="Account & Switch Mode"
              >
                {currentUser.name ? (
                  currentUser.name.charAt(0).toUpperCase()
                ) : (
                  <User className="w-4 h-4" />
                )}
              </button>

              {showUserMenu && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-lg border border-orange-100 overflow-hidden z-40 py-1.5">
                  <div className="px-4 py-2.5 border-b border-orange-100 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-neutral-900 truncate">
                        {currentUser.name}
                      </p>
                      <p className="text-[11px] text-neutral-500 truncate">
                        {currentUser.email}
                      </p>
                    </div>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase shrink-0 ${
                        userMode === "picker"
                          ? "bg-neutral-900 text-white"
                          : "bg-orange-50 text-[#fe3d00]"
                      }`}
                    >
                      {userMode}
                    </span>
                  </div>

                  <button
                    onClick={() => {
                      setShowUserMenu(false);
                      onNavigate("profile");
                    }}
                    className="w-full px-4 py-2.5 text-left text-xs font-semibold text-[#fe3d00] hover:bg-orange-50 flex items-center gap-2.5 cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>My Profile / Switch Mode</span>
                  </button>

                  <button
                    onClick={() => {
                      setShowUserMenu(false);
                      onNavigate("home");
                    }}
                    className="w-full px-4 py-2.5 text-left text-xs font-medium text-neutral-700 hover:bg-orange-50 flex items-center gap-2.5 cursor-pointer"
                  >
                    <MapPin className="w-4 h-4 text-[#fe3d00]" />
                    <span>Find Nearby Pickers</span>
                  </button>

                  <button
                    onClick={() => {
                      setShowUserMenu(false);
                      onNavigate("my-parcels");
                    }}
                    className="w-full px-4 py-2.5 text-left text-xs font-medium text-neutral-700 hover:bg-orange-50 flex items-center gap-2.5 cursor-pointer"
                  >
                    <Package className="w-4 h-4 text-[#fe3d00]" />
                    <span>My Parcels</span>
                  </button>

                  <button
                    onClick={() => {
                      setShowUserMenu(false);
                      onNavigate("register");
                    }}
                    className="w-full px-4 py-2.5 text-left text-xs font-medium text-neutral-700 hover:bg-orange-50 flex items-center gap-2.5 cursor-pointer"
                  >
                    <Store className="w-4 h-4 text-[#fe3d00]" />
                    <span>Become a Picker</span>
                  </button>

                  <div className="border-t border-orange-100 mt-1 pt-1">
                    <button
                      onClick={() => {
                        setShowUserMenu(false);
                        onLogout();
                      }}
                      className="w-full px-4 py-2 text-left text-xs font-medium text-rose-600 hover:bg-rose-50 flex items-center gap-2.5 cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}