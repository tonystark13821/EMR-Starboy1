import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Box, Typography, Paper, Container, Grid, TextField, Button, 
  Divider, Snackbar, Alert 
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import BuildingIcon from '@mui/icons-material/Domain';
import Navbar from '../components/Navbar';
import config from '../config'; // Ensure you have your config file

const HospitalSettings = () => {
  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState({ open: false, msg: '', type: 'success' });

  // Default State
  const [profile, setProfile] = useState({
    hospital_name: '',
    address: '',
    city: '',
    contact_no: '',
    email: '',
    // Default Doctor Details (Useful for single-doctor clinics)
    default_dr_name: '',
    default_dr_degree: '',
    default_dr_reg: '',
  });

  // 1. Fetch Existing Settings on Load
  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const token = localStorage.getItem('token');
      // Replace with your actual API endpoint
      const res = await axios.get(`${config.BACKEND_URL}/api/hospital-profile/`, {
        headers: { 'Authorization': `Token ${token}` }
      });
      if(res.data) setProfile(res.data);
    } catch (err) {
      console.error("Failed to load settings", err);
      // Fallback: Check LocalStorage if API fails (Optional)
      const saved = localStorage.getItem('HOSPITAL_PROFILE_LOCAL');
      if (saved) setProfile(JSON.parse(saved));
    }
  };

  // 2. Handle Save
  const handleSave = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      // Replace with your actual API endpoint
      await axios.post(`${config.BACKEND_URL}/api/hospital-profile/`, profile, {
        headers: { 'Authorization': `Token ${token}` }
      });
      
      // Also save to LocalStorage for redundancy/speed
      localStorage.setItem('HOSPITAL_PROFILE_LOCAL', JSON.stringify(profile));
      
      setNotification({ open: true, msg: '✅ Hospital Profile Updated Successfully!', type: 'success' });
    } catch (err) {
      console.error("Save failed", err);
      // Fallback save to LocalStorage even if API fails
      localStorage.setItem('HOSPITAL_PROFILE_LOCAL', JSON.stringify(profile));
      setNotification({ open: true, msg: '⚠️ Saved locally (Backend connection failed)', type: 'warning' });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  return (
    <Box sx={{ bgcolor: '#f5f5f5', minHeight: '100vh', pb: 5 }}>
      <Navbar />
      <Container maxWidth="md" sx={{ pt: 4 }}>
        
        <Paper sx={{ p: 4, borderRadius: 2 }}>
          <Box display="flex" alignItems="center" gap={2} mb={3}>
            <BuildingIcon color="primary" fontSize="large" />
            <Typography variant="h5" fontWeight="bold">Hospital & Print Settings</Typography>
          </Box>
          <Divider sx={{ mb: 4 }} />

          <Typography variant="h6" color="primary" gutterBottom>🏥 Hospital Details (For Letterhead)</Typography>
          <Grid container spacing={3} mb={4}>
            <Grid item xs={12}>
              <TextField fullWidth label="Hospital Name" name="hospital_name" value={profile.hospital_name} onChange={handleChange} placeholder="e.g. Lifeline Multispeciality Hospital" />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth label="Address Line" name="address" value={profile.address} onChange={handleChange} placeholder="e.g. Plot No. 45, Main Road" />
            </Grid>
            <Grid item xs={6}>
              <TextField fullWidth label="City & Pincode" name="city" value={profile.city} onChange={handleChange} placeholder="e.g. Kolhapur - 416234" />
            </Grid>
            <Grid item xs={6}>
              <TextField fullWidth label="Contact Numbers / Email" name="contact_no" value={profile.contact_no} onChange={handleChange} placeholder="e.g. +91 9876543210" />
            </Grid>
          </Grid>

          <Typography variant="h6" color="primary" gutterBottom>👨‍⚕️ Default Doctor Details (Signature)</Typography>
          <Grid container spacing={3} mb={4}>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Doctor Name" name="default_dr_name" value={profile.default_dr_name} onChange={handleChange} placeholder="Dr. Swaraj Khanadare" />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Qualification / Degree" name="default_dr_degree" value={profile.default_dr_degree} onChange={handleChange} placeholder="MBBS, MD (Gen. Med)" />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Registration Number" name="default_dr_reg" value={profile.default_dr_reg} onChange={handleChange} placeholder="MMC-2024/01/1234" />
            </Grid>
          </Grid>

          <Box display="flex" justifyContent="flex-end">
            <Button 
              variant="contained" 
              color="primary" 
              size="large" 
              startIcon={<SaveIcon />} 
              onClick={handleSave}
              disabled={loading}
            >
              {loading ? "Saving..." : "Save Profile"}
            </Button>
          </Box>
        </Paper>

        <Snackbar open={notification.open} autoHideDuration={4000} onClose={() => setNotification({ ...notification, open: false })}>
          <Alert severity={notification.type} variant="filled">{notification.msg}</Alert>
        </Snackbar>

      </Container>
    </Box>
  );
};

export default HospitalSettings;