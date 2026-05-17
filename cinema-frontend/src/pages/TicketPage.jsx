import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import {
  Box,
  Container,
  Typography,
  Paper,
  CircularProgress,
  Button,
  Grid,
} from '@mui/material';
import { QRCodeCanvas } from 'qrcode.react';
import ConfirmationNumberIcon from '@mui/icons-material/ConfirmationNumber';
import { API_BASE } from '../config/api';

const TicketPage = () => {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios
      .get(`${API_BASE}/api/order/${orderId}`)
      .then((res) => setOrder(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [orderId]);

  if (loading) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: '#0f172a' }}>
        <CircularProgress sx={{ color: '#818cf8' }} />
      </Box>
    );
  }

  if (!order) {
    return (
      <Typography align="center" sx={{ mt: 10, color: '#fff' }}>
        Заказ не найден
      </Typography>
    );
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        py: 6,
        background: 'radial-gradient(circle at 50% 0%, #312e81 0%, #0f172a 50%)',
      }}
    >
      <Container maxWidth="md">
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <ConfirmationNumberIcon sx={{ fontSize: 56, color: '#a5b4fc' }} />
          <Typography variant="h4" sx={{ color: '#fff', fontWeight: 900, mt: 1 }}>
            Ваши билеты
          </Typography>
          <Typography sx={{ color: '#94a3b8' }}>
            Заказ #{order.id} • {order.movie_title}
          </Typography>
          <Typography sx={{ color: '#64748b', mt: 0.5 }}>
            {order.show_time} • {order.hall_config?.name} • {order.format}
          </Typography>
        </Box>

        <Grid container spacing={3}>
          {order.tickets.map((t) => (
            <Grid item xs={12} sm={6} key={t.id}>
              <Paper
                sx={{
                  p: 3,
                  borderRadius: 4,
                  background: 'linear-gradient(145deg,#1e293b,#0f172a)',
                  border: '1px solid #334155',
                  textAlign: 'center',
                }}
              >
                <Typography variant="h6" sx={{ color: '#fff', fontWeight: 800, mb: 1 }}>
                  Ряд {t.row} • Место {t.seat}
                </Typography>
                <Typography sx={{ color: '#fbbf24', fontWeight: 700, mb: 2 }}>
                  {Math.round(t.price)} ₽
                </Typography>
                <Box
                  sx={{
                    display: 'inline-block',
                    p: 2,
                    bgcolor: '#fff',
                    borderRadius: 3,
                    boxShadow: '0 0 40px rgba(129,140,248,0.3)',
                  }}
                >
                  <QRCodeCanvas value={t.qr_data} size={160} level="H" includeMargin />
                </Box>
                <Typography variant="caption" sx={{ display: 'block', mt: 2, color: '#64748b' }}>
                  Покажите QR на входе в зал
                </Typography>
                <Typography variant="caption" sx={{ color: '#475569', wordBreak: 'break-all' }}>
                  {t.ticket_code}
                </Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>

        <Box sx={{ textAlign: 'center', mt: 4 }}>
          <Button component={Link} to="/" variant="outlined" sx={{ color: '#a5b4fc', borderColor: '#6366f1' }}>
            На главную
          </Button>
        </Box>
      </Container>
    </Box>
  );
};

export default TicketPage;
