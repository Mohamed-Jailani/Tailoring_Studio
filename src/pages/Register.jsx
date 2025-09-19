import React, { useState } from "react";
import { auth, db } from "../firebase";
import {
  doc,
  setDoc,
  collection,
  query,
  where,
  getDocs,
} from "firebase/firestore";
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
} from "firebase/auth";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { Eye, EyeOff } from "lucide-react";

const Register = () => {
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const navigate = useNavigate();

  const validatePassword = (password) => {
    const lengthCheck = password.length >= 6;
    const upperCheck = /[A-Z]/.test(password);
    const lowerCheck = /[a-z]/.test(password);
    const numberCheck = /\d/.test(password);
    return lengthCheck && upperCheck && lowerCheck && numberCheck;
  };

  const checkUsernameExists = async (username) => {
    const q = query(collection(db, "users"), where("username", "==", username));
    const snapshot = await getDocs(q);
    return !snapshot.empty;
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);

    if (password !== confirmPassword) {
      toast.error("❌ Passwords do not match");
      setLoading(false);
      return;
    }

    if (!validatePassword(password)) {
      toast.warning(
        "⚠️ Password must be at least 6 characters and include uppercase, lowercase, and a number."
      );
      setLoading(false);
      return;
    }

    if (await checkUsernameExists(username)) {
      toast.error("❌ Username is already taken.");
      setLoading(false);
      return;
    }

    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      await sendEmailVerification(userCredential.user);
      toast.success("Verification email sent. Check your inbox.");

      await setDoc(doc(db, "users", userCredential.user.uid), {
        fullName,
        email,
        username,
        createdAt: new Date(),
        role: "user", 
      });

      setTimeout(() => {
        setLoading(false);
        navigate("/login");
      }, 3000);
    } catch (err) {
      const friendlyMessage = getFriendlyFirebaseError(err.code);
      toast.error(`❌ ${friendlyMessage}`);
      setLoading(false);
    }
  };

  const getFriendlyFirebaseError = (code) => {
    switch (code) {
      case "auth/email-already-in-use":
        return "Email is already in use.";
      case "auth/invalid-email":
        return "Invalid email format.";
      case "auth/weak-password":
        return "Password is too weak.";
      default:
        return "Something went wrong. Please try again.";
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 md:grid-cols-2 bg-white">
      <div className="flex items-center justify-center p-8 animate-fade-in-left bg-[#8989ef]">
        <div className="w-full max-w-md space-y-6 p-6 bg-[#d3c0ae] rounded-lg shadow-lg">
          <h2 className="text-3xl font-bold text-gray-800 text-center">
            Create Account
          </h2>
          <p className="text-center text-gray-700 text-sm">
            Join Bawa Tailorings today
          </p>

          <form className="space-y-4" onSubmit={handleRegister}>
            <input
              type="text"
              placeholder="Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
              required
            />
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
              required
            />
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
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
                className="absolute right-3 top-1/2 transform -translate-y-1/2 cursor-pointer text-gray-500"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </span>
            </div>

            <div className="relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-4 py-2 pr-10 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                required
              />
              <span
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 cursor-pointer text-gray-500"
              >
                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </span>
            </div>

            {password && !validatePassword(password) && (
              <p className="text-xs text-yellow-700">
                Password must include uppercase, lowercase, number, and be 6+
                characters.
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className={`w-full text-white font-semibold py-2 rounded-lg transition ${
                loading
                  ? "bg-teal-300 cursor-not-allowed"
                  : "bg-teal-500 hover:bg-teal-600"
              }`}
            >
              {loading ? (
                <div className="flex justify-center items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Registering...
                </div>
              ) : (
                "Sign Up"
              )}
            </button>
          </form>

          <div className="text-center text-sm text-gray-700">
            Already have an account?{" "}
            <Link to="/login" className="text-teal-600 hover:underline">
              Sign in
            </Link>
          </div>
        </div>
      </div>

      <div
        className="hidden md:block bg-cover bg-center"
        style={{ backgroundImage: "url('/images/register.png')" }}
      ></div>
    </div>
  );
};

export default Register;
