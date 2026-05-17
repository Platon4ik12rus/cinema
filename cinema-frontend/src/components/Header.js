import React from 'react';
import { AppBar, Toolbar, Typography, Button, Box } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';

const Header = () => {
  return (
    <AppBar
      position="fixed"
      sx={{
        background: 'rgba(10,10,18,0.85)',
        backdropFilter: 'blur(16px)',
        borderBottom: '1px solid rgba(99,102,241,0.2)',
        boxShadow: 'none',
      }}
    >
      <Toolbar sx={{ justifyContent: 'space-between', px: { xs: 2, md: 4 } }}>
        <Typography
          variant="h6"
          component={RouterLink}
          to="/"
          sx={{
            fontWeight: 900,
            textDecoration: 'none',
            color: '#fff',
            letterSpacing: 3,
            background: 'linear-gradient(90deg,#a5b4fc,#f472b6)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          SUPER 8
        </Typography>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, md: 2 } }}>
          <Button color="inherit" component={RouterLink} to="/">
            Афиша
          </Button>
          <Button
            color="inherit"
            component={RouterLink}
            to="/admin"
            startIcon={<AdminPanelSettingsIcon />}
            sx={{ color: '#94a3b8' }}
          >
            Админ
          </Button>
          <Button
            variant="contained"
            component={RouterLink}
            to="/"
            sx={{
              background: 'linear-gradient(90deg,#6366f1,#ec4899)',
              fontWeight: 700,
              display: { xs: 'none', sm: 'inline-flex' },
            }}
          >
            Купить билет
          </Button>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Header;
