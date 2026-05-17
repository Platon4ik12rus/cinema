import React from 'react';
import Slider from 'react-slick';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';
import { Box } from '@mui/material';

const PosterSlider = () => {
  const images = [
    '/img/s1Prost.webp',
    '/img/s4byrat.webp',
    '/img/s5gornich.webp',
    '/img/s23b.webp',
    '/img/s34ert.webp',
  ];

  const settings = {
    dots: true,
    infinite: true,
    speed: 1200,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 4500,
    pauseOnHover: false,
    arrows: false,
    fade: true,
    cssEase: 'linear',
  };

  return (
    <Box sx={{ mb: 0 }}>
      <Slider {...settings}>
        {images.map((src, idx) => (
          <Box key={idx}>
            <img
              src={src}
              alt={`Промо ${idx + 1}`}
              style={{
                width: '100%',
                height: '65vh',
                objectFit: 'cover',
                display: 'block',
              }}
            />
          </Box>
        ))}
      </Slider>
    </Box>
  );
};

export default PosterSlider;