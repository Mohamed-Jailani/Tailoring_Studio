import React from "react";

const StitchingBrands = () => {
  const brands = [
    {
      name: "Raymond",
      image: "/stitching-brand-logos/raymond.png",
    },
    {
      name: "Allen Solly",
      image: "/stitching-brand-logos/allen-solly-logo.png",
    },
    {
      name: "Arvind",
      image: "/stitching-brand-logos/aravind-logo.png",
    },
    {
      name: "Vimal",
      image: "/stitching-brand-logos/only-vimal-logo.png",
    },
    {
      name: "Siyaram's",
      image: "/stitching-brand-logos/siyarams-logo.png",
    },
    {
      name: "GRADO",
      image: "/stitching-brand-logos/grado.png",
    },
  ];

  return (
    <section className="py-16 bg-white" data-aos="fade-up">
      <div className="max-w-7xl mx-auto text-center mb-12">
        <h2 className="text-4xl font-bold text-gray-800">
          Branded Stitching Materials We Use
        </h2>
        <p className="text-gray-500 mt-4">
          Only the best fabrics for our custom tailoring
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8 px-6 max-w-7xl mx-auto">
        {brands.map((brand) => (
          <div
            key={brand.name}
            className="flex flex-col items-center group hover:scale-105 transition-transform duration-300"
          >
            <div className="bg-gray-100 rounded-full p-6 shadow-md group-hover:shadow-lg">
              <img
                src={brand.image}
                alt={brand.name}
                className="w-20 h-20 object-contain"
              />
            </div>
            <p className="mt-4 text-sm font-semibold text-gray-600">
              {brand.name}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
};

export default StitchingBrands;
