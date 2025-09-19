import React, { useEffect } from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";

// AOS imports
import AOS from "aos";
import "aos/dist/aos.css";
import { AuthProvider } from "./context/AuthContext.jsx";
import { CartWishlistProvider } from "./context/CartWishlistContext.jsx";

// A small wrapper to initialize AOS before App
function MainApp() {
  useEffect(() => {
    AOS.init({
      duration: 1000, // animation speed
      once: true, // animate only once when scrolling
    });
  }, []);

  return <App />;
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AuthProvider>
      <CartWishlistProvider>
      <MainApp />
      </CartWishlistProvider>
    </AuthProvider>{" "}
  </React.StrictMode>
);
