import React from "react";
import { Facebook, Instagram, Twitter, Mail, Phone } from "lucide-react";

const Footer = () => {
  return (
    <footer className="theme-color text-white pt-12 pb-6">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-10">
        {/* Logo and About */}
        <div>
          <img src="/images/bawa_logo-removebg.svg" alt="Bawa Logo" className="h-12 mb-4" />
          <p className="text-sm">
            Bawa Tailorings — Crafting elegance with custom stitching and premium materials. Your perfect fit awaits.
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="text-lg font-bold mb-4">Quick Links</h3>
          <ul className="space-y-2 text-sm">
            <li><a href="#" className="hover:text-teal-400">Home</a></li>
            <li><a href="#" className="hover:text-teal-400">Men</a></li>
            <li><a href="#" className="hover:text-teal-400">Women</a></li>
            <li><a href="#" className="hover:text-teal-400">Kids</a></li>
            <li><a href="#" className="hover:text-teal-400">Custom Made</a></li>
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h3 className="text-lg font-bold mb-4">Contact</h3>
          <ul className="space-y-3 text-sm">
            <li className="flex items-center gap-2">
              <Phone size={16} /> +91 9876543210
            </li>
            <li className="flex items-center gap-2">
              <Mail size={16} /> support@bawatailorings.com
            </li>
          </ul>
        </div>

        {/* Social Links */}
        <div>
          <h3 className="text-lg font-bold mb-4">Follow Us</h3>
          <div className="flex gap-4">
            <a href="#" className="hover:text-teal-400"><Facebook /></a>
            <a href="#" className="hover:text-teal-400"><Instagram /></a>
            <a href="#" className="hover:text-teal-400"><Twitter /></a>
          </div>
        </div>
      </div>

      {/* Bottom Copyright */}
      <div className="text-center mt-12 text-white-500 text-sm">
        &copy; {new Date().getFullYear()} Bawa Tailorings. All rights reserved.
      </div>
    </footer>
  );
};

export default Footer;
