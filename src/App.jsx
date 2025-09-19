import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import Layout from "./components/Layout";
import PageWrapper from "./components/PageWrapper";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import HeroCarousel from "./components/HeroCarousel";
import TrendingProducts from "./components/TrendingProducts";
import OfferSection from "./components/OfferSection";
import Collections from "./components/Collections";
import StitchingBrands from "./components/StitchingBrands";
import Testimonials from "./components/Testimonials";
import ScrollToTop from "./components/ScrollToTop";
import Profile from "./pages/Profile/Profile";
import ProfileOverview from "./pages/Profile/ProfileOverview";
import Orders from "./pages/Profile/Orders";
import Addresses from "./pages/Profile/Addresses";
import { ToastContainer } from "react-toastify";
import EditProfile from "./pages/Profile/EditProfile";
import WishlistPage from "./pages/Profile/WishlistPage";
import CartPage from "./pages/Profile/CartPage";
import AdminLayout from "./pages/Admin/AdminLayout";
import Dashboard from "./pages/Admin/Dashboard";
import Categories from "./pages/Admin/Categories";
import Subcategories from "./pages/Admin/Subcategories";
import InnerCategories from "./pages/Admin/InnerCategories";
import Variations from "./pages/Admin/Variations";
import AllProducts from "./pages/Admin/AllProducts";
import ProductDetail from "./pages/ProductDetail";
import MultiStepAddProduct from "./pages/Admin/AddProduct/AddProducts";
import BannerUpload from "./pages/Admin/AddBanner";

const AnimatedRoutes = () => {
  const location = useLocation();

  return (
    <>
      <AnimatePresence mode="wait">
        <ToastContainer position="top-right" autoClose={3000} />
        <Routes location={location} key={location.pathname}>
          <Route
            path="/"
            element={
              <Layout>
                <PageWrapper>
                  <HeroCarousel />
                  <TrendingProducts />
                  <OfferSection />
                  <Collections />
                  <StitchingBrands />
                  <Testimonials />
                </PageWrapper>
                <ScrollToTop />
              </Layout>
            }
          />
          <Route
            path="/login"
            element={
              <Layout>
                <PageWrapper>
                  <Login />
                </PageWrapper>
              </Layout>
            }
          />
          <Route
            path="/register"
            element={
              <Layout>
                <PageWrapper>
                  <Register />
                </PageWrapper>
              </Layout>
            }
          />
          <Route
            path="/forgot-password"
            element={
              <Layout>
                <PageWrapper>
                  <ForgotPassword />
                </PageWrapper>
              </Layout>
            }
          />
          <Route
            path="/product/:id"
            element={
              <Layout>
                <PageWrapper>
                  <ProductDetail />
                </PageWrapper>
              </Layout>
            }
          />
          <Route
            path="/profile"
            element={
              <Layout>
                <PageWrapper>
                  <Profile />
                </PageWrapper>
              </Layout>
            }
          >
            <Route index element={<ProfileOverview />} /> {/* Default tab */}
            <Route path="overview" element={<ProfileOverview />} />
            <Route path="edit" element={<EditProfile />} />
            <Route path="orders" element={<Orders />} />
            <Route path="addresses" element={<Addresses />} />
            <Route path="wishlist" element={<WishlistPage />} />
            <Route path="cart" element={<CartPage />} />
          </Route>
        </Routes>
      </AnimatePresence>
      <Routes>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="categories" element={<Categories />} />
          <Route path="subcategories" element={<Subcategories />} />
          <Route path="innercategories" element={<InnerCategories />} />
          <Route path="add-products" element={<MultiStepAddProduct />} />
          <Route path="variations" element={<Variations />} />
          <Route path="banners" element={<BannerUpload />} />            
          <Route path="all-products" element={<AllProducts />} />
          <Route path="add-products/:id" element={<MultiStepAddProduct />} />
        </Route>
      </Routes>
    </>
  );
};

function App() {
  return (
    <Router>
      <AnimatedRoutes />
    </Router>
  );
}

export default App;
