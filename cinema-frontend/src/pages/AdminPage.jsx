import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import {
  Box,
  Container,
  Typography,
  TextField,
  Button,
  Paper,
  Grid,
  Alert,
  CircularProgress,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  Tabs,
  Tab,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import { API_BASE, adminHeaders } from '../config/api';

const FORMATS = ['2D', '3D', 'IMAX', '4DX', 'Ночной 2D', 'Ночной 3D'];

const AdminPage = () => {
  const [token, setToken] = useState(localStorage.getItem('adminToken') || '');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [tab, setTab] = useState(0);

  const [movies, setMovies] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [halls, setHalls] = useState([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });

  const [movieForm, setMovieForm] = useState({
    title: '',
    year: new Date().getFullYear(),
    genre: '',
    rating: 7.5,
    description: '',
    poster_url: '/img/default.webp',
    duration_min: 90,
  });

  const [sessionForm, setSessionForm] = useState({
    movie_id: '',
    hall_id: 1,
    show_time: '',
    format: '2D',
    price: 350,
  });
  const [slotCheck, setSlotCheck] = useState(null);

  const loadData = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const [mRes, sRes, hRes] = await Promise.all([
        axios.get(`${API_BASE}/api/admin/movies`, { headers: adminHeaders() }),
        axios.get(`${API_BASE}/api/admin/sessions`, { headers: adminHeaders() }),
        axios.get(`${API_BASE}/api/halls`),
      ]);
      setMovies(mRes.data);
      setSessions(sRes.data);
      setHalls(hRes.data);
    } catch {
      setMsg({ type: 'error', text: 'Ошибка загрузки. Войдите снова.' });
      localStorage.removeItem('adminToken');
      setToken('');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    try {
      const res = await axios.post(`${API_BASE}/api/admin/login`, { password });
      localStorage.setItem('adminToken', res.data.token);
      setToken(res.data.token);
    } catch {
      setLoginError('Неверный пароль');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    setToken('');
  };

  const checkSlot = async () => {
    if (!sessionForm.movie_id || !sessionForm.show_time) return;
    try {
      const res = await axios.post(
        `${API_BASE}/api/admin/check-slot`,
        {
          movie_id: Number(sessionForm.movie_id),
          hall_id: Number(sessionForm.hall_id),
          show_time: sessionForm.show_time,
        },
        { headers: adminHeaders() }
      );
      setSlotCheck(res.data);
    } catch (err) {
      setSlotCheck({ available: false, error: err.response?.data?.error });
    }
  };

  useEffect(() => {
    const t = setTimeout(checkSlot, 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionForm.movie_id, sessionForm.hall_id, sessionForm.show_time]);

  const addMovie = async (e) => {
    e.preventDefault();
    setMsg({ type: '', text: '' });
    try {
      await axios.post(`${API_BASE}/api/admin/movies`, movieForm, {
        headers: adminHeaders(),
      });
      setMsg({ type: 'success', text: 'Фильм добавлен' });
      setMovieForm({
        title: '',
        year: new Date().getFullYear(),
        genre: '',
        rating: 7.5,
        description: '',
        poster_url: '/img/default.webp',
        duration_min: 90,
      });
      loadData();
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.error || 'Ошибка' });
    }
  };

  const addSession = async (e) => {
    e.preventDefault();
    setMsg({ type: '', text: '' });
    try {
      await axios.post(
        `${API_BASE}/api/admin/sessions`,
        {
          ...sessionForm,
          movie_id: Number(sessionForm.movie_id),
          hall_id: Number(sessionForm.hall_id),
          price: Number(sessionForm.price),
        },
        { headers: adminHeaders() }
      );
      setMsg({ type: 'success', text: 'Сеанс создан' });
      setSessionForm((f) => ({ ...f, show_time: '' }));
      setSlotCheck(null);
      loadData();
    } catch (err) {
      setMsg({
        type: 'error',
        text: err.response?.data?.error || 'Не удалось создать сеанс',
      });
    }
  };

  const deleteSession = async (id) => {
    if (!window.confirm('Удалить сеанс?')) return;
    try {
      await axios.delete(`${API_BASE}/api/admin/sessions/${id}`, {
        headers: adminHeaders(),
      });
      loadData();
    } catch (err) {
      alert(err.response?.data?.error || 'Ошибка удаления');
    }
  };

  if (!token) {
    return (
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg,#0f172a,#1e1b4b)',
        }}
      >
        <Paper sx={{ p: 4, maxWidth: 400, width: '100%', bgcolor: '#1e293b' }}>
          <AdminPanelSettingsIcon sx={{ fontSize: 48, color: '#818cf8', mb: 2 }} />
          <Typography variant="h5" sx={{ color: '#fff', mb: 3, fontWeight: 800 }}>
            Панель администратора
          </Typography>
          {loginError && <Alert severity="error" sx={{ mb: 2 }}>{loginError}</Alert>}
          <form onSubmit={handleLogin}>
            <TextField
              type="password"
              label="Пароль"
              fullWidth
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              sx={{ mb: 2 }}
              InputLabelProps={{ style: { color: '#94a3b8' } }}
              inputProps={{ style: { color: '#fff' } }}
            />
            <Button type="submit" variant="contained" fullWidth sx={{ bgcolor: '#6366f1' }}>
              Войти
            </Button>
          </form>
          <Typography variant="caption" sx={{ color: '#64748b', mt: 2, display: 'block' }}>
            Пароль по умолчанию: cinema2026
          </Typography>
        </Paper>
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#0f172a', color: '#e2e8f0', py: 4 }}>
      <Container maxWidth="lg">
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 4 }}>
          <Typography variant="h4" fontWeight={900} sx={{ color: '#a5b4fc' }}>
            Админ-панель SUPER 8
          </Typography>
          <Button color="inherit" onClick={handleLogout}>
            Выйти
          </Button>
        </Box>

        {msg.text && (
          <Alert severity={msg.type} sx={{ mb: 3 }} onClose={() => setMsg({ type: '', text: '' })}>
            {msg.text}
          </Alert>
        )}

        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 3 }}>
          <Tab label="Добавить фильм" />
          <Tab label="Добавить сеанс" />
          <Tab label="Расписание" />
        </Tabs>

        {loading && <CircularProgress sx={{ display: 'block', mx: 'auto', mb: 2 }} />}

        {tab === 0 && (
          <Paper component="form" onSubmit={addMovie} sx={{ p: 3, bgcolor: '#1e293b' }}>
            <Grid container spacing={2}>
              {[
                ['title', 'Название *'],
                ['genre', 'Жанр'],
                ['poster_url', 'URL постера'],
                ['description', 'Описание'],
              ].map(([key, label]) => (
                <Grid item xs={12} md={key === 'description' ? 12 : 6} key={key}>
                  <TextField
                    label={label}
                    fullWidth
                    multiline={key === 'description'}
                    rows={key === 'description' ? 3 : 1}
                    value={movieForm[key]}
                    onChange={(e) => setMovieForm({ ...movieForm, [key]: e.target.value })}
                  />
                </Grid>
              ))}
              <Grid item xs={6} md={3}>
                <TextField
                  label="Год"
                  type="number"
                  fullWidth
                  value={movieForm.year}
                  onChange={(e) => setMovieForm({ ...movieForm, year: +e.target.value })}
                />
              </Grid>
              <Grid item xs={6} md={3}>
                <TextField
                  label="Рейтинг"
                  type="number"
                  fullWidth
                  inputProps={{ step: 0.1 }}
                  value={movieForm.rating}
                  onChange={(e) => setMovieForm({ ...movieForm, rating: +e.target.value })}
                />
              </Grid>
              <Grid item xs={6} md={3}>
                <TextField
                  label="Длительность (мин)"
                  type="number"
                  fullWidth
                  value={movieForm.duration_min}
                  onChange={(e) =>
                    setMovieForm({ ...movieForm, duration_min: +e.target.value })
                  }
                />
              </Grid>
            </Grid>
            <Button type="submit" variant="contained" sx={{ mt: 3, bgcolor: '#6366f1' }}>
              Сохранить фильм
            </Button>
          </Paper>
        )}

        {tab === 1 && (
          <Paper component="form" onSubmit={addSession} sx={{ p: 3, bgcolor: '#1e293b' }}>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <TextField
                  select
                  label="Фильм"
                  fullWidth
                  required
                  value={sessionForm.movie_id}
                  onChange={(e) =>
                    setSessionForm({ ...sessionForm, movie_id: e.target.value })
                  }
                >
                  {movies.map((m) => (
                    <MenuItem key={m.id} value={m.id}>
                      {m.title} ({m.duration_min} мин)
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  select
                  label="Зал"
                  fullWidth
                  value={sessionForm.hall_id}
                  onChange={(e) =>
                    setSessionForm({ ...sessionForm, hall_id: e.target.value })
                  }
                >
                  {halls.map((h) => (
                    <MenuItem key={h.id} value={h.id}>
                      {h.name} — {h.description}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  label="Дата и время"
                  type="datetime-local"
                  fullWidth
                  required
                  InputLabelProps={{ shrink: true }}
                  value={sessionForm.show_time}
                  onChange={(e) =>
                    setSessionForm({ ...sessionForm, show_time: e.target.value })
                  }
                />
              </Grid>
              <Grid item xs={6} md={3}>
                <TextField
                  select
                  label="Формат"
                  fullWidth
                  value={sessionForm.format}
                  onChange={(e) =>
                    setSessionForm({ ...sessionForm, format: e.target.value })
                  }
                >
                  {FORMATS.map((f) => (
                    <MenuItem key={f} value={f}>
                      {f}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={6} md={3}>
                <TextField
                  label="Цена ₽"
                  type="number"
                  fullWidth
                  value={sessionForm.price}
                  onChange={(e) =>
                    setSessionForm({ ...sessionForm, price: e.target.value })
                  }
                />
              </Grid>
            </Grid>

            {slotCheck && (
              <Alert
                severity={slotCheck.available ? 'success' : 'warning'}
                sx={{ mt: 2 }}
              >
                {slotCheck.available
                  ? `Слот свободен. Сеанс закончится около ${slotCheck.ends_at}`
                  : slotCheck.conflict
                  ? `Занято: «${slotCheck.conflict.movie}» в ${slotCheck.conflict.time}`
                  : slotCheck.error || 'Слот занят'}
              </Alert>
            )}

            <Button
              type="submit"
              variant="contained"
              sx={{ mt: 3, bgcolor: '#10b981' }}
              disabled={slotCheck && !slotCheck.available}
            >
              Создать сеанс
            </Button>
          </Paper>
        )}

        {tab === 2 && (
          <Paper sx={{ bgcolor: '#1e293b', overflow: 'auto' }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ color: '#94a3b8' }}>ID</TableCell>
                  <TableCell sx={{ color: '#94a3b8' }}>Фильм</TableCell>
                  <TableCell sx={{ color: '#94a3b8' }}>Зал</TableCell>
                  <TableCell sx={{ color: '#94a3b8' }}>Время</TableCell>
                  <TableCell sx={{ color: '#94a3b8' }}>Формат</TableCell>
                  <TableCell sx={{ color: '#94a3b8' }}>Цена</TableCell>
                  <TableCell />
                </TableRow>
              </TableHead>
              <TableBody>
                {sessions.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell sx={{ color: '#fff' }}>{s.id}</TableCell>
                    <TableCell sx={{ color: '#fff' }}>{s.movie_title}</TableCell>
                    <TableCell>
                      <Chip label={s.hall_name} size="small" />
                    </TableCell>
                    <TableCell sx={{ color: '#fff' }}>{s.show_time_fmt}</TableCell>
                    <TableCell sx={{ color: '#fff' }}>{s.format}</TableCell>
                    <TableCell sx={{ color: '#fff' }}>{Math.round(s.price)} ₽</TableCell>
                    <TableCell>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => deleteSession(s.id)}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Paper>
        )}
      </Container>
    </Box>
  );
};

export default AdminPage;
