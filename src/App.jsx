import React, { useState, useEffect } from "react";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import RegisterPicker from "./pages/RegisterPicker";
import BookParcel from "./pages/BookParcel";
import MyParcels from "./pages/MyParcels";

// Localhost (port 3000) aur Render dono ke liye automatic URL
const isLocalhost =
  window.location.hostname === "localhost" ||
  window.location.hostname === "127.0.0.1";

const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (isLocalhost
    ? "http://localhost:3000"
    : "https://serdeptry1st.onrender.com");

export default function App() {
  const [activePage, setActivePage] = useState("home"); // "home" | "register" | "book" | "my-parcels"
  const [pickers, setPickers] = useState([]);
  const [bookingPicker, setBookingPicker] = useState(null);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");

  const fetchPickers = async () => {
    setLoading(true);
    setFetchError("");
    try {
      const res = await fetch(`${API_BASE_URL}/api/pickers`);
      const data = await res.json();

      if (data.success && Array.isArray(data.pickers)) {
        const formatted = data.pickers.map((p) => ({
          ...p,
          id: p.pickerId || p._id,
        }));
        setPickers(formatted);
      } else {
        setFetchError("Pickers load nahi ho paye.");
      }
    } catch (err) {
      console.error("Fetch Pickers Error:", err);
      setFetchError("Backend server se connect nahi ho pa raha. Server chalu hai check karo.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPickers();
  }, []);

  const handlePickerRegistered = (savedPicker) => {
    const formatted = {
      ...savedPicker,
      id: savedPicker.pickerId || savedPicker._id,
    };
    setPickers((prev) => [formatted, ...prev]);
    setActivePage("home");
  };

  const handleBookParcel = (picker) => {
    setBookingPicker(picker);
    setActivePage("book");
  };

  return (
    <div className="min-h-screen bg-[#fff8f3]">
      {/* Common Navbar har page pe */}
      <Navbar activePage={activePage} onNavigate={setActivePage} />

      {activePage === "home" && (
        <Home
          pickers={pickers}
          loading={loading}
          fetchError={fetchError}
          onRetry={fetchPickers}
          onOpenRegister={() => setActivePage("register")}
          onBookParcel={handleBookParcel}
        />
      )}

      {activePage === "register" && (
        <RegisterPicker
          apiBaseUrl={API_BASE_URL}
          onBack={() => setActivePage("home")}
          onPickerRegistered={handlePickerRegistered}
        />
      )}

      {activePage === "book" && bookingPicker && (
        <BookParcel
          apiBaseUrl={API_BASE_URL}
          picker={bookingPicker}
          onBack={() => {
            setBookingPicker(null);
            setActivePage("home");
          }}
        />
      )}

      {activePage === "my-parcels" && (
        <MyParcels
          apiBaseUrl={API_BASE_URL}
          onBack={() => setActivePage("home")}
        />
      )}
    </div>
  );
}