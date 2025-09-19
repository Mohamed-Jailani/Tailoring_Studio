import React, { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth, db } from "../firebase";
import { useNavigate, Link } from "react-router-dom";
import { collection, query, where, getDocs } from "firebase/firestore";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Eye, EyeOff } from "lucide-react";

const Login = () => {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      let emailToUse = identifier;

      // If identifier is a username, get the associated email
      if (!isEmail(identifier)) {
        const q = query(collection(db, "users"), where("username", "==", identifier));
        const snapshot = await getDocs(q);

        if (snapshot.empty) {
          toast.error("❌ Username not found");
          setLoading(false);
          return;
        }

        const userData = snapshot.docs[0].data();
        emailToUse = userData.email;
      }

      // Firebase Auth login
      const userCredential = await signInWithEmailAndPassword(auth, emailToUse, password);
      const user = userCredential.user;

      if (!user.emailVerified) {
        toast.warn("⚠️ Please verify your email before logging in.");
        setLoading(false);
        return;
      }

      // Get user role from Firestore
      const roleQuery = query(collection(db, "users"), where("email", "==", emailToUse));
      const roleSnap = await getDocs(roleQuery);

      if (roleSnap.empty) {
        toast.error("❌ User data not found in Firestore.");
        setLoading(false);
        return;
      }

      const roleData = roleSnap.docs[0].data();
      const userRole = roleData.role?.toLowerCase() || "user";

      localStorage.setItem("userRole", userRole);
      toast.success("✅ Login successful!");

      setTimeout(() => {
        setLoading(false);
        navigate(userRole === "admin" ? "/admin" : "/");
      }, 1500);
    } catch (err) {
      toast.error("❌ Invalid login credentials.");
      setLoading(false);
    }
  };

  return (
    <>
      <ToastContainer />

      {/* Loader Overlay */}
      {loading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
          <div className="relative w-16 h-16">
            <div className="absolute inset-0 border-4 border-teal-400 border-t-transparent rounded-full animate-spin shadow-lg"></div>
            <div className="absolute inset-2 border-4 border-white border-b-transparent rounded-full animate-spin-slow"></div>
            <span className="absolute inset-0 flex items-center justify-center text-white text-sm font-medium animate-pulse">
              Loading...
            </span>
          </div>
        </div>
      )}

      <div className="min-h-screen grid grid-cols-1 md:grid-cols-2 bg-white">
        {/* Left Image */}
        <div
          className="hidden md:block bg-cover bg-center"
          style={{ backgroundImage: "url('/images/login.png')" }}
        />

        {/* Right Form */}
        <div className="flex items-center justify-center p-8 animate-fade-in bg-[#1e282e]">
          <div className="w-full max-w-md space-y-6 bg-[#bfac98] p-6 rounded-lg shadow-md">
            <h2 className="text-3xl font-bold text-gray-800 text-center">
              Welcome Back
            </h2>
            <p className="text-center text-gray-700 text-sm">
              Login using your email or username
            </p>

            <form onSubmit={handleLogin} className="space-y-4">
              <input
                type="text"
                placeholder="Email or Username"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                required
              />

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-2 pr-10 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  required
                />
                <span
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 cursor-pointer text-gray-600"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </span>
              </div>

              <button
                type="submit"
                disabled={loading}
                className={`w-full font-semibold py-2 rounded-lg transition ${
                  loading
                    ? "bg-teal-300 cursor-not-allowed text-white"
                    : "bg-teal-500 hover:bg-teal-600 text-white"
                }`}
              >
                {loading ? "Signing In..." : "Sign In"}
              </button>
            </form>

            <div className="flex justify-between text-sm text-gray-700">
              <Link to="/forgot-password" className="hover:text-teal-600">
                Forgot password?
              </Link>
              <Link to="/register" className="hover:text-teal-600">
                Create account
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Login;
