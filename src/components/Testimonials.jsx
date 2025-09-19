import React from "react";

const Testimonials = () => {
  const testimonials = [
    {
      name: "Ravi Kumar",
      message:
        "The custom suit I ordered fits perfectly. Top quality stitching and premium fabric!",
      rating: 5,
      image: "/images/customer1.jpg",
    },
    {
      name: "Anita Sharma",
      message:
        "Loved my festive dress from Bawa Tailorings. Excellent service and quick delivery!",
      rating: 5,
      image: "/images/customer2.jpg",
    },
    {
      name: "Aarav Mehta",
      message:
        "Great designs for kids! Comfortable materials and a perfect fit.",
      rating: 4,
      image: "/images/customer3.jpg",
    },
  ];

  return (
    <section className="py-12 sm:py-16 bg-gray-50" id="testimonials">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center mb-12">
        <h2 className="text-3xl sm:text-4xl font-bold text-gray-800">
          What Our Customers Say
        </h2>
        <p className="text-gray-500 mt-3 sm:mt-4 text-sm sm:text-base">
          Trusted by hundreds of happy customers
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        {testimonials.map((review, index) => (
          <div
            key={index}
            className="bg-white shadow-md rounded-2xl p-6 flex flex-col items-center text-center transition-transform duration-300 hover:scale-105"
            data-aos="fade-up"
          >
            <img
              src="/images/default-avatar.png"
              alt={review.name}
              onError={(e) => {
                e.target.src = "/images/default-avatar.png";
              }}
              className="w-20 h-20 sm:w-24 sm:h-24 object-cover rounded-full mb-4"
            />
            <h3 className="text-base sm:text-lg font-semibold text-gray-700">
              {review.name}
            </h3>
            <div className="flex justify-center my-2">
              {Array.from({ length: review.rating }, (_, idx) => (
                <span key={idx} className="text-yellow-400 text-lg sm:text-xl">
                  ⭐
                </span>
              ))}
            </div>
            <p className="text-gray-600 text-sm sm:text-base mt-2">
              “{review.message}”
            </p>
          </div>
        ))}
      </div>
    </section>
  );
};

export default Testimonials;
