import React from 'react';

const OfferSection = () => {
  return (
    <section className="relative bg-gray-100 py-16" data-aos="fade-up">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-8 px-4">
        {/* Offer Image */}
        <div className="flex-1">
          <img
            src="/custom-made/custom-offer-banner.png"
            alt="Custom Tailoring Offer"
            className="rounded-lg shadow-lg w-full h-auto object-cover"
          />
        </div>

        {/* Offer Text */}
        <div className="flex-1 text-center md:text-left">
          <h2 className="text-4xl font-bold text-gray-800 mb-4">
            Custom Tailoring Offer
          </h2>
          <p className="text-gray-600 mb-6 text-lg">
            Get up to <span className="text-teal-600 font-bold">30% OFF</span> on all custom-made suits and dresses.
          </p>
          <button className="theme-color hover:bg-teal-600 text-white py-3 px-6 rounded-full text-lg transition">
            Get Your Custom Fit
          </button>
        </div>
      </div>
    </section>
  );
};

export default OfferSection;
