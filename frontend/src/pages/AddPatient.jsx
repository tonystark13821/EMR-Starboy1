import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

const BACKEND_URL = "https://studious-happiness-7vx7p7rrr965hr49v-8000.app.github.dev"

function AddPatient() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    date_of_birth: '',
    gender: 'Male',
    contact_number: '',
    address: '',
    medical_history: ''
  })

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const token = localStorage.getItem('token')
    
    try {
      await axios.post(`${BACKEND_URL}/api/patients/`, formData, {
        headers: { 'Authorization': `Token ${token}` }
      })
      alert("Patient Added Successfully!")
      navigate('/dashboard')
    } catch (error) {
      alert("Error adding patient. Check console.")
      console.error(error)
    }
  }

  return (
    <div style={{ padding: '40px', maxWidth: '500px', margin: '0 auto' }}>
      <h2>Add New Patient</h2>
      <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '15px' }}>
        <input name="first_name" placeholder="First Name" onChange={handleChange} required style={{padding: '8px'}} />
        <input name="last_name" placeholder="Last Name" onChange={handleChange} required style={{padding: '8px'}} />
        
        <label>Date of Birth:</label>
        <input name="date_of_birth" type="date" onChange={handleChange} required style={{padding: '8px'}} />
        
        <select name="gender" onChange={handleChange} style={{padding: '8px'}}>
          <option value="Male">Male</option>
          <option value="Female">Female</option>
          <option value="Other">Other</option>
        </select>

        <input name="contact_number" placeholder="Phone Number" onChange={handleChange} required style={{padding: '8px'}} />
        <textarea name="address" placeholder="Address" onChange={handleChange} required style={{padding: '8px'}} />
        <textarea name="medical_history" placeholder="Medical History (Optional)" onChange={handleChange} style={{padding: '8px'}} />

        <button type="submit" style={{ padding: '10px', backgroundColor: '#28a745', color: 'white', border: 'none', cursor: 'pointer' }}>
          Save Patient
        </button>
      </form>
    </div>
  )
}

export default AddPatient