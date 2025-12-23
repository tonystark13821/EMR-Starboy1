import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import dayjs from 'dayjs';
import config from '../config'; 

// MUI Imports
import { 
  Container, Paper, Typography, Button, Box, Chip, Divider, Grid,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField, Autocomplete
} from '@mui/material';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { MobileTimePicker } from '@mui/x-date-pickers/MobileTimePicker';

// Icons
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import EventIcon from '@mui/icons-material/Event';
import CancelIcon from '@mui/icons-material/Cancel';
import EditCalendarIcon from '@mui/icons-material/EditCalendar';
import PersonIcon from '@mui/icons-material/Person';
import MedicalServicesIcon from '@mui/icons-material/MedicalServices'; 
import PlayCircleFilledWhiteIcon from '@mui/icons-material/PlayCircleFilledWhite'; 

import Navbar from '../components/Navbar';

function AppointmentDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  // Data State
  const [appointment, setAppointment] = useState(null);
  const [patient, setPatient] = useState(null); 
  const [doctors, setDoctors] = useState([]); 
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Reschedule Modal State
  const [openReschedule, setOpenReschedule] = useState(false);
  const [newDate, setNewDate] = useState(dayjs());
  const [newTime, setNewTime] = useState(dayjs());
  const [rescheduleDoctor, setRescheduleDoctor] = useState(null); 
  const [newReason, setNewReason] = useState(''); 

  // Role Check
  const userRole = localStorage.getItem('role');
  const isDoctorOrAdmin = userRole !== 'Receptionist';

  useEffect(() => {
    const fetchData = async () => {
      const token = localStorage.getItem('token');
      try {
        const aptRes = await axios.get(`${config.BACKEND_URL}/api/appointments/${id}/`, {
          headers: { 'Authorization': `Token ${token}` }
        });
        setAppointment(aptRes.data);
        
        setNewDate(dayjs(aptRes.data.date));
        setNewTime(dayjs(aptRes.data.time, 'HH:mm:ss'));
        setNewReason(aptRes.data.reason); 

        if (aptRes.data.patient) {
            const patRes = await axios.get(`${config.BACKEND_URL}/api/patients/${aptRes.data.patient}/`, {
            headers: { 'Authorization': `Token ${token}` }
            });
            setPatient(patRes.data);
        }

        const staffRes = await axios.get(`${config.BACKEND_URL}/api/staff/`, {
            headers: { 'Authorization': `Token ${token}` }
        });
        const docList = staffRes.data.filter(u => u.is_staff || u.is_superuser);
        setDoctors(docList);
        
        const currentDoc = docList.find(d => d.id === aptRes.data.doctor);
        setRescheduleDoctor(currentDoc || null);
        
        setLoading(false);
      } catch (err) {
        console.error("Error fetching details:", err);
        setError("Failed to load details.");
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleCancel = async () => {
    if (!window.confirm("Are you sure you want to cancel this appointment?")) return;
    const token = localStorage.getItem('token');
    try {
      await axios.put(`${config.BACKEND_URL}/api/appointments/${id}/`, 
        { status: 'Cancelled' }, 
        { headers: { 'Authorization': `Token ${token}` } }
      );
      alert("Appointment Cancelled");
      navigate('/dashboard');
    } catch (err) {
      alert("Failed to cancel appointment");
    }
  };

  const handleConfirmReschedule = async () => {
    if (!rescheduleDoctor) { alert("Please select a doctor."); return; }
    if (!newReason.trim()) { alert("Please enter a reason."); return; }

    const token = localStorage.getItem('token');
    try {
      await axios.put(`${config.BACKEND_URL}/api/appointments/${id}/`, 
        { 
          date: newDate.format('YYYY-MM-DD'), 
          time: newTime.format('HH:mm'), 
          doctor: rescheduleDoctor.id, 
          reason: newReason, 
          status: 'Scheduled' 
        }, 
        { headers: { 'Authorization': `Token ${token}` } }
      );
      alert("Rescheduled Successfully!");
      setOpenReschedule(false);
      window.location.reload(); 
    } catch (err) {
      alert("Failed to reschedule: " + (err.response?.data?.error || "Server Error"));
    }
  };

  const formatDoctorName = (name) => {
    if (!name) return "Not Assigned";
    if (name.toLowerCase().startsWith('dr.')) return name;
    if (name.toLowerCase().startsWith('dr ')) return name; 
    return `Dr. ${name}`;
  };

  if (loading) return <Typography sx={{ p: 4 }}>Loading details...</Typography>;
  if (error) return <Typography sx={{ p: 4, color: 'red' }}>{error}</Typography>;

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Navbar />
      <Container maxWidth="sm" sx={{ mb: 4 }}>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/dashboard')} sx={{ mb: 2 }}>
          Back to Dashboard
        </Button>

        <Paper elevation={3} sx={{ p: 4, borderRadius: 2 }}>
          
          {/* HEADER */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
            <EventIcon color="primary" sx={{ fontSize: 40 }} />
            <div>
              <Typography variant="h5" fontWeight="bold">Appointment Details</Typography>
              <Chip 
                label={appointment.status} 
                color={appointment.status === 'Cancelled' ? 'error' : appointment.status === 'Completed' ? 'success' : 'primary'} 
                size="small" 
                sx={{ mt: 0.5 }}
              />
            </div>
          </Box>
          <Divider sx={{ my: 2 }} />

          {/* DETAILS */}
          <Box sx={{ mb: 3, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <PersonIcon color="action" />
              <Typography variant="h6" fontWeight="bold">
                {patient ? `${patient.first_name} ${patient.last_name}` : `Patient ID: ${appointment.patient}`}
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <MedicalServicesIcon color="success" />
              <Typography variant="h6" fontWeight="bold" color="success.main">
                {formatDoctorName(appointment.doctor_name)}
              </Typography>
            </Box>
            
            <Box sx={{ ml: 4 }}>
                <Typography variant="body1" color="textSecondary" gutterBottom>
                <strong>Reason:</strong> {appointment.reason}
                </Typography>
                <Typography variant="h6" sx={{ mt: 1 }}>
                📅 {dayjs(appointment.date).format('DD/MM/YYYY')} <br/> 
                ⏰ {dayjs(appointment.time, 'HH:mm:ss').format('h:mm A')}
                </Typography>
            </Box>
          </Box>

          {/* ACTIONS */}
          <Grid container spacing={2}>
            {/* 👇 UPDATED: Adjusted Size to Normal */}
            {isDoctorOrAdmin && appointment.status !== 'Cancelled' && (
              <Grid item xs={12}>
                <Button 
                  variant="contained" 
                  color="success" 
                  fullWidth 
                  // Removed 'size="large"' and reduced custom font sizing
                  startIcon={<PlayCircleFilledWhiteIcon />} 
                  onClick={() => navigate(`/doctor-desk/${id}`)}
                  sx={{ py: 1, fontWeight: 'bold' }} 
                >
                  Start Consultation
                </Button>
              </Grid>
            )}

            <Grid item xs={12}>
              <Button 
                variant="outlined" 
                fullWidth 
                startIcon={<EditCalendarIcon />} 
                onClick={() => setOpenReschedule(true)}
                disabled={appointment.status !== 'Scheduled'}
              >
                Reschedule
              </Button>
            </Grid>
            <Grid item xs={12}>
              <Button 
                variant="outlined" 
                color="error" 
                fullWidth 
                startIcon={<CancelIcon />} 
                onClick={handleCancel}
                disabled={appointment.status !== 'Scheduled'}
              >
                Cancel Appointment
              </Button>
            </Grid>
          </Grid>
        </Paper>

        {/* RESCHEDULE DIALOG */}
        <Dialog open={openReschedule} onClose={() => setOpenReschedule(false)}>
          <DialogTitle fontWeight="bold">📅 Reschedule Appointment</DialogTitle>
          <DialogContent sx={{ minWidth: 320, display: 'flex', flexDirection: 'column', gap: 3, mt: 1 }}>
            <Typography variant="body2" color="textSecondary">Update details below.</Typography>
            <Autocomplete
              disablePortal
              options={doctors}
              getOptionLabel={(option) => formatDoctorName(option.display_name)}
              value={rescheduleDoctor}
              onChange={(event, newValue) => setRescheduleDoctor(newValue)}
              renderInput={(params) => <TextField {...params} label="Select Doctor" />}
            />
            <DatePicker label="New Date" format="DD/MM/YYYY" value={newDate} onChange={(newValue) => setNewDate(newValue)} slotProps={{ textField: { fullWidth: true } }} />
            <MobileTimePicker label="New Time" value={newTime} onChange={(newValue) => setNewTime(newValue)} slotProps={{ textField: { fullWidth: true } }} />
            <TextField label="Update Reason" multiline rows={2} fullWidth value={newReason} onChange={(e) => setNewReason(e.target.value)} />
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setOpenReschedule(false)} color="error">Cancel</Button>
            <Button onClick={handleConfirmReschedule} variant="contained" color="primary">Confirm Change</Button>
          </DialogActions>
        </Dialog>

      </Container>
    </LocalizationProvider>
  );
}

export default AppointmentDetails;