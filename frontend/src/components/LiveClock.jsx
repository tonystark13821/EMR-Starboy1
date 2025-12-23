import React, { useState, useEffect } from 'react';
import { Box, Typography } from '@mui/material';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import dayjs from 'dayjs';

function LiveClock() {
  const [currentTime, setCurrentTime] = useState(dayjs());

  useEffect(() => {
    // Update time every second (1000ms)
    const timer = setInterval(() => {
      setCurrentTime(dayjs());
    }, 1000);

    // Cleanup interval when component unmounts
    return () => clearInterval(timer);
  }, []);

  return (
    <Box 
      sx={{ 
        display: 'flex', 
        alignItems: 'center', 
        gap: 1, 
        bgcolor: 'rgba(255, 255, 255, 0.15)', // Semi-transparent background
        padding: '5px 15px', 
        borderRadius: '20px',
        border: '1px solid rgba(255,255,255,0.3)'
      }}
    >
      <AccessTimeIcon fontSize="small" sx={{ color: 'white' }} />
      <Typography variant="body2" sx={{ color: 'white', fontWeight: 'bold', minWidth: '150px', textAlign: 'center' }}>
        {currentTime.format('DD/MM/YYYY hh:mm:ss A')}
      </Typography>
    </Box>
  );
}

export default LiveClock;