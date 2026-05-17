import React from 'react';
import { Box, Typography, Button } from '@mui/material';
import { motion } from 'framer-motion';

const MotionButton = motion(Button);

/**
 * Уникальная визуализация рассадки для 5 залов.
 * theme: arena | tunnel | diamond | amphitheater | wave
 */
const HallSeatMap = ({
  config,
  occupiedSeats = [],
  selectedSeats = [],
  onSeatClick,
  basePrice = 0,
}) => {
  if (!config) return null;

  const seatsPerRow = Array.isArray(config.seats_per_row)
    ? config.seats_per_row
    : Array(config.rows).fill(config.seats_per_row);

  const maxSeats = Math.max(...seatsPerRow, 1);
  const theme = config.theme || 'standard';
  const accent = config.color || '#3b82f6';
  const glow = config.glow || 'rgba(59,130,246,0.35)';

  const rowOffset = (rowIndex, seatsInRow) => {
    const pad = ((maxSeats - seatsInRow) / 2) * 44;
    if (theme === 'wave') {
      const wave = Math.sin(rowIndex * 0.9) * 12;
      return pad + wave;
    }
    if (theme === 'tunnel') {
      return pad + rowIndex * 2;
    }
    return pad;
  };

  const seatStyle = (row, seat, isOccupied, isSelected, isVip) => {
    if (isOccupied) {
      return { bgcolor: '#450a0a', color: '#fca5a5', border: '2px solid #7f1d1d' };
    }
    if (isSelected) {
      return {
        bgcolor: '#fef08a',
        color: '#000',
        border: `2px solid ${accent}`,
        boxShadow: `0 0 20px ${glow}`,
      };
    }
    if (isVip) {
      return {
        bgcolor: 'transparent',
        color: '#fcd34d',
        border: '2px solid #f59e0b',
        background: 'linear-gradient(145deg,#78350f,#92400e)',
      };
    }
    if (theme === 'diamond') {
      return {
        bgcolor: 'rgba(15,23,42,0.9)',
        color: accent,
        border: `1px solid ${accent}`,
      };
    }
    return {
      bgcolor: 'rgba(30,41,59,0.85)',
      color: '#e2e8f0',
      border: `1px solid ${accent}55`,
    };
  };

  const screenLabel = () => {
    const labels = {
      arena: '▬▬▬ IMAX ЭКРАН ▬▬▬',
      tunnel: '════ НЕОН ЭКРАН ════',
      diamond: '◆ VIP ЭКРАН ◆',
      amphitheater: '▬ АМФИТЕАТР ▬',
      wave: '～ ВОЛНА ЭКРАН ～',
    };
    return labels[theme] || 'ЭКРАН';
  };

  return (
    <Box sx={{ position: 'relative' }}>
      {theme === 'tunnel' && (
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            background: `linear-gradient(90deg, transparent, ${glow}, transparent)`,
            pointerEvents: 'none',
            opacity: 0.25,
          }}
        />
      )}

      <Typography
        variant="overline"
        align="center"
        display="block"
        sx={{
          letterSpacing: theme === 'diamond' ? 8 : 4,
          color: accent,
          fontWeight: 800,
          mb: 1,
          textShadow: `0 0 24px ${glow}`,
        }}
      >
        {screenLabel()}
      </Typography>

      <Box
        sx={{
          height: 8,
          width: theme === 'diamond' ? '60%' : '85%',
          mx: 'auto',
          mb: 5,
          borderRadius: 4,
          background: `linear-gradient(90deg, transparent, ${accent}, transparent)`,
          boxShadow: `0 0 30px ${glow}`,
        }}
      />

      {seatsPerRow.map((seatsInRow, rowIndex) => {
        const row = rowIndex + 1;
        const isVip = (config.vip_rows || []).includes(row);
        return (
          <Box
            key={row}
            sx={{
              display: 'flex',
              alignItems: 'center',
              mb: theme === 'tunnel' ? 0.8 : 1.2,
              pl: `${rowOffset(rowIndex, seatsInRow)}px`,
              transition: 'padding 0.2s',
            }}
          >
            <Typography
              sx={{
                minWidth: 36,
                mr: 1,
                textAlign: 'right',
                fontWeight: 700,
                fontSize: '0.75rem',
                color: isVip ? '#fbbf24' : '#64748b',
              }}
            >
              {row}
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'nowrap', gap: 0.5 }}>
              {Array.from({ length: seatsInRow }).map((_, seatIndex) => {
                const seat = seatIndex + 1;
                const isOccupied = occupiedSeats.some(
                  (o) => o.row === row && o.seat === seat
                );
                const isSelected = selectedSeats.some(
                  (s) => s.row === row && s.seat === seat
                );
                const styles = seatStyle(row, seat, isOccupied, isSelected, isVip);

                return (
                  <MotionButton
                    key={seat}
                    variant="contained"
                    size="small"
                    disabled={isOccupied}
                    onClick={() =>
                      onSeatClick(row, seat, isVip ? basePrice + 100 : basePrice)
                    }
                    whileHover={!isOccupied ? { scale: 1.25, zIndex: 2 } : {}}
                    whileTap={!isOccupied ? { scale: 0.92 } : {}}
                    sx={{
                      width: theme === 'tunnel' ? 32 : 36,
                      height: theme === 'tunnel' ? 32 : 36,
                      minWidth: 'auto',
                      borderRadius:
                        theme === 'diamond'
                          ? '4px'
                          : theme === 'wave'
                          ? '30% 70% 50% 50% / 40% 50% 60% 40%'
                          : '50%',
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      p: 0,
                      ...styles,
                    }}
                  >
                    {seat}
                  </MotionButton>
                );
              })}
            </Box>
          </Box>
        );
      })}

      <Box sx={{ display: 'flex', justifyContent: 'center', gap: 3, mt: 4, flexWrap: 'wrap' }}>
        {[
          { label: 'Свободно', c: accent },
          { label: 'VIP', c: '#f59e0b' },
          { label: 'Выбрано', c: '#fef08a' },
          { label: 'Занято', c: '#7f1d1d' },
        ].map((item) => (
          <Box key={item.label} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box
              sx={{
                width: 14,
                height: 14,
                borderRadius: '50%',
                bgcolor: item.c,
                border: '1px solid #334155',
              }}
            />
            <Typography variant="caption" color="grey.500">
              {item.label}
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
};

export default HallSeatMap;
