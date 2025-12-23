import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import PatientDetails from './pages/PatientDetails'
import AddPatient from './pages/AddPatient'
import EditPatient from './pages/EditPatient'
import BookAppointment from './pages/BookAppointment' 
import AppointmentDetails from './pages/AppointmentDetails'
import RegisterStaff from './pages/RegisterStaff'
import Profile from './pages/Profile' 
import DoctorDesk from './pages/DoctorDesk' 
import PrescriptionPage from './pages/PrescriptionPage'
import HospitalSettings from './pages/HospitalSettings' // 🟢 1. IMPORT ADDED

function App() {
  return (
    <Router>
      <Routes>
        {/* Login Page */}
        <Route path="/" element={<Login />} />

        {/* Dashboard */}
        <Route path="/dashboard" element={<Dashboard />} />

        {/* Staff Management */}
        <Route path="/register-staff" element={<RegisterStaff />} />

        {/* User Profile */}
        <Route path="/profile/:id" element={<Profile />} />

        {/* 🟢 2. NEW ROUTE: Hospital Settings (For Admin to set Print Details) */}
        <Route path="/settings" element={<HospitalSettings />} />

        {/* Patient Management */}
        <Route path="/add-patient" element={<AddPatient />} />
        <Route path="/patients/:id/edit" element={<EditPatient />} />
        <Route path="/patients/:id" element={<PatientDetails />} />

        {/* Appointment Management */}
        <Route path="/book-appointment" element={<BookAppointment />} />
        
        {/* Appointment Details */}
        <Route path="/appointments/:id" element={<AppointmentDetails />} />
        
        {/* Doctor Desk (Consultation) */}
        <Route path="/doctor-desk/:id" element={<DoctorDesk />} />
        <Route path="/desk/:id" element={<DoctorDesk />} /> {/* Alias */}

        {/* Prescription Page */}
        <Route path="/prescription/:id" element={<PrescriptionPage />} />
        
      </Routes>
    </Router>
  )
}

export default App