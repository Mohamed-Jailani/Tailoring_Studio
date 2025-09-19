import React, { useState } from "react";
import { Link } from "react-router-dom";
import { sendPasswordResetEmail } from "firebase/auth";
import { collection, query, where, getDocs } from "firebase/firestore";
import { auth, db } from "../firebase";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { nav } from "framer-motion/client";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");

  const handleReset = async (e) => {
    e.preventDefault();

    if (!email) {
      toast.error("Please enter a valid email.");
      return;
    }

    try {
      // 🔍 Check if email exists in Firestore
      const q = query(collection(db, "users"), where("email", "==", email));
      const snapshot = await getDocs(q);

      if (snapshot.empty) {
        toast.error("❌ Email not found in our database.");
        return;
      }

      // ✅ Send reset link if email exists
      await sendPasswordResetEmail(auth, email);
      toast.success("Reset link sent to your email.");
      setEmail("");
      navigate("/login");
    } catch (err) {
      toast.error("❌ Something went wrong. Please try again.");
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center bg-cover bg-center relative px-4"
      style={{ backgroundImage: "url('/images/forget.png')" }}
    >
      <ToastContainer position="top-center" autoClose={3000} />
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm z-0"></div>

      <div className="relative z-10 max-w-md w-full bg-white/30 backdrop-blur-lg p-8 rounded-xl shadow-2xl border border-white/40">
        <h2 className="text-2xl font-bold mb-6 text-white text-center drop-shadow">
          Forgot Password
        </h2>

        <form className="space-y-5" onSubmit={handleReset}>
          <div>
            <label className="text-sm font-semibold text-white block mb-2">
              Email Address
            </label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 border border-white/30 rounded-lg bg-white/20 text-black placeholder-black/60 focus:outline-none focus:ring-2 focus:ring-teal-400 backdrop-blur"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full bg-teal-500 hover:bg-teal-600 text-white py-2 rounded-lg transition"
          >
            Send Reset Link
          </button>
        </form>

        <div className="text-center mt-6 text-sm text-white">
          Remembered your password?{" "}
          <Link to="/login" className="text-teal-200 hover:underline">
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
