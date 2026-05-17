import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import Header from "../components/Header";
import { API_BASE } from "../config/api";
import PosterSlider from "../components/PosterSlider";
import {
  Box,
  Container,
  Typography,
  CircularProgress,
  Tabs,
  Tab,
} from "@mui/material";
import { motion } from "framer-motion";
import { format, addDays } from "date-fns";
import ru from "date-fns/locale/ru";

const MotionBox = motion(Box);

/* =========================
   Карточка фильма
========================= */

const MovieCard = React.memo(({ movie }) => {
  return (
    <MotionBox
      whileHover={{
        rotateY: 6,
        rotateX: -4,
        scale: 1.05,
      }}
      transition={{ type: "spring", stiffness: 200 }}
      sx={{
        width: "100%",
        borderRadius: 4,
        overflow: "hidden",
        background: "linear-gradient(145deg,#161b22,#0d1117)",
        border: "1px solid #30363d",
        boxShadow: "0 10px 30px rgba(0,0,0,0.6)",
        cursor: "pointer",
      }}
    >
      <Link
        to={`/movie/${movie.id}`}
        style={{ textDecoration: "none", color: "inherit" }}
      >
        {/* POSTER */}
        <Box
          sx={{
            height: 380,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#000",
            p: 2,
          }}
        >
          <img
            src={movie.poster_url}
            alt={movie.title}
            loading="lazy"
            style={{
              maxWidth: "100%",
              maxHeight: "100%",
              objectFit: "contain",
            }}
          />
        </Box>

        {/* INFO */}
        <Box sx={{ p: 2 }}>
          <Typography
            variant="h6"
            sx={{
              fontWeight: 700,
              color: "#fff",
              mb: 0.5,
              lineHeight: 1.2,
            }}
          >
            {movie.title}
          </Typography>

          <Typography
            variant="body2"
            sx={{
              color: "#8b949e",
              fontSize: "0.9rem",
            }}
          >
            {movie.genre} • {movie.year}
          </Typography>

          <Typography
            sx={{
              color: "#f5c518",
              fontWeight: 700,
              mt: 0.5,
            }}
          >
            ★ {movie.rating || "—"}
          </Typography>

          {movie.min_price && (
            <Typography
              sx={{
                color: "#58a6ff",
                fontWeight: 600,
                mt: 1,
              }}
            >
              от {Math.round(movie.min_price)} ₽
            </Typography>
          )}
        </Box>
      </Link>
    </MotionBox>
  );
});

/* =========================
   Главная страница
========================= */

const HomePage = () => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDateIndex, setSelectedDateIndex] = useState(0);

  const dates = useMemo(
    () => [
      { label: "Сегодня", date: format(new Date(), "yyyy-MM-dd") },
      { label: "Завтра", date: format(addDays(new Date(), 1), "yyyy-MM-dd") },
      {
        label: "Послезавтра",
        date: format(addDays(new Date(), 2), "yyyy-MM-dd"),
      },
    ],
    []
  );

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        setLoading(true);

        const res = await axios.get(
          `${API_BASE}/api/movies?date=${dates[selectedDateIndex].date}`
        );

        setMovies(res.data || []);
      } catch (err) {
        console.error("Ошибка загрузки фильмов:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, [selectedDateIndex, dates]);

  /* =========================
     Loading
  ========================= */

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "100vh",
          bgcolor: "#0d1117",
        }}
      >
        <CircularProgress size={70} sx={{ color: "#58a6ff" }} />
      </Box>
    );
  }

  /* =========================
     UI
  ========================= */

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background: `
          radial-gradient(circle at 20% 20%, rgba(88,166,255,0.15), transparent 40%),
          radial-gradient(circle at 80% 0%, rgba(121,192,255,0.12), transparent 40%),
          #0d1117
        `,
        color: "#c9d1d9",
      }}
    >
      <Header />

      <Box sx={{ pt: "80px" }}>
        <PosterSlider />

        <Container maxWidth="xl" sx={{ py: 10 }}>
          <Typography
            variant="h2"
            align="center"
            sx={{
              fontWeight: 900,
              letterSpacing: 4,
              mb: 8,
              background: "linear-gradient(90deg,#58a6ff,#79c0ff,#a5d6ff)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            В ПРОКАТЕ СЕЙЧАС
          </Typography>

          {/* Tabs */}

          <Box sx={{ display: "flex", justifyContent: "center", mb: 6 }}>
            <Tabs
              value={selectedDateIndex}
              onChange={(e, v) => setSelectedDateIndex(v)}
              textColor="inherit"
              indicatorColor="primary"
            >
              {dates.map((d, i) => (
                <Tab
                  key={i}
                  label={
                    <Box textAlign="center">
                      <Typography sx={{ fontWeight: 600 }}>
                        {d.label}
                      </Typography>

                      <Typography variant="caption" sx={{ color: "#8b949e" }}>
                        {format(new Date(d.date), "dd MMM", { locale: ru })}
                      </Typography>
                    </Box>
                  }
                />
              ))}
            </Tabs>
          </Box>

          {/* Movies Grid */}

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fill, minmax(240px,1fr))",
              gap: 4,
            }}
          >
            {movies.length === 0 ? (
              <Typography
                sx={{
                  textAlign: "center",
                  gridColumn: "1/-1",
                  color: "#8b949e",
                }}
              >
                Фильмы не найдены
              </Typography>
            ) : (
              movies.map((movie) => (
                <MovieCard key={movie.id} movie={movie} />
              ))
            )}
          </Box>
        </Container>
      </Box>
    </Box>
  );
};

export default HomePage;