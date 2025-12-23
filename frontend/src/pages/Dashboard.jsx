import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import dayjs from 'dayjs'
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter'
import config from '../config'

// Material UI Components
import { 
  Box, Typography, Paper, Button, Container, Grid, 
  Chip, Table, TableBody, TableCell, TableContainer, 
  TableHead, TableRow 
} from '@mui/material'

// Icons
// import PersonAddIcon from '@mui/icons-material/PersonAdd'; // 👈 Removed
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import GroupAddIcon from '@mui/icons-material/GroupAdd';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';

import Navbar from '../components/Navbar';

// Enable date comparison plugin
dayjs.extend(isSameOrAfter);

function Dashboard() {
  const navigate = useNavigate()
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)

  const userRole = localStorage.getItem('role')
  const isReceptionist = userRole === 'Receptionist'

  useEffect(() => {
    const fetchAppointments = async () => {
      const token = localStorage.getItem('token')
      try {
        const res = await axios.get(`${config.BACKEND_URL}/api/appointments/`, {
          headers: { 'Authorization': `Token ${token}` }
        })
        
        // Filter & Sort Logic
        const today = dayjs().startOf('day')
        
        const upcoming = res.data
          .filter(apt => dayjs(apt.date).isSameOrAfter(today))
          .sort((a, b) => {
             const dateA = dayjs(`${a.date}T${a.time}`)
             const dateB = dayjs(`${b.date}T${b.time}`)
             return dateA.diff(dateB)
          })

        setAppointments(upcoming)
        setLoading(false)
      } catch (err) {
        console.error("Error fetching appointments:", err)
        setLoading(false)
      }
    }
    fetchAppointments()
  }, [])

  const getStatusColor = (status) => {
    if (status === 'Completed') return 'success';
    if (status === 'Cancelled') return 'error';
    return 'primary';
  }

  // 👇 Helper to fix "Dr. Dr." issue
  const formatDoctorName = (name) => {
    if (!name) return "";
    // If name already starts with "Dr." or "dr ", just show the name. Otherwise add "Dr. "
    if (name.toLowerCase().startsWith('dr.')) return name;
    if (name.toLowerCase().startsWith('dr ')) return name; 
    return `Dr. ${name}`;
  };

  return (
    <>
      <Navbar />
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        
        {/* 1. TOP ACTION BUTTONS */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} md={4}>
            <Button 
              fullWidth 
              variant="contained" 
              color="primary" 
              // startIcon={<PersonAddIcon />} // 👈 Removed the icon
              sx={{ p: 2, fontSize: '1rem' }}
              onClick={() => navigate('/add-patient')}
            >
              + Add New Patient
            </Button>
          </Grid>
          <Grid item xs={12} md={4}>
            <Button 
              fullWidth 
              variant="contained" 
              color="secondary" 
              startIcon={<CalendarMonthIcon />}
              sx={{ p: 2, fontSize: '1rem' }}
              onClick={() => navigate('/book-appointment')}
            >
               Book Appointment
            </Button>
          </Grid>
          
          {!isReceptionist && (
            <Grid item xs={12} md={4}>
              <Button 
                fullWidth 
                variant="outlined" 
                startIcon={<GroupAddIcon />}
                sx={{ p: 2, fontSize: '1rem' }}
                onClick={() => navigate('/register-staff')}
              >
                 Manage Staff
              </Button>
            </Grid>
          )}
        </Grid>

        {/* 2. UPCOMING APPOINTMENTS SECTION */}
        <Paper elevation={3} sx={{ p: 3, borderRadius: 2 }}>
          <Box display="flex" alignItems="center" gap={1} mb={2}>
            <EventAvailableIcon color="primary" fontSize="large" />
            <Typography variant="h5" fontWeight="bold" color="text.primary">
              Upcoming Appointments
            </Typography>
          </Box>

          {loading ? (
            <Typography>Loading appointments...</Typography>
          ) : appointments.length === 0 ? (
            <Typography color="textSecondary" sx={{ py: 2 }}>
              No upcoming appointments found.
            </Typography>
          ) : (
            <TableContainer>
              <Table sx={{ minWidth: 650 }} aria-label="appointments table">
                <TableHead sx={{ bgcolor: '#f5f5f5' }}>
                  <TableRow>
                    <TableCell><strong>Date & Time</strong></TableCell>
                    <TableCell><strong>Patient Name</strong></TableCell>
                    <TableCell><strong>Doctor</strong></TableCell>
                    <TableCell><strong>Reason</strong></TableCell>
                    <TableCell><strong>Status</strong></TableCell>
                    <TableCell align="center"><strong>Action</strong></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {appointments.map((apt) => (
                    <TableRow key={apt.id} hover>
                      {/* Date & Time */}
                      <TableCell>
                        <Typography variant="body2" fontWeight="bold">
                          {dayjs(apt.date).format('DD/MM/YYYY')}
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                          {dayjs(apt.time, 'HH:mm:ss').format('h:mm A')}
                        </Typography>
                      </TableCell>
                      
                      {/* Patient Name */}
                      <TableCell>
                         <Typography variant="body1">{apt.patient_name}</Typography> 
                         <Typography variant="caption" color="textSecondary">ID: {apt.patient}</Typography>
                      </TableCell>

                      {/* Doctor Name - Fixed Logic */}
                      <TableCell>
                        {apt.doctor_name ? (
                            <Typography variant="body2" color="primary">
                                {formatDoctorName(apt.doctor_name)}
                            </Typography>
                        ) : (
                            <span style={{color:'gray'}}>Not Assigned</span>
                        )}
                      </TableCell>

                      {/* Reason */}
                      <TableCell sx={{ maxWidth: 200, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {apt.reason}
                      </TableCell>

                      {/* Status */}
                      <TableCell>
                        <Chip label={apt.status} color={getStatusColor(apt.status)} size="small" />
                      </TableCell>

                      {/* Action Button */}
                      <TableCell align="center">
                        <Button 
                          variant="outlined" 
                          size="small" 
                          startIcon={<VisibilityIcon />}
                          onClick={() => navigate(`/appointments/${apt.id}`)}
                        >
                          View/Edit
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Paper>

      </Container>
    </>
  )
}

export default Dashboard