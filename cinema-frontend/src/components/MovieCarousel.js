import React from 'react';
import Slider from 'react-slick';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';

import { Box, Typography, Button } from '@mui/material';
const MovieCarousel = ({ movies }) => {
  const settings = {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 3000,
  };

  return (
    <Slider {...settings}>
      {movies.slice(0, 3).map(movie => ( // Топ-3 из списка
        <Box key={movie.id} sx={{ position: 'relative', height: '400px' }}>
          <img src={movie.poster_url} alt={movie.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          <Box sx={{ position: 'absolute', bottom: 20, left: 20, color: 'white' }}>
            <Typography variant="h4">{movie.title}</Typography>
            <Typography>{movie.genre} • {movie.year}</Typography>
            <Button color="error" onClick={() => alert('Купить билет на ' + movie.title)}>Купить</Button>
          </Box>
        </Box>
      ))}
    </Slider>
  );
};

export default MovieCarousel;