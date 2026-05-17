import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  Box,
  Container,
  Typography,
  Button,
  Grid,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  CircularProgress,
  Divider,
  Chip,
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  Alert,
  InputAdornment,
} from '@mui/material';
import { motion } from 'framer-motion';
import MovieIcon from '@mui/icons-material/Movie';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import EventSeatIcon from '@mui/icons-material/EventSeat';
import MovieFilterIcon from '@mui/icons-material/MovieFilter';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import LockIcon from '@mui/icons-material/Lock';
import QrCode2Icon from '@mui/icons-material/QrCode2';
import { QRCodeCanvas } from 'qrcode.react';
import HallSeatMap from '../components/HallSeatMap';
import Header from '../components/Header';
import { API_BASE } from '../config/api';

const SeatsPage = () => {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [occupiedSeats, setOccupiedSeats] = useState([]);
  const [openModal, setOpenModal] = useState(false);
  const [successOpen, setSuccessOpen] = useState(false);
  const [purchasedTickets, setPurchasedTickets] = useState([]);
  const [orderId, setOrderId] = useState(null);
  const [userInfo, setUserInfo] = useState({ name: '', email: '' });
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [cardDetails, setCardDetails] = useState({ number: '', expiry: '', cvv: '' });
  const [error, setError] = useState(null);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    axios
      .get(`${API_BASE}/api/session/${sessionId}`)
      .then((res) => {
        setSession(res.data);
        setOccupiedSeats(res.data.occupied || []);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [sessionId]);

  if (loading) {
    return (
      <Box sx={{ minHeight: '100vh', bgcolor: '#0f172a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <CircularProgress size={80} sx={{ color: '#818cf8' }} />
      </Box>
    );
  }

  if (!session) {
    return (
      <Typography color="error" variant="h4" align="center" sx={{ mt: 20 }}>
        Сеанс не найден
      </Typography>
    );
  }

  const config = session.config;
  const basePrice = parseFloat(session.price);

  const handleSeatClick = (row, seat, price) => {
    const isOccupied = occupiedSeats.some((o) => o.row === row && o.seat === seat);
    if (isOccupied) return;
    const seatData = { row, seat, price };
    setSelectedSeats((prev) => {
      const idx = prev.findIndex((s) => s.row === row && s.seat === seat);
      if (idx > -1) return prev.filter((_, i) => i !== idx);
      return [...prev, seatData];
    });
  };

  const totalPrice = selectedSeats.reduce((sum, s) => sum + parseFloat(s.price), 0);

  const validatePayment = () => {
    if (!userInfo.name?.trim() || !userInfo.email?.trim()) {
      setError('Заполните имя и email');
      return false;
    }
    if (paymentMethod === 'card') {
      const num = cardDetails.number.replace(/\s/g, '');
      if (num.length !== 16) {
        setError('Номер карты — 16 цифр');
        return false;
      }
      if (!/^\d{2}\/\d{2}$/.test(cardDetails.expiry)) {
        setError('Срок MM/YY');
        return false;
      }
      if (cardDetails.cvv.length !== 3) {
        setError('CVV — 3 цифры');
        return false;
      }
    }
    return true;
  };

  const handleSubmitOrder = async () => {
    setError(null);
    if (!validatePayment()) return;

    setProcessing(true);
    try {
      const res = await axios.post(`${API_BASE}/api/order`, {
        sessionId: Number(sessionId),
        seats: selectedSeats,
        user: userInfo,
        paymentMethod,
        totalPrice,
      });

      if (res.status === 201) {
        setOccupiedSeats((prev) => [
          ...prev,
          ...selectedSeats.map((s) => ({ row: s.row, seat: s.seat })),
        ]);
        setPurchasedTickets(res.data.tickets || []);
        setOrderId(res.data.orderId);
        setSelectedSeats([]);
        setOpenModal(false);
        setSuccessOpen(true);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Ошибка оформления');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: `radial-gradient(ellipse at top, ${config?.glow || 'rgba(99,102,241,0.2)'}, transparent 55%), #0a0a12`,
        color: '#e2e8f0',
        pb: 8,
      }}
    >
      <Header />
      <Container maxWidth="xl" sx={{ pt: 12 }}>
        <Paper
          elevation={0}
          sx={{
            p: 3,
            mb: 4,
            display: 'flex',
            flexWrap: 'wrap',
            gap: 2,
            alignItems: 'center',
            bgcolor: 'rgba(15,23,42,0.85)',
            border: `1px solid ${config?.color}44`,
            borderRadius: 4,
            backdropFilter: 'blur(12px)',
          }}
        >
          <MovieIcon sx={{ fontSize: 48, color: config?.color }} />
          <Box flex={1}>
            <Typography variant="h4" fontWeight={900}>
              {session.title}
            </Typography>
            <Box display="flex" gap={1} mt={1} flexWrap="wrap">
              <Chip icon={<AccessTimeIcon />} label={session.show_time} size="small" />
              <Chip icon={<MovieFilterIcon />} label={session.format} size="small" />
              <Chip
                icon={<EventSeatIcon />}
                label={config?.name}
                size="small"
                sx={{ bgcolor: `${config?.color}33`, color: config?.color }}
              />
            </Box>
          </Box>
          <Typography variant="h5" fontWeight={800} sx={{ color: config?.color }}>
            от {basePrice} ₽
          </Typography>
        </Paper>

        <Grid container spacing={4}>
          <Grid item xs={12} lg={8}>
            <Paper
              sx={{
                p: { xs: 2, md: 4 },
                bgcolor: 'rgba(15,23,42,0.9)',
                borderRadius: 4,
                border: `1px solid ${config?.color}33`,
                overflow: 'auto',
              }}
            >
              <Typography variant="h5" align="center" fontWeight={800} sx={{ color: config?.color }}>
                {config?.name}
              </Typography>
              <Typography align="center" color="grey.500" sx={{ mb: 3 }}>
                {config?.description}
              </Typography>
              <HallSeatMap
                config={config}
                occupiedSeats={occupiedSeats}
                selectedSeats={selectedSeats}
                onSeatClick={handleSeatClick}
                basePrice={basePrice}
              />
            </Paper>
          </Grid>

          <Grid item xs={12} lg={4}>
            <Paper
              sx={{
                p: 3,
                position: 'sticky',
                top: 100,
                bgcolor: 'rgba(30,27,75,0.95)',
                borderRadius: 4,
                border: '1px solid #334155',
              }}
            >
              <Typography variant="h6" fontWeight={800} sx={{ color: '#a5b4fc', mb: 2 }}>
                Ваш выбор
              </Typography>
              {selectedSeats.length === 0 ? (
                <Typography color="grey.500">Нажмите на места на схеме</Typography>
              ) : (
                selectedSeats.map((s, i) => (
                  <Box key={i} display="flex" justifyContent="space-between" mb={1}>
                    <Typography>
                      Ряд {s.row}, место {s.seat}
                    </Typography>
                    <Typography fontWeight={700}>{Math.round(s.price)} ₽</Typography>
                  </Box>
                ))
              )}
              <Divider sx={{ my: 2, borderColor: '#334155' }} />
              <Typography variant="h5" align="right" fontWeight={900} sx={{ color: '#f472b6' }}>
                {totalPrice} ₽
              </Typography>
              <Button
                fullWidth
                variant="contained"
                size="large"
                disabled={!selectedSeats.length}
                onClick={() => setOpenModal(true)}
                sx={{
                  mt: 3,
                  py: 1.5,
                  fontWeight: 800,
                  background: `linear-gradient(90deg, ${config?.color}, #ec4899)`,
                }}
              >
                Купить билеты
              </Button>
            </Paper>
          </Grid>
        </Grid>
      </Container>

      {/* Оплата */}
      <Dialog open={openModal} onClose={() => setOpenModal(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: '#1e293b', color: '#fff' }}>Оформление</DialogTitle>
        <DialogContent sx={{ bgcolor: '#0f172a', color: '#fff' }}>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <TextField
            label="Имя"
            fullWidth
            margin="normal"
            value={userInfo.name}
            onChange={(e) => setUserInfo({ ...userInfo, name: e.target.value })}
          />
          <TextField
            label="Email"
            fullWidth
            margin="normal"
            value={userInfo.email}
            onChange={(e) => setUserInfo({ ...userInfo, email: e.target.value })}
          />
          <FormControl sx={{ mt: 2 }}>
            <FormLabel sx={{ color: '#94a3b8' }}>Оплата</FormLabel>
            <RadioGroup
              row
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
            >
              <FormControlLabel value="card" control={<Radio />} label="Карта" />
              <FormControlLabel value="sbp" control={<Radio />} label="СБП" />
            </RadioGroup>
          </FormControl>
          {paymentMethod === 'card' && (
            <>
              <TextField
                label="Номер карты"
                fullWidth
                margin="normal"
                value={cardDetails.number}
                onChange={(e) => {
                  const raw = e.target.value.replace(/\D/g, '').slice(0, 16);
                  setCardDetails({
                    ...cardDetails,
                    number: raw.replace(/(.{4})/g, '$1 ').trim(),
                  });
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <CreditCardIcon />
                    </InputAdornment>
                  ),
                }}
              />
              <TextField
                label="MM/YY"
                fullWidth
                margin="normal"
                value={cardDetails.expiry}
                onChange={(e) => {
                  let v = e.target.value.replace(/\D/g, '');
                  if (v.length >= 3) v = v.slice(0, 2) + '/' + v.slice(2, 4);
                  setCardDetails({ ...cardDetails, expiry: v });
                }}
                inputProps={{ maxLength: 5 }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <CalendarTodayIcon />
                    </InputAdornment>
                  ),
                }}
              />
              <TextField
                label="CVV"
                fullWidth
                margin="normal"
                value={cardDetails.cvv}
                onChange={(e) =>
                  setCardDetails({
                    ...cardDetails,
                    cvv: e.target.value.replace(/\D/g, '').slice(0, 3),
                  })
                }
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockIcon />
                    </InputAdornment>
                  ),
                }}
              />
            </>
          )}
          <Typography variant="h6" sx={{ mt: 2, color: '#fbbf24' }}>
            Итого: {totalPrice} ₽
          </Typography>
        </DialogContent>
        <DialogActions sx={{ bgcolor: '#1e293b', p: 2 }}>
          <Button onClick={() => setOpenModal(false)}>Отмена</Button>
          <Button variant="contained" onClick={handleSubmitOrder} disabled={processing}>
            {processing ? 'Оплата...' : 'Оплатить и получить QR'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Успех + QR билетов */}
      <Dialog open={successOpen} maxWidth="md" fullWidth>
        <DialogTitle sx={{ bgcolor: '#1e1b4b', color: '#a5b4fc', display: 'flex', alignItems: 'center', gap: 1 }}>
          <QrCode2Icon /> Билеты готовы
        </DialogTitle>
        <DialogContent sx={{ bgcolor: '#0f172a' }}>
          <Alert severity="success" sx={{ mb: 3 }}>
            Оплата прошла успешно! Сохраните QR-коды — они понадобятся на входе.
          </Alert>
          <Grid container spacing={2}>
            {purchasedTickets.map((t) => (
              <Grid item xs={12} sm={6} md={4} key={t.id}>
                <Paper sx={{ p: 2, textAlign: 'center', bgcolor: '#1e293b' }}>
                  <Typography color="#fff" fontWeight={700}>
                    Ряд {t.row} • Место {t.seat}
                  </Typography>
                  <Box sx={{ bgcolor: '#fff', display: 'inline-block', p: 1.5, borderRadius: 2, mt: 1 }}>
                    <QRCodeCanvas value={t.qr_data} size={140} level="H" />
                  </Box>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </DialogContent>
        <DialogActions sx={{ bgcolor: '#1e1b4b', p: 2 }}>
          <Button onClick={() => navigate('/')}>На главную</Button>
          <Button
            variant="contained"
            onClick={() => navigate(`/ticket/${orderId}`)}
            sx={{ bgcolor: '#6366f1' }}
          >
            Открыть страницу билетов
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default SeatsPage;
