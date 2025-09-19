import React from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination, Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";

const HeroCarousel = () => {
  const banners = [
    {
      image: "/images/mens-banner.jpg",
      title: "Mens Collection",
      subtitle: "Suits, Shirts & More",
    },
    {
      image: "/images/womens-banner.jpg",
      title: "Womens Collection",
      subtitle: "Elegant Tailoring for Her",
    },
    {
      image: "/images/kids.jpg",
      title: "Kids Collection",
      subtitle: "Custom Styles for Young Stars",
    },
    {
      image: "/images/custom-banner.jpg",
      title: "Custom Made",
      subtitle: "Tailored to Your Dreams",
    },
  ];

  return (
    <section className="relative w-full h-[70vh] md:h-[75vh]" data-aos="fade-up">
      <Swiper
        spaceBetween={30}
        centeredSlides={true}
        autoplay={{
          delay: 4000,
          disableOnInteraction: false,
        }}
        pagination={{
          clickable: true,
        }}
        // navigation={true}
        modules={[Autoplay, Pagination]}
        className="h-full"
      >
        {banners.map((banner, index) => (
          <SwiperSlide key={index}>
            <div
              className="relative w-full h-full bg-cover bg-center flex items-center justify-center"
              style={{ backgroundImage: `url(${banner.image})` }}
            >
              {/* <div className="bg-black bg-opacity-50 p-6 rounded-lg text-center">
                <h1 className="text-3xl md:text-5xl font-bold text-white mb-4 animate-fade-in">
                  {banner.title}
                </h1>
                <p className="text-lg md:text-xl text-white animate-slide-up">
                  {banner.subtitle}
                </p>
              </div> */}
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </section>
  );
};

export default HeroCarousel;
