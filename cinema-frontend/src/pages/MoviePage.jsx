import React, { useEffect, useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import {
  Box,
  Typography,
  Container,
  CircularProgress,
  Chip,
  Paper,
  Tabs,
  Tab,
} from '@mui/material';
import { motion } from 'framer-motion';
import { format, addDays } from 'date-fns';
import ru from 'date-fns/locale/ru';
import Header from '../components/Header';
import { API_BASE } from '../config/api';

const MotionPaper = motion(Paper);

const HALL_COLORS = {
  arena: '#3b82f6',
  tunnel: '#a855f7',
  diamond: '#f59e0b',
  amphitheater: '#10b981',
  wave: '#ec4899',
};

const MoviePage = () => {
  const { id } = useParams();
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dateIndex, setDateIndex] = useState(0);

  const dates = useMemo(
    () => [
      { label: 'Сегодня', date: format(new Date(), 'yyyy-MM-dd') },
      { label: 'Завтра', date: format(addDays(new Date(), 1), 'yyyy-MM-dd') },
      { label: 'Послезавтра', date: format(addDays(new Date(), 2), 'yyyy-MM-dd') },
    ],
    []
  );

  useEffect(() => {
    setLoading(true);
    axios
      .get(`${API_BASE}/api/movie/${id}?date=${dates[dateIndex].date}`)
      .then((res) => setMovie(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id, dateIndex, dates]);

  const filteredSessions = (movie?.sessions || []).filter(
    (s) => s.show_date === dates[dateIndex].date
  );

  if (loading) {
    return (
      <Box sx={{ minHeight: '100vh', bgcolor: '#0f172a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <CircularProgress sx={{ color: '#818cf8' }} />
      </Box>
    );
  }

  if (!movie) {
    return (
      <Typography sx={{ textAlign: 'center', mt: 10, color: '#fff' }}>
        Фильм не найден
      </Typography>
    );
  }

  return (
    <Box sx={{ bgcolor: '#0a0a12', color: '#e2e8f0', minHeight: '100vh' }}>
      <Header />
      <Container maxWidth="lg" sx={{ pt: 12, pb: 8 }}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '280px 1fr' },
            gap: 4,
          }}
        >
          <Paper
            sx={{
              p: 2,
              bgcolor: '#1e293b',
              borderRadius: 3,
              overflow: 'hidden',
            }}
          >
            <img
              src={movie.poster_url}
              alt={movie.title}
              style={{ width: '100%', borderRadius: 8 }}
            />
          </Paper>
          <Box>
            <Typography variant="h3" fontWeight={900} sx={{ color: '#fff', mb: 2 }}>
              {movie.title}
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
              <Chip label={movie.genre} />
              <Chip label={movie.year} />
              <Chip label={`${movie.duration} мин`} />
              <Chip label={`★ ${movie.rating}`} sx={{ color: '#fbbf24' }} />
            </Box>
            <Typography sx={{ color: '#94a3b8', lineHeight: 1.8 }}>
              {movie.description}
            </Typography>
          </Box>
        </Box>

        <Typography variant="h5" sx={{ mt: 6, mb: 2, fontWeight: 800, color: '#a5b4fc' }}>
          Расписание сеансов
        </Typography>

        <Tabs value={dateIndex} onChange={(_, v) => setDateIndex(v)} sx={{ mb: 3 }}>
          {dates.map((d, i) => (
            <Tab
              key={i}
              label={
                <Box>
                  <Typography variant="body2">{d.label}</Typography>
                  <Typography variant="caption">
                    {format(new Date(d.date), 'dd MMM', { locale: ru })}
                  </Typography>
                </Box>
              }
            />
          ))}
        </Tabs>

        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          {filteredSessions.length === 0 ? (
            <Typography color="grey.500">Нет сеансов на эту дату</Typography>
          ) : (
            filteredSessions.map((s) => {
              const accent = HALL_COLORS[s.hall_theme] || '#6366f1';
              return (
                <Link
                  key={s.session_id}
                  to={`/seats/${s.session_id}`}
                  style={{ textDecoration: 'none' }}
                >
                  <MotionPaper
                    whileHover={{ scale: 1.06, y: -4 }}
                    sx={{
                      width: 140,
                      borderRadius: 3,
                      overflow: 'hidden',
                      border: `1px solid ${accent}55`,
                      bgcolor: '#1e293b',
                    }}
                  >
                    <Box
                      sx={{
                        py: 1.2,
                        textAlign: 'center',
                        background: `linear-gradient(90deg, ${accent}, ${accent}99)`,
                        color: '#fff',
                        fontWeight: 900,
                        fontSize: '1.1rem',
                      }}
                    >
                      {s.show_time}
                    </Box>
                    <Box sx={{ p: 1.5, textAlign: 'center' }}>
                      <Typography fontWeight={700} sx={{ color: '#fff' }}>
                        {Math.round(s.price)} ₽
                      </Typography>
                      <Typography variant="caption" sx={{ color: accent }}>
                        {s.hall_name}
                      </Typography>
                      <Typography variant="caption" display="block" color="grey.600">
                        {s.format}
                      </Typography>
                    </Box>
                  </MotionPaper>
                </Link>
              );
            })
          )}
        </Box>
      </Container>
    </Box>
  );
};

export default MoviePage;
