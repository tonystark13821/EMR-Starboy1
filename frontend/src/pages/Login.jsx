import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Container, Paper, TextField, Button, Typography, Alert, Box } from '@mui/material';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import config from '../config'; // 👈 Import the central config file

function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault(); // Prevent page refresh
    console.log("Attempting to login...");

    try {
      // 👇 Use the URL from config.js
      const response = await axios.post(`${config.BACKEND_URL}/api/login/`, {
        username: username,
        password: password
      });

      console.log("Success!", response.data);
      
      // 1. Save Token
      localStorage.setItem('token', response.data.token);

      // 2. Save User Details
      localStorage.setItem('role', response.data.role);
      localStorage.setItem('username', response.data.username);
      
      // 👇 Save Display Name (Solves the "Welcome, [username]" issue)
      localStorage.setItem('display_name', response.data.display_name);

      // 3. Redirect
      navigate('/dashboard');
      
    } catch (err) {
      console.error("Login Error:", err);
      
      if (err.response) {
        // Server responded with an error (e.g., Wrong Password)
        setError(`Login Failed: ${err.response.data.error || "Invalid credentials"}`);
      } else if (err.request) {
        // Network error (Server down or CORS issue)
        setError("Login Failed! Network Error. Is the Backend running?");
      } else {
        setError("Login Failed! Error: " + err.message);
      }
    }
  };

  return (
    <Container maxWidth="xs" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', height: '100vh' }}>
      <Paper elevation={3} style={{ padding: '30px', textAlign: 'center', borderRadius: '15px' }}>
        <Box display="flex" justifyContent="center" alignItems="center" gap={1} mb={2}>
          <LocalHospitalIcon color="primary" fontSize="large" />
          <Typography variant="h5" fontWeight="bold" color="textSecondary">Hospital Login</Typography>
        </Box>
        
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <form onSubmit={handleLogin}>
          <TextField 
            label="Username" fullWidth margin="normal" 
            value={username} onChange={(e) => setUsername(e.target.value)} 
            required
          />
          <TextField 
            label="Password" type="password" fullWidth margin="normal" 
            value={password} onChange={(e) => setPassword(e.target.value)} 
            required
          />
          
          <Button 
            type="submit"
            variant="contained" color="primary" fullWidth 
            style={{ marginTop: '20px', padding: '10px', fontWeight: 'bold' }} 
          >
            Login
          </Button>
        </form>
        
        <Typography variant="caption" display="block" sx={{ mt: 2, color: '#888' }}>
          *Admin users login as <b>Doctor</b><br/>*Normal users login as <b>Receptionist</b>
        </Typography>
      </Paper>
    </Container>
  );
}

export default Login;