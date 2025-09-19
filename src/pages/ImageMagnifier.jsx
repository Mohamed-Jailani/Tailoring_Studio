import React, { useRef, useState } from "react";

const ImageZoomViewer = ({ mainImage, setMainImage, selectedVariant }) => {
  const imgRef = useRef(null);
  const [isHovering, setIsHovering] = useState(false);
  const [backgroundPosition, setBackgroundPosition] = useState("0% 0%");
  const zoom = 2;

  const handleMouseMove = (e) => {
    const rect = imgRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setBackgroundPosition(`${x}% ${y}%`);
  };

  return (
    <div className="flex flex-col md:flex-row gap-6">
      {/* Main Image + Thumbnails */}
      <div className="flex flex-col gap-4">
        {/* Main Fixed Image */}
        <div className="relative w-[400px] h-[500px] border rounded bg-white overflow-hidden">
          <img
            ref={imgRef}
            src={mainImage}
            alt="Main Product"
            className="w-full h-full object-contain"
            onMouseEnter={() => setIsHovering(true)}
            onMouseLeave={() => setIsHovering(false)}
            onMouseMove={handleMouseMove}
          />
        </div>

        {/* Thumbnails */}
        <div>
          <p className="text-sm font-semibold text-gray-700 mb-2">
            {selectedVariant.variantName}
          </p>
          <div className="flex gap-2 flex-wrap">
            {selectedVariant.images.map((img, i) => (
              <img
                key={i}
                src={img}
                alt={`variant-img-${i}`}
                onClick={() => setMainImage(img)}
                loading="eager"
                className={`w-16 h-16 object-cover border rounded cursor-pointer hover:ring-2 hover:ring-blue-400 transition ${
                  mainImage === img ? "ring-2 ring-blue-500" : ""
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Zoomed Side Panel */}
      {isHovering && (
        <div
          className="w-[400px] h-[500px] border rounded bg-white hidden md:block"
          style={{
            backgroundImage: `url(${mainImage})`,
            backgroundRepeat: "no-repeat",
            backgroundSize: `${imgRef.current?.offsetWidth * zoom}px ${imgRef.current?.offsetHeight * zoom}px`,
            backgroundPosition: backgroundPosition,
          }}
        />
      )}
    </div>
  );
};

export default ImageZoomViewer;
