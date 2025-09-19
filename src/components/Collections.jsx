import React from "react";

const Collections = () => {
  const collections = [
    {
      title: "Men's Collection",
      image: "/collections/men.jpeg",
      badge: "New",
    },
    {
      title: "Women's Collection",
      image: "/collections/women.jpeg",
      badge: "Sale",
    },
    {
      title: "Kids Collection",
      image: "/collections/kids.jpeg",
      badge: null, // no badge
    },
    {
      title: "Custom Made",
      image: "/collections/custom.jpg",
      badge: "Exclusive",
    },
  ];

  return (
    <section className="py-16 bg-gray-50" data-aos="fade-up">
      <div className="max-w-7xl mx-auto text-center mb-12">
        <h2 className="text-4xl font-bold text-gray-800">
          Explore Our Collections
        </h2>
        <p className="text-gray-500 mt-4">
          Find the perfect outfit for everyone!
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-12 px-6 max-w-7xl mx-auto">
        {collections.map((item) => (
          <div
            key={item.title}
            className="relative flex flex-col items-center group hover:scale-105 transition-transform duration-300"
          >
            {/* Badge */}
            {item.badge && (
              <span className="absolute top-2 right-6 bg-red-500 text-white text-xs px-3 py-1 rounded-full font-semibold shadow-md">
                {item.badge}
              </span>
            )}

            {/* Image */}
            <img
              src={item.image}
              alt={item.title}
              className="w-48 h-48 object-cover rounded-full shadow-lg group-hover:shadow-xl"
            />

            {/* Title */}
            <h3 className="text-xl font-semibold text-gray-700 mt-6">
              {item.title}
            </h3>
          </div>
        ))}
      </div>
    </section>
  );
};

export default Collections;
