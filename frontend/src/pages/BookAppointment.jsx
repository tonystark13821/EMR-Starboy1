import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import dayjs from 'dayjs';
import config from '../config'; 

// MUI Imports
import { 
  Box, 
  Button, 
  TextField, 
  Typography, 
  Autocomplete, 
  Container,
  Paper 
} from '@mui/material';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { MobileTimePicker } from '@mui/x-date-pickers/MobileTimePicker';

import Navbar from '../components/Navbar'; 

function BookAppointment() {
  const navigate = useNavigate();
  
  // Data State
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]); 
  const [loading, setLoading] = useState(true);

  // Form State
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [selectedDoctor, setSelectedDoctor] = useState(null); 
  const [date, setDate] = useState(dayjs());
  const [time, setTime] = useState(dayjs());
  const [reason, setReason] = useState('');

  // Fetch Data on Load
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/');
      return;
    }

    const fetchData = async () => {
      try {
        // 1. Fetch Patients
        const patRes = await axios.get(`${config.BACKEND_URL}/api/patients/`, {
          headers: { 'Authorization': `Token ${token}` }
        });
        setPatients(patRes.data);

        // 2. Fetch Staff (to filter Doctors)
        const staffRes = await axios.get(`${config.BACKEND_URL}/api/staff/`, {
            headers: { 'Authorization': `Token ${token}` }
        });
        
        // Filter: Only show users with role "Doctor" (is_staff) or "Admin" (is_superuser)
        const docList = staffRes.data.filter(u => u.is_staff || u.is_superuser);
        setDoctors(docList);

        setLoading(false);
      } catch (err) {
        console.error("Error loading data", err);
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate]);

  // Handle Form Submit
  const handleConfirmBooking = async () => {
    if (!selectedPatient) {
      alert("Please select a patient.");
      return;
    }
    if (!selectedDoctor) {
      alert("Please select a doctor.");
      return;
    }

    const token = localStorage.getItem('token');
    
    // Prepare Payload
    const appointmentData = {
      patient: selectedPatient.id,
      doctor: selectedDoctor.id, 
      date: date.format('YYYY-MM-DD'), // Backend still needs ISO format
      time: time.format('HH:mm'),
      reason: reason
    };

    try {
      await axios.post(`${config.BACKEND_URL}/api/appointments/create/`, appointmentData, {
        headers: { 
            'Authorization': `Token ${token}`,
            'Content-Type': 'application/json'
        }
      });
      alert("Appointment Booked Successfully!");
      navigate('/dashboard'); 
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data) {
        alert("Backend Error: " + JSON.stringify(err.response.data));
      } else {
        alert("Error: " + err.message);
      }
    }
  };

  // Helper to format Doctor Name cleanly
  const formatDoctorName = (name) => {
    if (!name) return "";
    if (name.toLowerCase().startsWith('dr.')) return name;
    if (name.toLowerCase().startsWith('dr ')) return name; 
    return `Dr. ${name}`;
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Navbar /> 
      
      <Container maxWidth="sm" sx={{ mt: 4, mb: 4 }}>
        <Paper elevation={3} sx={{ p: 3 }}>
          
          <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold', mb: 3, color: '#1976d2' }}>
            📅 Book Appointment
          </Typography>

          <Box component="form" sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            
            {/* 1. SEARCHABLE PATIENT SELECT */}
            <Autocomplete
              disablePortal
              id="patient-search"
              options={patients}
              getOptionLabel={(option) => `${option.first_name} ${option.last_name} (ID: ${option.id})`}
              loading={loading}
              value={selectedPatient}
              onChange={(event, newValue) => setSelectedPatient(newValue)}
              renderInput={(params) => (
                <TextField {...params} label="Select Patient" placeholder="Search patient..." />
              )}
            />

            {/* 2. SEARCHABLE DOCTOR SELECT */}
            <Autocomplete
              disablePortal
              id="doctor-search"
              options={doctors}
              getOptionLabel={(option) => formatDoctorName(option.display_name)}
              loading={loading}
              value={selectedDoctor}
              onChange={(event, newValue) => setSelectedDoctor(newValue)}
              renderInput={(params) => (
                <TextField {...params} label="Select Doctor" placeholder="Search doctor..." />
              )}
            />

            {/* 3. DATE PICKER (Updated Format) */}
            <DatePicker 
              label="Date"
              format="DD/MM/YYYY" 
              value={date}
              onChange={(newValue) => setDate(newValue)}
              slotProps={{ textField: { fullWidth: true } }}
            />

            {/* 4. TIME PICKER */}
            <MobileTimePicker
              label="Time"
              value={time}
              onChange={(newValue) => setTime(newValue)}
              slotProps={{ textField: { fullWidth: true } }}
            />

            {/* 5. REASON INPUT */}
            <TextField
              label="Reason for visit"
              multiline
              rows={3}
              fullWidth
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />

            {/* BUTTONS */}
            <Button 
              variant="contained" 
              size="large" 
              onClick={handleConfirmBooking}
              sx={{ mt: 1, height: 50, fontWeight: 'bold' }}
            >
              Confirm Booking
            </Button>

            <Button 
              variant="text" 
              color="error"
              onClick={() => navigate('/dashboard')}
            >
              Cancel
            </Button>

          </Box>
        </Paper>
      </Container>
    </LocalizationProvider>
  );
}

export default BookAppointment;