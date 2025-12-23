import React from 'react';
import { AppBar, Toolbar, Typography, Button, Box } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import LogoutIcon from '@mui/icons-material/Logout';
import LiveClock from './LiveClock'; // 👈 Import the new LiveClock component

function Navbar() {  
  const navigate = useNavigate();

  // Get the "display_name" we saved during Login
  const displayName = localStorage.getItem('display_name') || localStorage.getItem('username') || "User";
  const userRole = localStorage.getItem('role');

  const handleLogout = () => {
    if(window.confirm("Are you sure you want to logout?")) {
      localStorage.clear();
      navigate('/');
    }
  };

  return (
    <AppBar position="static" sx={{ mb: 2 }}>
      <Toolbar>
        {/* Logo & Title */}
        <Box display="flex" alignItems="center" sx={{ flexGrow: 1, cursor: 'pointer' }} onClick={() => navigate('/dashboard')}>
          <LocalHospitalIcon sx={{ mr: 1, fontSize: 30 }} />
          <Typography variant="h6" component="div" fontWeight="bold">
            Hospital Manager
          </Typography>
        </Box>

        {/* Right Side: Clock, User Info & Logout */}
        <Box display="flex" alignItems="center" gap={3}>
          
          {/* 👇 Feature 1: Live Clock Display */}
          <LiveClock />

          <div style={{ textAlign: 'right' }}>
            <Typography variant="body1" fontWeight="bold" style={{ fontSize: '0.95rem' }}>
              Welcome, {displayName}
            </Typography>
            <Typography variant="caption" style={{ opacity: 0.8, display: 'block' }}>
              {userRole}
            </Typography>
          </div>

          <Button 
            color="inherit" 
            variant="outlined" 
            size="small" 
            startIcon={<LogoutIcon />}
            onClick={handleLogout}
            sx={{ borderColor: 'rgba(255,255,255,0.5)', '&:hover': { borderColor: 'white', backgroundColor: 'rgba(255,255,255,0.1)' } }}
          >
            Logout
          </Button>
        </Box>
      </Toolbar>
    </AppBar>
  );
}

export default Navbar;