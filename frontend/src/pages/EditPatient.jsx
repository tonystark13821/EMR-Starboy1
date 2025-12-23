import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import axios from 'axios'

// MUI Components for a nice layout
import { Box, Button, TextField, Typography, Paper, Container, Grid } from '@mui/material'

const BACKEND_URL = "https://studious-happiness-7vx7p7rrr965hr49v-8000.app.github.dev"

function EditPatient() {
  const { id } = useParams() // Get the ID from the URL
  const navigate = useNavigate()
  
  const [loading, setLoading] = useState(true)
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    date_of_birth: '',
    gender: '',
    contact_number: '',
    address: '',
    medical_history: ''
  })

  // 1. Fetch Existing Data when page loads
  useEffect(() => {
    const fetchPatient = async () => {
      const token = localStorage.getItem('token')
      try {
        const res = await axios.get(`${BACKEND_URL}/api/patients/${id}/`, {
          headers: { 'Authorization': `Token ${token}` }
        })
        setFormData(res.data)
        setLoading(false)
      } catch (err) {
        alert("Error loading patient data")
        navigate('/dashboard')
      }
    }
    fetchPatient()
  }, [id, navigate])

  // 2. Handle Input Changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  // 3. Save Changes (PUT Request)
  const handleSubmit = async (e) => {
    e.preventDefault()
    const token = localStorage.getItem('token')
    
    try {
      await axios.put(`${BACKEND_URL}/api/patients/${id}/`, formData, {
        headers: { 'Authorization': `Token ${token}` }
      })
      alert("Patient updated successfully!")
      navigate(`/patients/${id}`) // Go back to the profile
    } catch (err) {
      console.error(err)
      alert("Error updating patient. Please check the inputs.")
    }
  }

  if (loading) return <p style={{padding: '20px'}}>Loading patient data...</p>

  return (
    <Container maxWidth="sm" style={{ marginTop: '40px' }}>
      <Paper elevation={3} style={{ padding: '30px' }}>
        <Typography variant="h4" gutterBottom style={{ fontWeight: 'bold', color: '#1976d2' }}>
          ✏️ Edit Patient
        </Typography>
        
        <form onSubmit={handleSubmit}>
          <Grid container spacing={2}>
            
            {/* First Name */}
            <Grid item xs={6}>
              <TextField
                fullWidth
                label="First Name"
                name="first_name"
                value={formData.first_name}
                onChange={handleChange}
                required
              />
            </Grid>

            {/* Last Name */}
            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Last Name"
                name="last_name"
                value={formData.last_name}
                onChange={handleChange}
                required
              />
            </Grid>

            {/* Date of Birth & Gender (Read-only for safety or editable) */}
            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Date of Birth"
                type="date"
                name="date_of_birth"
                value={formData.date_of_birth}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={6}>
               <TextField
                select
                fullWidth
                label="Gender"
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                SelectProps={{ native: true }}
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </TextField>
            </Grid>

            {/* Contact Info */}
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Phone Number"
                name="contact_number"
                value={formData.contact_number}
                onChange={handleChange}
                required
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Address"
                name="address"
                multiline
                rows={2}
                value={formData.address}
                onChange={handleChange}
                required
              />
            </Grid>

            {/* Buttons */}
            <Grid item xs={12} style={{ marginTop: '20px', display: 'flex', gap: '10px' }}>
              <Button type="submit" variant="contained" color="primary" fullWidth size="large">
                Save Changes
              </Button>
              <Button 
                variant="outlined" 
                color="secondary" 
                fullWidth 
                size="large"
                onClick={() => navigate(`/patients/${id}`)}
              >
                Cancel
              </Button>
            </Grid>

          </Grid>
        </form>
      </Paper>
    </Container>
  )
}

export default EditPatient