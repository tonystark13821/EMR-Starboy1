import React from 'react';
import { Box, Typography, Grid } from '@mui/material';

const PrintLayout = ({ patient, doctorProfile, hospitalProfile, diagnosis, rxList, invList, adviceList }) => {
  const currentDate = new Date().toLocaleDateString('en-IN', {
    day: 'numeric', month: 'long', year: 'numeric'
  });

  return (
    <div className="print-only" style={{ 
        fontFamily: '"Times New Roman", Times, serif', 
        color: 'black',
        height: '100%',
        boxSizing: 'border-box'
    }}>
      
      {/* 1. HEADER SECTION (Doctor & Hospital Details) */}
      <Box sx={{ borderBottom: '3px solid #000', pb: 1.5, mb: 2 }}>
        <Grid container justifyContent="space-between" alignItems="flex-start">
          
          {/* Doctor Profile */}
          <Grid item xs={6}>
            <Typography variant="h4" sx={{ fontWeight: 'bold', textTransform: 'uppercase', mb: 0.5, letterSpacing: 0.5 }}>
              {doctorProfile?.name || "Dr. Name"}
            </Typography>
            <Typography variant="body1" sx={{ fontSize: '1.1rem', fontWeight: '500' }}>
              {doctorProfile?.degree || "MBBS"}
            </Typography>
            <Typography variant="body2" sx={{ fontSize: '1rem' }}>
              <strong>Reg. No:</strong> {doctorProfile?.regNo || "123456"}
            </Typography>
          </Grid>

          {/* Hospital Profile */}
          <Grid item xs={6} sx={{ textAlign: 'right' }}>
            <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#1a237e' }}>
              {hospitalProfile?.name || "HOSPITAL NAME"}
            </Typography>
            <Typography variant="body2" sx={{ fontSize: '1rem' }}>
              {hospitalProfile?.address || "Address Line 1"}
            </Typography>
            <Typography variant="body2" sx={{ fontSize: '1rem' }}>
              {hospitalProfile?.city || "City - Pin"}
            </Typography>
            <Typography variant="body2" sx={{ fontSize: '1rem' }}>
              {hospitalProfile?.contact || "Ph: 99999 99999"}
            </Typography>
          </Grid>

        </Grid>
      </Box>

      {/* 2. PATIENT DETAILS ROW */}
      <Box sx={{ border: '1px solid #000', p: 1, mb: 3, borderRadius: '4px', backgroundColor: '#f9f9f9' }}>
        <Grid container spacing={2}>
          <Grid item xs={6}>
            <Typography variant="body1" sx={{ fontSize: '1.1rem' }}>
              <strong>Name:</strong> {patient?.first_name} {patient?.last_name}
            </Typography>
            <Typography variant="body1" sx={{ fontSize: '1.1rem' }}>
              <strong>Age/Sex:</strong> {patient?.age} Y / {patient?.gender}
            </Typography>
          </Grid>
          <Grid item xs={6} sx={{ textAlign: 'right' }}>
            <Typography variant="body1" sx={{ fontSize: '1.1rem' }}>
              <strong>Date:</strong> {currentDate}
            </Typography>
            <Typography variant="body1" sx={{ fontSize: '1.1rem' }}>
              <strong>Diagnosis:</strong> {diagnosis || 'General Checkup'}
            </Typography>
          </Grid>
        </Grid>
      </Box>

      {/* 3. PRESCRIPTION TABLE (Rx) */}
      {rxList && rxList.length > 0 && (
        <Box sx={{ mb: 3 }}>
          <Typography variant="h4" sx={{ fontWeight: 'bold', fontStyle: 'italic', mb: 0.5, fontFamily: 'serif' }}>
            Rx
          </Typography>
          
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '1.1rem' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #000', textAlign: 'left', backgroundColor: '#eee' }}>
                <th style={{ padding: '8px', width: '40%' }}>Medicine Name</th>
                <th style={{ padding: '8px', width: '15%' }}>Dosage</th>
                <th style={{ padding: '8px', width: '20%' }}>Duration</th>
                <th style={{ padding: '8px', width: '25%' }}>Instruction</th>
              </tr>
            </thead>
            <tbody>
              {rxList.map((item, index) => (
                <tr key={index} style={{ borderBottom: '1px solid #ccc' }}>
                  <td style={{ padding: '8px', fontWeight: 'bold' }}>{item.name}</td>
                  <td style={{ padding: '8px' }}>{item.freq}</td>
                  <td style={{ padding: '8px' }}>{item.dur}</td>
                  <td style={{ padding: '8px', fontStyle: 'italic' }}>{item.instr}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Box>
      )}

      {/* 4. COLUMNS: INVESTIGATIONS & ADVICE (Side by Side to save space) */}
      <Grid container spacing={4}>
        {invList && invList.length > 0 && (
          <Grid item xs={6}>
            <Box sx={{ mb: 2 }}>
              <Typography variant="h6" sx={{ fontWeight: 'bold', textDecoration: 'underline', mb: 0.5 }}>
                INVESTIGATIONS
              </Typography>
              <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '1.1rem' }}>
                {invList.map((item, index) => (
                  <li key={index} style={{ marginBottom: '3px' }}>{item}</li>
                ))}
              </ul>
            </Box>
          </Grid>
        )}

        {adviceList && adviceList.length > 0 && (
          <Grid item xs={6}>
            <Box sx={{ mb: 2 }}>
              <Typography variant="h6" sx={{ fontWeight: 'bold', textDecoration: 'underline', mb: 0.5 }}>
                ADVICE
              </Typography>
              <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '1.1rem' }}>
                {adviceList.map((item, index) => (
                  <li key={index} style={{ marginBottom: '3px' }}>{item}</li>
                ))}
              </ul>
            </Box>
          </Grid>
        )}
      </Grid>

      {/* 5. FOOTER / SIGNATURE */}
      <div style={{ position: 'absolute', bottom: 0, left: 0, width: '100%', padding: '0 20px 30px 20px' }}>
        <Grid container justifyContent="space-between" alignItems="flex-end">
          <Grid item>
            <Typography variant="caption" sx={{ fontStyle: 'italic', color: '#555' }}>
              Generated by DoctorDesk System
            </Typography>
          </Grid>
          <Grid item sx={{ textAlign: 'center' }}>
            <Box sx={{ height: 50 }} /> {/* Space for signature */}
            <Box sx={{ borderTop: '2px solid #000', width: '200px', pt: 1 }}>
              <Typography variant="body1" sx={{ fontWeight: 'bold', fontSize: '1.1rem' }}>
                {doctorProfile?.name || "Doctor Signature"}
              </Typography>
              <Typography variant="caption">
                (Signature)
              </Typography>
            </Box>
          </Grid>
        </Grid>
      </div>

    </div>
  );
};

export default PrintLayout;