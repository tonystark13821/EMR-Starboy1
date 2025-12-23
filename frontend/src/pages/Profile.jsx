import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Container, Paper, Typography, TextField, Button, Box, Divider, Grid, Chip } from '@mui/material';
import Navbar from '../components/Navbar';
import SaveIcon from '@mui/icons-material/Save';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import config from '../config'; // 👈 Uses your config file

function Profile() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Edit State
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({});

  // Check Permissions: You can edit if it's YOUR profile OR you are Super Admin
  const currentUserRole = localStorage.getItem('role');
  const loggedInUsername = localStorage.getItem('username'); // Use username or ID to check ownership if needed
  
  // Logic: Allow edit if Super Admin OR if it's the user's own profile (backend also verifies this)
  const isSuperAdmin = currentUserRole === 'Super Admin Doctor';
  
  // We will check if the profile loaded belongs to the logged-in user once data is fetched.
  // Ideally, we'd compare IDs, but we'll rely on the isSuperAdmin check or simply enable the button
  // and let the backend reject unauthorized edits for robust security.
  // For UI convenience:
  const canEdit = isSuperAdmin || (userData && userData.username === loggedInUsername);

  useEffect(() => {
    fetchProfile();
  }, [id]);

  const fetchProfile = async () => {
    const token = localStorage.getItem('token');
    try {
      const res = await axios.get(`${config.BACKEND_URL}/api/profile/${id}/`, {
        headers: { 'Authorization': `Token ${token}` }
      });
      setUserData(res.data);
      
      // Pre-fill form data
      setFormData({
        display_name: res.data.first_name,
        degree: res.data.profile?.degree || '',
        contact_number: res.data.profile?.contact_number || '',
        about: res.data.profile?.about || ''
      });
      setLoading(false);
    } catch (err) {
      console.error(err);
      alert("Failed to load profile. Please try logging in again.");
      navigate('/dashboard');
    }
  };

  const handleSave = async () => {
    const token = localStorage.getItem('token');
    try {
      await axios.put(`${config.BACKEND_URL}/api/profile/${id}/update/`, formData, {
        headers: { 'Authorization': `Token ${token}` }
      });
      alert("Profile Updated Successfully!");
      setEditMode(false);
      fetchProfile(); // Refresh data to show changes
      
      // If we updated our own name, update localStorage so Navbar updates too
      if (userData.username === loggedInUsername) {
          localStorage.setItem('display_name', formData.display_name);
      }
      
    } catch (err) {
      alert("Update failed. " + (err.response?.data?.error || "Server Error"));
    }
  };

  if (loading) return <p style={{ padding: '20px' }}>Loading Profile...</p>;

  return (
    <>
      <Navbar />
      <Container maxWidth="md" sx={{ mb: 10 }}>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/dashboard')} sx={{ mb: 2 }}>
          Back to Dashboard
        </Button>

        <Paper elevation={3} sx={{ p: 4 }}>
          
          {/* HEADER */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
            <div>
              <Typography variant="h4" fontWeight="bold" color="primary">
                {userData.first_name || userData.username}
              </Typography>
              <Chip label={userData.role_name} color="secondary" sx={{ mt: 1 }} />
            </div>
            
            {/* Show Edit button if permitted and not currently editing */}
            {canEdit && !editMode && (
              <Button variant="outlined" onClick={() => setEditMode(true)}>
                Edit Profile
              </Button>
            )}
          </Box>

          <Divider sx={{ mb: 3 }} />

          <Grid container spacing={3}>
            
            {/* USERNAME (Read Only) */}
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="textSecondary">Username</Typography>
              <Typography variant="h6">@{userData.username}</Typography>
            </Grid>

            {/* DISPLAY NAME (Editable) */}
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="textSecondary">Display Name</Typography>
              {editMode ? (
                <TextField fullWidth size="small" value={formData.display_name} onChange={(e) => setFormData({...formData, display_name: e.target.value})} />
              ) : (
                <Typography variant="h6">{userData.first_name || 'N/A'}</Typography>
              )}
            </Grid>

            {/* DEGREE (Editable) */}
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="textSecondary">Degree / Qualification</Typography>
              {editMode ? (
                <TextField fullWidth size="small" placeholder="e.g. MBBS, MD" value={formData.degree} onChange={(e) => setFormData({...formData, degree: e.target.value})} />
              ) : (
                <Typography variant="body1">{userData.profile?.degree || 'N/A'}</Typography>
              )}
            </Grid>

            {/* CONTACT (Editable) */}
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="textSecondary">Contact Number</Typography>
              {editMode ? (
                <TextField fullWidth size="small" placeholder="+91..." value={formData.contact_number} onChange={(e) => setFormData({...formData, contact_number: e.target.value})} />
              ) : (
                <Typography variant="body1">{userData.profile?.contact_number || 'N/A'}</Typography>
              )}
            </Grid>

            {/* ABOUT (Editable) */}
            <Grid item xs={12}>
              <Typography variant="subtitle2" color="textSecondary">About / Bio</Typography>
              {editMode ? (
                <TextField fullWidth multiline rows={4} placeholder="Write a short bio..." value={formData.about} onChange={(e) => setFormData({...formData, about: e.target.value})} />
              ) : (
                <Typography variant="body1" sx={{ fontStyle: 'italic', bgcolor: '#f9f9f9', p: 2, borderRadius: 1 }}>
                  {userData.profile?.about || 'No details provided yet.'}
                </Typography>
              )}
            </Grid>

            {/* SAVE BUTTONS */}
            {editMode && (
              <Grid item xs={12}>
                <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
                  <Button variant="contained" color="success" startIcon={<SaveIcon />} onClick={handleSave}>
                    Save Changes
                  </Button>
                  <Button variant="text" color="error" onClick={() => setEditMode(false)}>
                    Cancel
                  </Button>
                </Box>
              </Grid>
            )}

          </Grid>
        </Paper>
      </Container>
    </>
  );
}

export default Profile;