import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import axios from 'axios'
import dayjs from 'dayjs' // For date formatting

// Material UI Components
import { 
  Box, Typography, Paper, Button, Container, Grid, 
  Divider, Chip, Card, CardContent 
} from '@mui/material'

import Navbar from '../components/Navbar'; // 👈 Added Navbar
import config from '../config'; // 👈 Added Config

function PatientDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  
  const [patient, setPatient] = useState(null)
  const [loading, setLoading] = useState(true)

  // 👇 Check User Role
  const userRole = localStorage.getItem('role');
  const isReceptionist = userRole === 'Receptionist';

  useEffect(() => {
    const fetchPatientData = async () => {
      const token = localStorage.getItem('token')
      try {
        // 👇 Use config.BACKEND_URL
        const res = await axios.get(`${config.BACKEND_URL}/api/patients/${id}/`, {
          headers: { 'Authorization': `Token ${token}` }
        })
        setPatient(res.data)
        setLoading(false)
      } catch (err) {
        console.error("Error fetching patient:", err)
        setLoading(false)
      }
    }
    fetchPatientData()
  }, [id])

  const handleDelete = async () => {
    if (!window.confirm("Are you sure? This will delete the patient and all their history.")) return
    
    const token = localStorage.getItem('token')
    try {
      // 👇 Use config.BACKEND_URL
      await axios.delete(`${config.BACKEND_URL}/api/patients/${id}/`, {
        headers: { 'Authorization': `Token ${token}` }
      })
      navigate('/dashboard')
    } catch (err) {
      alert("Error deleting patient: " + (err.response?.data?.error || "Permission Denied"))
    }
  }

  if (loading) return <p style={{padding: '20px'}}>Loading profile...</p>
  if (!patient) return <p style={{padding: '20px'}}>Patient not found.</p>

  return (
    <>
      <Navbar /> {/* 👈 Navbar Added */}

      <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
        
        {/* 1. TOP CARD: Patient Basic Info */}
        <Paper elevation={3} sx={{ p: 4, mb: 4, borderTop: '5px solid #28a745' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 1 }}>
                {patient.first_name} {patient.last_name}
              </Typography>
              <Typography variant="subtitle1" color="textSecondary">
                DOB: {patient.date_of_birth} | Gender: {patient.gender}
              </Typography>
              <Typography variant="body1" sx={{ mt: 2 }}>
                📞 <strong>Phone:</strong> {patient.contact_number}
              </Typography>
              <Typography variant="body1">
                🏠 <strong>Address:</strong> {patient.address}
              </Typography>
            </div>
            
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button variant="outlined" onClick={() => navigate(`/patients/${id}/edit`)}>
                Edit Profile
              </Button>
              
              {/* 👇 HIDE DELETE BUTTON FOR RECEPTIONISTS */}
              {!isReceptionist && (
                <Button variant="outlined" color="error" onClick={handleDelete}>
                  Delete
                </Button>
              )}
            </Box>
          </Box>
        </Paper>

        {/* 2. BOTTOM SECTION: Medical History (Timeline) */}
        <Typography variant="h5" sx={{ mb: 2, fontWeight: 'bold', color: '#333' }}>
          📂 Medical History & Visits
        </Typography>

        {patient.appointments && patient.appointments.length > 0 ? (
          <Grid container spacing={2}>
            {patient.appointments.map((apt) => (
              <Grid item xs={12} key={apt.id}>
                <Card variant="outlined" sx={{ 
                  borderLeft: apt.status === 'Completed' ? '5px solid #28a745' : '5px solid #007bff',
                  backgroundColor: apt.status === 'Completed' ? '#f9fcf9' : 'white'
                }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="h6" color="primary">
                        {dayjs(apt.date).format('MMMM D, YYYY')}
                      </Typography>
                      <Chip 
                        label={apt.status} 
                        color={apt.status === 'Completed' ? 'success' : apt.status === 'Cancelled' ? 'error' : 'warning'} 
                        size="small" 
                      />
                    </Box>
                    
                    <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                      Reason: {apt.reason}
                    </Typography>

                    {/* Show Doctor Notes if they exist */}
                    {apt.medical_notes && (
                      <Box sx={{ mt: 2, p: 2, bgcolor: '#f0f0f0', borderRadius: 1 }}>
                        <Typography variant="caption" sx={{ fontWeight: 'bold', color: '#555' }}>
                          👨‍⚕️ DOCTOR'S NOTES:
                        </Typography>
                        <Typography variant="body2" sx={{ mt: 0.5 }}>
                          {apt.medical_notes}
                        </Typography>
                      </Box>
                    )}

                    {/* Button to view full details */}
                    <Button 
                      size="small" 
                      sx={{ mt: 2 }} 
                      onClick={() => navigate(`/appointments/${apt.id}`)}
                    >
                      View Appointment Details →
                    </Button>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        ) : (
          <Paper sx={{ p: 4, textAlign: 'center', bgcolor: '#f5f5f5' }}>
            <Typography color="textSecondary">
              No medical history found for this patient.
            </Typography>
            <Button sx={{ mt: 2 }} variant="contained" onClick={() => navigate('/book-appointment')}>
              Book First Appointment
            </Button>
          </Paper>
        )}

        <Button sx={{ mt: 4 }} onClick={() => navigate('/dashboard')}>
          ← Back to Dashboard
        </Button>
      </Container>
    </>
  )
}

export default PatientDetails