import React from 'react';
import { Card, CardMedia, CardContent, Typography, Button, Chip, Box, Rating } from '@mui/material';
import { motion } from 'framer-motion';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import StarIcon from '@mui/icons-material/Star';

const MovieCard = ({ movie }) => {
  return (
    <motion.div
      whileHover={{ scale: 1.05, y: -12 }}
      transition={{ duration: 0.3 }}
      initial={{ opacity: 0, y: 60 }}
      animate={{ opacity: 1, y: 0 }}
      style={{ perspective: 1200 }}
    >
      <Card
        sx={{
          width: { xs: '100%', sm: 320, md: 380 },
          bgcolor: '#0a0a0a',
          borderRadius: 4,
          overflow: 'hidden',
          boxShadow: '0 15px 40px rgba(255, 23, 68, 0.2)',
          position: 'relative',
          transition: 'all 0.4s ease',
          '&:hover': {
            boxShadow: '0 30px 70px rgba(255, 23, 68, 0.45)',
            transform: 'translateY(-8px)',
          },
        }}
      >
        {/* Постер */}
        <Box sx={{ position: 'relative' }}>
          <CardMedia
            component="img"
            height="520"
            image={movie.poster_url || 'https://via.placeholder.com/380x520/111/222?text=Нет+постера'}
            alt={movie.title}
            sx={{
              objectFit: 'cover',
              transition: 'transform 0.7s ease',
              '&:hover': { transform: 'scale(1.09)' },
            }}
          />

          {/* Overlay при наведении */}
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              bgcolor: 'rgba(0,0,0,0.65)',
              opacity: 0,
              transition: 'opacity 0.4s ease',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              '&:hover': { opacity: 1 },
            }}
          >
            <Button
              variant="contained"
              color="error"
              size="large"
              sx={{
                fontWeight: 'bold',
                px: 8,
                py: 1.8,
                borderRadius: 50,
                fontSize: '1.1rem',
                boxShadow: '0 8px 25px rgba(211, 47, 47, 0.6)',
              }}
            >
              Купить билет
            </Button>
          </Box>

          {/* Рейтинг */}
          <Chip
            icon={<StarIcon />}
            label={movie.rating || '—'}
            color="primary"
            sx={{
              position: 'absolute',
              top: 16,
              right: 16,
              bgcolor: 'rgba(255, 215, 0, 0.95)',
              color: '#000',
              fontWeight: 'bold',
              fontSize: '1rem',
              height: 32,
            }}
          />
        </Box>

        <CardContent sx={{ p: 3, color: 'white' }}>
          <Typography 
            variant="h5" 
            fontWeight="bold" 
            gutterBottom 
            noWrap
            sx={{ mb: 1 }}
          >
            {movie.title}
          </Typography>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
            <Typography variant="body2" color="grey.400">
              {movie.year} • {movie.genre}
            </Typography>
            <Rating 
              value={movie.rating ? movie.rating / 2 : 0} 
              precision={0.5} 
              readOnly 
              size="small" 
              icon={<StarIcon fontSize="inherit" />} 
            />
          </Box>

          <Typography 
            variant="body2" 
            color="grey.300" 
            paragraph 
            sx={{ 
              mb: 3, 
              height: 70, 
              overflow: 'hidden', 
              textOverflow: 'ellipsis',
              display: '-webkit-box',
              WebkitLineClamp: 3,
              WebkitBoxOrient: 'vertical',
            }}
          >
            {movie.description || 'Описание отсутствует'}
          </Typography>

          <Typography variant="h6" gutterBottom sx={{ mt: 2, mb: 2 }}>
            Сеансы сегодня
          </Typography>

          <Box sx={{ 
            display: 'flex', 
            flexWrap: 'wrap', 
            gap: 1.2,
            maxHeight: 120,
            overflowY: 'auto',
            pb: 1
          }}>
            {movie.sessions?.length > 0 ? (
              movie.sessions.map((s, i) => (
                <Chip
                  key={i}
                  icon={<AccessTimeIcon fontSize="small" />}
                  label={`${s.show_time} • ${Math.round(s.price)} ₽`}
                  variant="filled"
                  color={
                    s.price <= 350 ? 'success' :
                    s.price <= 450 ? 'warning' : 
                    'error'
                  }
                  sx={{
                    fontWeight: 'bold',
                    borderRadius: 2,
                    px: 1.5,
                    height: 32,
                    '& .MuiChip-label': { px: 1 },
                    boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
                  }}
                />
              ))
            ) : (
              <Typography variant="body2" color="grey.500">
                Сегодня сеансов нет
              </Typography>
            )}
          </Box>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default MovieCard;