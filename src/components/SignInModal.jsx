import React, { useState, useEffect } from "react";
import { auth } from "../firebase";
import {
  RecaptchaVerifier,
  signInWithPhoneNumber,
  GoogleAuthProvider,
  signInWithPopup,
} from "firebase/auth";
import { X, Phone, ShieldCheck, Loader2 } from "lucide-react";

export default function SignInModal({ onClose, onLoginSuccess }) {
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [name, setName] = useState("");
  const [confirmation, setConfirmation] = useState(null);
  const [isNewUser, setIsNewUser] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const API_BASE_URL =
    window.location.hostname === "localhost"
      ? "http://localhost:3000"
      : "https://serdeptry1st.onrender.com";

  // Cleanup reCAPTCHA on unmount
  useEffect(() => {
    return () => {
      if (window.recaptchaVerifier) {
        window.recaptchaVerifier.clear();
        window.recaptchaVerifier = null;
      }
    };
  }, []);

  // Common Login Finish Helper
  const finishLogin = (userData) => {
    localStorage.setItem("userEmail", userData.email || "");
    localStorage.setItem("userName", userData.name || "CozyDrop User");
    if (userData.phone) {
      localStorage.setItem("cozydrop_user_phone", userData.phone);
    }
    localStorage.setItem(
      "cozydrop_user_profile",
      JSON.stringify({
        name: userData.name || "CozyDrop User",
        email: userData.email || "",
        phone: userData.phone || localStorage.getItem("cozydrop_user_phone") || "",
        pickerId: userData.pickerId || "",
      })
    );

    if (onLoginSuccess) onLoginSuccess(userData);
    if (onClose) onClose();
  };

  // --- 1. GOOGLE LOGIN ---
  const handleGoogleSignIn = async () => {
    try {
      setLoading(true);
      setError("");
      setSuccess("");

      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      // Separate cozydrop_db mein sync karo
      await fetch(`${API_BASE_URL}/api/cozy-users/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: user.displayName,
          email: user.email,
          firebaseUid: user.uid,
        }),
      });

      const loginRes = await fetch(`${API_BASE_URL}/api/cozy-users/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: user.email }),
      });

      const loginData = await loginRes.json();
      if (loginRes.ok) {
        finishLogin({
          name: loginData.name || user.displayName,
          email: loginData.email || user.email,
          phone: loginData.phone || "",
          pickerId: loginData.pickerId || "",
        });
      } else {
        finishLogin({
          name: user.displayName,
          email: user.email,
          phone: "",
          pickerId: "",
        });
      }
    } catch (err) {
      setError("Google Login failed: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  // --- 2. SEND PHONE OTP ---
  const sendOtp = async () => {
    try {
      setLoading(true);
      setError("");
      setSuccess("");

      if (!phone || phone.trim().length < 10) {
        setError("Bhai, valid 10-digit mobile number daalo.");
        setLoading(false);
        return;
      }

      const formattedPhone = phone.trim().startsWith("+")
        ? phone.trim()
        : "+91" + phone.trim();

      // Pre-check ki user pehle se cozydrop_db mein hai ya naya hai
      try {
        const checkRes = await fetch(`${API_BASE_URL}/api/cozy-users/check-phone`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ phone: formattedPhone }),
        });
        if (checkRes.ok) {
          const checkData = await checkRes.json();
          setIsNewUser(!checkData.exists);
        }
      } catch {
        // Ignore pre-check network error
      }

      if (window.recaptchaVerifier) {
        window.recaptchaVerifier.clear();
        window.recaptchaVerifier = null;
      }

      window.recaptchaVerifier = new RecaptchaVerifier(
        auth,
        "recaptcha-container",
        { size: "invisible" }
      );

      const result = await signInWithPhoneNumber(
        auth,
        formattedPhone,
        window.recaptchaVerifier
      );
      setConfirmation(result);
      setSuccess("6-digit OTP aapke number pe bhej diya gaya hai!");
    } catch (err) {
      if (err.code === "auth/too-many-requests") {
        setError("Bahut baar try kar liya! Thodi der baad try karo.");
      } else if (err.code === "auth/billing-not-enabled") {
        setError(
          "Firebase Phone OTP ke liye Blaze billing ya Test Number chahiye. Abhi Google Login use karo."
        );
      } else {
        setError(err.message);
      }
      if (window.recaptchaVerifier) {
        window.recaptchaVerifier.clear();
        window.recaptchaVerifier = null;
      }
    } finally {
      setLoading(false);
    }
  };

  // --- 3. VERIFY PHONE OTP ---
  const verifyOtp = async () => {
    try {
      setLoading(true);
      setError("");

      if (!otp || otp.trim().length < 6) {
        setError("Valid 6-digit OTP daalo.");
        setLoading(false);
        return;
      }

      if (isNewUser && !name.trim()) {
        setError("Pehle apna naam daalo!");
        setLoading(false);
        return;
      }

      const result = await confirmation.confirm(otp.trim());
      const phoneEmail = result.user.phoneNumber + "@phone.com";

      await fetch(`${API_BASE_URL}/api/cozy-users/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: isNewUser ? name.trim() : "CozyDrop User",
          email: phoneEmail,
          firebaseUid: result.user.uid,
          phone: result.user.phoneNumber,
        }),
      });

      const loginRes = await fetch(`${API_BASE_URL}/api/cozy-users/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: phoneEmail }),
      });

      const loginData = await loginRes.json();
      finishLogin({
        name: loginData.name || (isNewUser ? name.trim() : "CozyDrop User"),
        email: loginData.email || phoneEmail,
        phone: result.user.phoneNumber,
        pickerId: loginData.pickerId || "",
      });
    } catch {
      setError("Galat OTP hai ya verify karne mein dikkat aayi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-neutral-950/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white w-full max-w-md rounded-3xl p-6 sm:p-7 shadow-2xl border border-orange-100 relative">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl bg-orange-50 hover:bg-orange-100 text-neutral-600 transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="text-center mb-5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#fe3d00] to-orange-500 text-white flex items-center justify-center mx-auto mb-3 shadow-md shadow-[#fe3d00]/20">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h2 className="font-extrabold text-xl text-neutral-900">
            Sign in to Dameeto ProShip
          </h2>
          <p className="text-xs text-neutral-500 mt-1">
            Apne parcels track karo aur Customer / Picker mode switch karo
          </p>
        </div>

        {/* Alerts */}
        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs font-semibold text-center">
            {error}
          </div>
        )}
        {success && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold text-center">
            {success}
          </div>
        )}

        {/* Google Login Button */}
        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={loading}
          className="w-full py-3.5 px-4 rounded-2xl border border-neutral-200 hover:border-neutral-300 bg-white hover:bg-neutral-50 font-bold text-sm text-neutral-800 flex items-center justify-center gap-3 transition cursor-pointer disabled:opacity-50"
        >
          <img
            src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
            alt="Google"
            className="w-4 h-4"
          />
          <span>Continue with Google</span>
        </button>

        {/* Divider */}
        <div className="relative flex items-center justify-center my-5">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-orange-100" />
          </div>
          <span className="relative bg-white px-3 text-[11px] font-bold uppercase tracking-wider text-neutral-400">
            Or Phone OTP
          </span>
        </div>

        {/* Phone OTP Flow */}
        <div className="space-y-3">
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-neutral-500 border-r border-orange-200 pr-2">
              +91
            </span>
            <input
              type="tel"
              placeholder="10-digit Mobile Number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              disabled={!!confirmation}
              className="w-full pl-14 pr-4 py-3 rounded-2xl bg-[#fff8f3] border border-orange-200 focus:outline-none focus:border-[#fe3d00] text-sm font-medium disabled:opacity-60"
            />
          </div>

          {!confirmation ? (
            <button
              type="button"
              onClick={sendOtp}
              disabled={loading}
              className="w-full py-3.5 rounded-2xl bg-neutral-900 hover:bg-[#fe3d00] text-white font-bold text-xs uppercase tracking-wider transition cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Phone className="w-4 h-4" />
              )}
              <span>{loading ? "Sending OTP..." : "Send OTP"}</span>
            </button>
          ) : (
            <div className="space-y-3">
              {isNewUser && (
                <input
                  type="text"
                  placeholder="Aapka Poora Naam"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl bg-orange-50/60 border border-orange-200 focus:outline-none focus:border-[#fe3d00] text-sm font-medium"
                />
              )}

              <input
                type="text"
                maxLength={6}
                placeholder="6-Digit OTP Daalo"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl bg-[#fff8f3] border border-orange-200 focus:outline-none focus:border-[#fe3d00] text-sm font-bold tracking-widest text-center"
              />

              <button
                type="button"
                onClick={verifyOtp}
                disabled={loading}
                className="w-full py-3.5 rounded-2xl bg-[#fe3d00] hover:bg-[#e53700] text-white font-bold text-xs uppercase tracking-wider transition cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{loading ? "Verifying..." : "Verify & Login"}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setConfirmation(null);
                  setOtp("");
                  setError("");
                }}
                className="w-full text-center text-xs font-semibold text-neutral-500 hover:text-neutral-800 cursor-pointer"
              >
                Number change karo
              </button>
            </div>
          )}

          <div id="recaptcha-container" />
        </div>
      </div>
    </div>
  );
}