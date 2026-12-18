import React, { useState, useEffect, useCallback } from "react";
import { signOut } from "firebase/auth";
import { auth } from "./firebase";
import Navbar from "./components/Navbar";
import SignInModal from "./components/SignInModal";
import Home from "./pages/Home";
import RegisterPicker from "./pages/RegisterPicker";
import BookParcel from "./pages/BookParcel";
import MyParcels from "./pages/MyParcels";
import UserProfile from "./pages/UserProfile";

const API_BASE_URL =
  window.location.hostname === "localhost"
    ? "http://localhost:3000"
    : "https://serdeptry1st.onrender.com";

export default function App() {
  const [activePage, setActivePage] = useState("home");
  const [pickers, setPickers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [selectedPickerForBooking, setSelectedPickerForBooking] = useState(null);

  // User Mode (Customer vs Picker)
  const [userMode, setUserMode] = useState(
    () => localStorage.getItem("cozydrop_user_mode") || "customer"
  );

  // Auth State
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [pendingPage, setPendingPage] = useState(null);
  const [currentUser, setCurrentUser] = useState(() => {
    const email = localStorage.getItem("userEmail");
    const name = localStorage.getItem("userName");
    return email ? { email, name: name || "CozyDrop User" } : null;
  });

  // Fetch Pickers from Backend
  const fetchPickers = useCallback(async () => {
    setLoading(true);
    setFetchError("");
    try {
      const res = await fetch(`${API_BASE_URL}/api/pickers`);
      const data = await res.json();
      if (data.success && Array.isArray(data.pickers)) {
        setPickers(data.pickers);
      } else if (Array.isArray(data)) {
        setPickers(data);
      } else {
        setFetchError("Pickers load nahi ho paaye.");
      }
    } catch {
      setFetchError("Server se connect nahi ho paaya. Internet ya backend check karo.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPickers();
  }, [fetchPickers]);

  // Mode Switcher
  const handleSwitchMode = (mode) => {
    setUserMode(mode);
    localStorage.setItem("cozydrop_user_mode", mode);
  };

  // Protected Navigation (Profile kholne se pehle Login check)
  const handleNavigate = (page) => {
    if (page === "profile" && !currentUser) {
      setPendingPage("profile");
      setShowLoginModal(true);
      return;
    }
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Book Parcel Handler
  const handleBookParcel = (picker) => {
    setSelectedPickerForBooking(picker);
    setActivePage("book");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Login Success Handler
  const handleLoginSuccess = (userData) => {
    setCurrentUser(userData);
    setShowLoginModal(false);
    if (pendingPage) {
      setActivePage(pendingPage);
      setPendingPage(null);
    } else {
      setActivePage("profile");
    }
  };

  // Logout Handler
  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error("Firebase signOut error:", err);
    }
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userName");
    setCurrentUser(null);
    setActivePage("home");
  };

  return (
    <div className="min-h-screen bg-[#fff8f3]">
      <Navbar
        activePage={activePage}
        onNavigate={handleNavigate}
        userMode={userMode}
        currentUser={currentUser}
        onOpenLogin={() => setShowLoginModal(true)}
        onLogout={handleLogout}
      />

      {activePage === "home" && (
        <Home
          pickers={pickers}
          loading={loading}
          fetchError={fetchError}
          onRetry={fetchPickers}
          onOpenRegister={() => handleNavigate("register")}
          onBookParcel={handleBookParcel}
        />
      )}

      {activePage === "register" && (
        <RegisterPicker
          onBack={() => handleNavigate("home")}
          onSuccess={() => {
            fetchPickers();
            handleNavigate("home");
          }}
        />
      )}

      {activePage === "book" && (
        <BookParcel
          picker={selectedPickerForBooking}
          onBack={() => handleNavigate("home")}
          onBooked={() => handleNavigate("my-parcels")}
        />
      )}

      {activePage === "my-parcels" && (
        <MyParcels onBack={() => handleNavigate("home")} />
      )}

      {activePage === "profile" && currentUser && (
        <UserProfile
          currentUser={currentUser}
          userMode={userMode}
          onSwitchMode={handleSwitchMode}
          onNavigate={handleNavigate}
          onLogout={handleLogout}
        />
      )}

      {/* Login Modal */}
      {showLoginModal && (
        <SignInModal
          onClose={() => {
            setShowLoginModal(false);
            setPendingPage(null);
          }}
          onLoginSuccess={handleLoginSuccess}
        />
      )}
    </div>
  );
}