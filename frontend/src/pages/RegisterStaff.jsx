import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { 
  Container, Paper, Typography, TextField, Button, 
  MenuItem, Box, Alert, Table, TableBody, TableCell, 
  TableHead, TableRow, IconButton, Chip, Tooltip, InputAdornment 
} from '@mui/material';

// Icons
import DeleteIcon from '@mui/icons-material/Delete';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import SecurityIcon from '@mui/icons-material/Security';
import EditIcon from '@mui/icons-material/Edit';
import VpnKeyIcon from '@mui/icons-material/VpnKey';
import BadgeIcon from '@mui/icons-material/Badge';
import SortIcon from '@mui/icons-material/Sort';
import VisibilityIcon from '@mui/icons-material/Visibility';
import DomainIcon from '@mui/icons-material/Domain'; // 🟢 Icon for Hospital Settings

import Navbar from '../components/Navbar'; 

const BACKEND_URL = "https://studious-happiness-7vx7p7rrr965hr49v-8000.app.github.dev";

function RegisterStaff() {
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({ username: '', display_name: '', password: '', role: 'Receptionist' });
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [staffList, setStaffList] = useState([]);
  const [refresh, setRefresh] = useState(false);
  
  // Sort State
  const [sortBy, setSortBy] = useState('role'); 

  const currentUser = localStorage.getItem('username'); 
  const isGodMode = currentUser === 'starboy2121';

  // Fetch Staff
  useEffect(() => {
    const fetchStaff = async () => {
      const token = localStorage.getItem('token');
      try {
        const res = await axios.get(`${BACKEND_URL}/api/staff/`, {
          headers: { 'Authorization': `Token ${token}` }
        });
        setStaffList(res.data);
      } catch (err) {
        console.error("Failed to load staff list");
      }
    };
    fetchStaff();
  }, [refresh]); 

  // --- SORTING LOGIC ---
  const getSortedStaff = () => {
    const sorted = [...staffList];
    if (sortBy === 'name') {
      sorted.sort((a, b) => {
        const nameA = (a.display_name || a.username).toLowerCase();
        const nameB = (b.display_name || b.username).toLowerCase();
        return nameA.localeCompare(nameB);
      });
    } else {
      const roleOrder = { 
        'Super Admin Doctor': 1, 
        'Admin Doctor': 2, 
        'Doctor': 3, 
        'Receptionist': 4 
      };
      sorted.sort((a, b) => (roleOrder[a.role] || 99) - (roleOrder[b.role] || 99));
    }
    return sorted;
  };

  const handleSubmit = async () => {
    const token = localStorage.getItem('token');
    setMsg({ type: '', text: '' });
    try {
      await axios.post(`${BACKEND_URL}/api/register-staff/`, formData, {
        headers: { 'Authorization': `Token ${token}` }
      });
      setMsg({ type: 'success', text: `Success! Added ${formData.display_name || formData.username}.` });
      setFormData({ username: '', display_name: '', password: '', role: 'Receptionist' }); 
      setRefresh(!refresh); 
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.error || "Failed to add user." });
    }
  };

  const handleDelete = async (id, username) => {
    if(!window.confirm(`Are you sure you want to delete ${username}?`)) return;
    const token = localStorage.getItem('token');
    try {
      await axios.delete(`${BACKEND_URL}/api/staff/${id}/`, { headers: { 'Authorization': `Token ${token}` } });
      setRefresh(!refresh); 
    } catch (err) { alert("Failed to delete user."); }
  };

  const handleToggleAdmin = async (id) => {
    const token = localStorage.getItem('token');
    try {
      await axios.post(`${BACKEND_URL}/api/staff/${id}/promote/`, {}, { headers: { 'Authorization': `Token ${token}` } });
      setRefresh(!refresh); 
    } catch (err) { alert(err.response?.data?.error || "Action failed"); }
  };

  const handleRename = async (id, oldName) => {
    const newName = window.prompt(`Enter new USERNAME for ${oldName}:`, oldName);
    if (!newName || newName === oldName) return; 
    const token = localStorage.getItem('token');
    try {
      await axios.put(`${BACKEND_URL}/api/staff/${id}/rename/`, { username: newName }, { headers: { 'Authorization': `Token ${token}` } });
      setRefresh(!refresh);
      alert("Username updated!");
    } catch (err) { alert("Failed to update username."); }
  };

  const handleUpdateDisplayName = async (id, oldDisplayName) => {
    const newName = window.prompt(`Enter new DISPLAY NAME for ${oldDisplayName}:`, oldDisplayName);
    if (!newName || newName === oldDisplayName) return; 
    const token = localStorage.getItem('token');
    try {
      await axios.put(`${BACKEND_URL}/api/staff/${id}/update-name/`, { display_name: newName }, { headers: { 'Authorization': `Token ${token}` } });
      setRefresh(!refresh);
      alert("Display Name updated!");
    } catch (err) { alert("Failed to update display name."); }
  };

  const handleChangePassword = async (id, username) => {
    const newPass = window.prompt(`Enter NEW PASSWORD for user ${username}:`);
    if (!newPass) return; 
    const token = localStorage.getItem('token');
    try {
      await axios.put(`${BACKEND_URL}/api/staff/${id}/change-password/`, { password: newPass }, { headers: { 'Authorization': `Token ${token}` } });
      alert(`Password changed for ${username}!`);
    } catch (err) { alert("Failed to change password. (Min 4 chars)"); }
  };

  return (
    <>
      <Navbar />

      <Container maxWidth="md" sx={{ mb: 10 }}>
        
        {/* HEADER AREA */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2} mt={3}>
          <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/dashboard')}>
            Back to Dashboard
          </Button>

          {/* 🟢 NEW BUTTON: Hospital Settings (Visible to Admins) */}
          {(isGodMode || currentUser === 'admin') && (
            <Button 
              variant="outlined" 
              color="secondary" 
              startIcon={<DomainIcon />} 
              onClick={() => navigate('/settings')}
            >
              Hospital & Print Profile
            </Button>
          )}
        </Box>

        {/* --- ADD NEW USER --- */}
        <Paper elevation={3} sx={{ p: 4, mb: 4 }}>
          <Typography variant="h5" fontWeight="bold" gutterBottom color="primary">👥 Add New Staff</Typography>
          {msg.text && <Alert severity={msg.type} sx={{ mb: 2 }}>{msg.text}</Alert>}
          
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            <TextField label="Display Name" size="small" value={formData.display_name} onChange={(e) => setFormData({...formData, display_name: e.target.value})} sx={{ flex: 1, minWidth: '200px' }} />
            <TextField label="Username" size="small" value={formData.username} onChange={(e) => setFormData({...formData, username: e.target.value})} sx={{ flex: 1, minWidth: '150px' }} />
            <TextField label="Password" type="password" size="small" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} sx={{ flex: 1, minWidth: '150px' }} />
            <TextField select label="Role" size="small" value={formData.role} onChange={(e) => setFormData({...formData, role: e.target.value})} sx={{ width: '150px' }}>
              <MenuItem value="Receptionist">Receptionist</MenuItem>
              <MenuItem value="Doctor">Doctor</MenuItem>
            </TextField>
            <Button variant="contained" onClick={handleSubmit}>Create</Button>
          </Box>
        </Paper>

        {/* --- STAFF LIST --- */}
        <Paper elevation={3} sx={{ p: 0, overflow: 'hidden' }}>
          
          {/* Header Row with Sort Option */}
          <Box sx={{ p: 2, bgcolor: '#f5f5f5', borderBottom: '1px solid #ddd', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6">📋 Staff Hierarchy</Typography>
            
            <TextField 
              select 
              size="small" 
              value={sortBy} 
              onChange={(e) => setSortBy(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SortIcon fontSize="small" />
                  </InputAdornment>
                ),
              }}
              sx={{ width: '180px', bgcolor: 'white' }}
            >
              <MenuItem value="role">Sort by Role</MenuItem>
              <MenuItem value="name">Sort by Name</MenuItem>
            </TextField>
          </Box>

          <Table>
            <TableHead>
              <TableRow>
                <TableCell><strong>Name & Username</strong></TableCell>
                <TableCell><strong>Role</strong></TableCell>
                <TableCell align="right"><strong>Actions</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {getSortedStaff().map((staff) => (
                <TableRow key={staff.id} hover>
                  <TableCell>
                    <Typography variant="body1" fontWeight="bold">{staff.display_name || staff.username}</Typography>
                    <Typography variant="caption" color="textSecondary">@{staff.username}</Typography>
                    {staff.role === 'Super Admin Doctor' && " 👑"}
                    {staff.role === 'Admin Doctor' && " ⭐"}
                  </TableCell>
                  
                  <TableCell>
                    <Chip 
                      label={staff.role} size="small" 
                      color={
                        staff.role === 'Super Admin Doctor' ? 'error' : 
                        staff.role === 'Admin Doctor' ? 'secondary' : 
                        'primary'
                      } 
                      variant={staff.role === 'Receptionist' ? 'outlined' : 'filled'}
                    />
                  </TableCell>
                  
                  <TableCell align="right">
                    
                    {/* View Profile Button */}
                    <Tooltip title="View Profile">
                      <IconButton onClick={() => navigate(`/profile/${staff.id}`)} color="info">
                        <VisibilityIcon />
                      </IconButton>
                    </Tooltip>

                    {isGodMode && (
                      <>
                        <Tooltip title="Edit Display Name">
                          <IconButton onClick={() => handleUpdateDisplayName(staff.id, staff.display_name)} color="primary"><BadgeIcon /></IconButton>
                        </Tooltip>
                        <Tooltip title="Change Username">
                          <IconButton onClick={() => handleRename(staff.id, staff.username)} sx={{ color: '#666' }}><EditIcon /></IconButton>
                        </Tooltip>
                        <Tooltip title="Reset Password">
                          <IconButton onClick={() => handleChangePassword(staff.id, staff.username)} color="secondary"><VpnKeyIcon /></IconButton>
                        </Tooltip>
                        {(staff.role === 'Doctor' || staff.role === 'Admin Doctor') && (
                          <Tooltip title={staff.role === 'Admin Doctor' ? "Demote" : "Promote"}>
                            <IconButton onClick={() => handleToggleAdmin(staff.id)} color="warning">
                              {staff.role === 'Admin Doctor' ? <SecurityIcon /> : <VerifiedUserIcon />}
                            </IconButton>
                          </Tooltip>
                        )}
                        <IconButton color="error" onClick={() => handleDelete(staff.id, staff.username)}><DeleteIcon /></IconButton>
                      </>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>
      </Container>
    </>
  );
}

export default RegisterStaff;