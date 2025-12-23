import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import config from '../config'; 

// MUI Imports
import { 
  Box, Typography, Paper, Grid, Container, Button, 
  CircularProgress, Card, CardContent, 
  TextField, Avatar, FormControlLabel, Checkbox, IconButton, Divider, Chip, Stack
} from '@mui/material';

// Icons
import SaveIcon from '@mui/icons-material/Save';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh'; 
import MonitorHeartIcon from '@mui/icons-material/MonitorHeart';
import BiotechIcon from '@mui/icons-material/Biotech';
import AssignmentIndIcon from '@mui/icons-material/AssignmentInd';
import ScienceIcon from '@mui/icons-material/Science';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import AccessibilityNewIcon from '@mui/icons-material/AccessibilityNew';
import MedicalServicesIcon from '@mui/icons-material/MedicalServices';
import HistoryEduIcon from '@mui/icons-material/HistoryEdu';
import SendIcon from '@mui/icons-material/Send'; 
import DescriptionIcon from '@mui/icons-material/Description';
import PlaylistAddCheckIcon from '@mui/icons-material/PlaylistAddCheck';
import MedicationIcon from '@mui/icons-material/Medication';
import CloudUploadIcon from '@mui/icons-material/CloudUpload'; 
import AttachFileIcon from '@mui/icons-material/AttachFile';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import LightbulbIcon from '@mui/icons-material/Lightbulb';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import StarIcon from '@mui/icons-material/Star'; // For Essential items

import Navbar from '../components/Navbar';
import MedicalHistoryInput from '../components/MedicalHistoryInput'; 
import HopiGenerator from '../components/HopiGenerator';

// 🟢 CONFIGURATION & LISTS
const DEFAULT_OPTIONS = {
  complaint: ["Fever", "Headache", "Abdominal Pain", "Cough", "Cold", "Vomiting", "Body Ache", "Weakness", "Chest Pain", "Breathlessness"],
  past: ["Hypertension (HTN)", "Diabetes Mellitus (DM)", "Asthma", "TB", "Thyroid", "Jaundice", "Typhoid", "None"],
  family: ["Hypertension", "Diabetes", "Heart Disease", "Asthma", "Cancer", "None"],
  negative: ["No Allergies", "No Drug Allergy", "No Surgery History"],
  bowel: ["Regular", "Constipation", "Diarrhea", "Irregular"],
  bladder: ["Normal", "Burning", "Frequency", "Urgency"],
  sleep: ["Normal", "Insomnia", "Disturbed"],
  appetite: ["Good", "Poor", "Increased"],
  diagnosis: ["Viral Fever", "Acute Gastroenteritis", "URTI", "Typhoid", "Malaria", "Dengue", "Essential HTN", "Type 2 DM"]
};

const SHORTCUTS = {
  past: ["HTN", "DM", "Asthma", "TB", "None"],
  family: ["HTN", "DM", "Heart", "None"],
  negative: ["No Allergies", "No Surgery"],
  bowel: ["Regular", "Constipation"],
  bladder: ["Normal", "Burning"],
  sleep: ["Normal", "Insomnia"],
  appetite: ["Good", "Poor"],
  diagnosis: ["Viral Fever", "Typhoid", "URTI", "UTI"]
};

// 🟢 UPDATED AI DATABASE (Categorized)
// _essential: Must do (Cost effective/Critical)
// _optional: Add-on (If symptoms persist/Differential)
const AI_DIAGNOSTIC_DB = {
    "fever": { 
        prov: ["Viral Fever", "Typhoid"], 
        diff: ["Dengue", "Malaria", "UTI"],
        inv_essential: ["CBC", "Urine Routine"], 
        inv_optional: ["Widal Test", "MP Smear", "Dengue NS1"],
        rx_essential: ["Tab. Paracetamol 650mg (TDS)", "Plenty of Fluids"],
        rx_optional: ["Tab. Antibiotic (If bacterial)", "Tepid Sponging"]
    },
    "cough": { 
        prov: ["URTI", "Acute Bronchitis"], 
        diff: ["Pneumonia", "Allergic Rhinitis"],
        inv_essential: ["Clinical Exam (Chest)"], 
        inv_optional: ["CXR PA View", "Sputum AFB", "CBC"],
        rx_essential: ["Steam Inhalation", "Warm Saline Gargles"],
        rx_optional: ["Syp. Dextromethorphan", "Tab. Cetirizine"]
    },
    "headache": { 
        prov: ["Tension Headache", "Migraine"], 
        diff: ["Sinusitis", "Refractive Error"],
        inv_essential: ["BP Monitoring"], 
        inv_optional: ["Eye Checkup", "CT Brain (if red flags)"],
        rx_essential: ["Tab. Paracetamol", "Rest in Dark Room"],
        rx_optional: ["Tab. Naproxen", "Tab. Pantoprazole"]
    },
    "abdominal pain": { 
        prov: ["Acute Gastritis", "APD"], 
        diff: ["Renal Colic", "Appendicitis"],
        inv_essential: ["USG Abdomen"], 
        inv_optional: ["S. Amylase", "LFT", "KFT"],
        rx_essential: ["Tab. Pantoprazole 40mg", "Tab. Dicyclomine"],
        rx_optional: ["Syp. Antacid", "Probiotics"]
    },
    "vomiting": { 
        prov: ["Acute Gastroenteritis"], 
        diff: ["Food Poisoning"],
        inv_essential: ["S. Electrolytes"], 
        inv_optional: ["Stool Routine", "RBS"],
        rx_essential: ["Tab. Ondansetron", "ORS Sachets"],
        rx_optional: ["Inj. Pantoprazole", "Probiotics"]
    },
    "hypertension": { 
        prov: ["Essential Hypertension"], 
        diff: ["Secondary Hypertension"],
        inv_essential: ["ECG", "Lipid Profile"], 
        inv_optional: ["Echo", "Fundoscopy"],
        rx_essential: ["Tab. Amlodipine 5mg", "Salt Restriction"],
        rx_optional: ["Tab. Telmisartan"]
    }
};

const compactInputSx = {
  '& .MuiInputBase-root': { fontSize: '0.9rem', backgroundColor: '#fff', minHeight: '36px' },
  '& .MuiInputBase-input': { padding: '6px 10px !important' },
  '& .MuiInputLabel-root': { fontSize: '0.85rem', transform: 'translate(12px, 9px) scale(1)' },
  '& .MuiInputLabel-shrink': { transform: 'translate(12px, -7px) scale(0.75)' },
  '& .MuiAutocomplete-inputRoot': { padding: '2px 8px !important' }
};

const SectionHeader = ({ icon, title, color }) => (
    <Box display="flex" alignItems="center" gap={1.5} mb={2} mt={1} pb={1} borderBottom="1px solid #f0f0f0">
        {icon}
        <Typography variant="subtitle2" fontWeight="800" letterSpacing={0.5} color={color || "primary"} textTransform="uppercase">
            {title}
        </Typography>
    </Box>
);

const MiniLabel = ({ children }) => (
    <Typography variant="caption" fontWeight="700" color="textSecondary" display="block" mb={0.5} ml={0.5}>
        {children}
    </Typography>
);

function DoctorDesk() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(true);
  const [patient, setPatient] = useState(null);
  const [allHistoryOptions, setAllHistoryOptions] = useState([]); 
  const [saving, setSaving] = useState(false);
  const [activeSystem, setActiveSystem] = useState('CNS');
  const [hopiModalOpen, setHopiModalOpen] = useState(false);

  // Upload State
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  // Chat & AI State
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState([
    { sender: 'ai', text: 'Hello Doctor. How can I help you with this case?' }
  ]);
  
  // 🟢 UPDATED STATE FOR CATEGORIZED AI
  const [aiSuggestions, setAiSuggestions] = useState({ 
      prov: [], diff: [], 
      inv_essential: [], inv_optional: [], 
      rx_essential: [], rx_optional: [] 
  });
  
  const [selectedInv, setSelectedInv] = useState(new Set());
  const [selectedRx, setSelectedRx] = useState(new Set());

  const chatEndRef = useRef(null);

  const [formData, setFormData] = useState({
    chief_complaint: '', hopi: '', 
    past_history: '', family_history: '', negative_history: '',
    bowel_habits: '', bladder_habits: '', sleep: '', appetite: '',
    temperature: '', pulse: '', respiratory_rate: '', spo2: '',
    blood_pressure: '', weight: '', height: '', bmi: '',
    pallor: '', icterus: '', cyanosis: '', clubbing: '', edema: '', lymphadenopathy: '',
    physical_other: '', 
    cns_exam: '', cvs_exam: '', rs_exam: '', abdomen_exam: '',
    lab_findings: '', provisional_diagnosis: '', differential_diagnosis: '',
    auto_summary: '' 
  });

  useEffect(() => { fetchData(); }, [id]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  // 🟢 LIVE AI DIAGNOSTIC ENGINE (UPDATED FOR CATEGORIES)
  useEffect(() => {
      const analyzeTimer = setTimeout(() => {
          const symptoms = (formData.chief_complaint || '') + ' ' + (formData.hopi || '');
          const lowerSym = symptoms.toLowerCase();
          
          let newProv = new Set();
          let newDiff = new Set();
          
          let newInvEss = new Set();
          let newInvOpt = new Set();
          
          let newRxEss = new Set();
          let newRxOpt = new Set();

          Object.keys(AI_DIAGNOSTIC_DB).forEach(key => {
              if (lowerSym.includes(key)) {
                  const data = AI_DIAGNOSTIC_DB[key];
                  data.prov.forEach(p => newProv.add(p));
                  data.diff.forEach(d => newDiff.add(d));
                  
                  data.inv_essential.forEach(i => newInvEss.add(i));
                  data.inv_optional.forEach(i => newInvOpt.add(i));
                  
                  data.rx_essential.forEach(r => newRxEss.add(r));
                  data.rx_optional.forEach(r => newRxOpt.add(r));
              }
          });

          if (newProv.size > 0 || newInvEss.size > 0) {
              setAiSuggestions({ 
                  prov: Array.from(newProv), 
                  diff: Array.from(newDiff),
                  inv_essential: Array.from(newInvEss), 
                  inv_optional: Array.from(newInvOpt),
                  rx_essential: Array.from(newRxEss), 
                  rx_optional: Array.from(newRxOpt) 
              });
          } else {
              setAiSuggestions({ prov: [], diff: [], inv_essential: [], inv_optional: [], rx_essential: [], rx_optional: [] });
          }

      }, 800); 
      return () => clearTimeout(analyzeTimer);
  }, [formData.chief_complaint, formData.hopi]);

  // 🟢 HANDLERS
  const handleAddDiagnosis = (diag, type) => {
      const field = type === 'prov' ? 'provisional_diagnosis' : 'differential_diagnosis';
      const current = formData[field] || '';
      if (!current.includes(diag)) {
          handleInputChange(field, current ? `${current}, ${diag}` : diag);
      }
  };

  const handleToggleInv = (item) => {
      const newSet = new Set(selectedInv);
      if (newSet.has(item)) newSet.delete(item);
      else newSet.add(item);
      setSelectedInv(newSet);
  };

  const handleToggleRx = (item) => {
      const newSet = new Set(selectedRx);
      if (newSet.has(item)) newSet.delete(item);
      else newSet.add(item);
      setSelectedRx(newSet);
  };

  useEffect(() => {
    if (formData.weight && formData.height) {
        const h_meters = formData.height / 100;
        const bmiVal = (formData.weight / (h_meters * h_meters)).toFixed(2);
        setFormData(prev => ({ ...prev, bmi: bmiVal }));
    }
  }, [formData.weight, formData.height]);

  const fetchData = async () => {
      const token = localStorage.getItem('token');
      try {
        const aptRes = await axios.get(`${config.BACKEND_URL}/api/appointments/${id}/`, { headers: { 'Authorization': `Token ${token}` } });
        setFormData(prev => ({ ...prev, ...aptRes.data }));
        if (aptRes.data.patient) {
            const patRes = await axios.get(`${config.BACKEND_URL}/api/patients/${aptRes.data.patient}/`, { headers: { 'Authorization': `Token ${token}` } });
            setPatient(patRes.data);
        }
        const histRes = await axios.get(`${config.BACKEND_URL}/api/history-options/`, { headers: { 'Authorization': `Token ${token}` } });
        setAllHistoryOptions(histRes.data);
        setLoading(false);
      } catch (err) { setLoading(false); }
  };

  const getOptions = (category, defaultKey) => {
    const dbOptions = allHistoryOptions.filter(opt => opt.category === category).map(o => o.text);
    return [...new Set([...dbOptions, ...DEFAULT_OPTIONS[defaultKey] || []])];
  };

  const handleAddNewOption = async (newText, category) => {
    const token = localStorage.getItem('token');
    try {
        const res = await axios.post(`${config.BACKEND_URL}/api/history-options/`, { text: newText, category }, { headers: { 'Authorization': `Token ${token}` } });
        setAllHistoryOptions(prev => [...prev, res.data]); 
    } catch (err) { console.error(err); }
  };

  const handleFileSelect = (e) => {
      if(e.target.files && e.target.files[0]) setSelectedFile(e.target.files[0]);
  };

  const handleFileUpload = async () => {
      if (!selectedFile) return;
      setUploading(true);
      const data = new FormData();
      data.append('file', selectedFile);
      data.append('appointment', id);
      try {
          const token = localStorage.getItem('token');
          await axios.post(`${config.BACKEND_URL}/api/appointments/upload/`, data, { headers: { 'Authorization': `Token ${token}`, 'Content-Type': 'multipart/form-data' } });
          alert("✅ Uploaded!"); setSelectedFile(null); setUploading(false);
      } catch (err) { alert("❌ Failed."); setUploading(false); }
  };

  const handleSendChat = () => {
    if (!chatInput.trim()) return;
    const userMsg = { sender: 'user', text: chatInput };
    setChatHistory(prev => [...prev, userMsg]);
    setChatInput('');
    setTimeout(() => {
        const aiMsg = { sender: 'ai', text: `ChatGPT: Based on clinical data, consider reviewing ${formData.chief_complaint || 'symptoms'}. Any drug allergies?` };
        setChatHistory(prev => [...prev, aiMsg]);
    }, 800);
  };

  const handleInputChange = (field, value) => setFormData(prev => ({ ...prev, [field]: value }));
  const handleHopiGenerated = (text) => handleInputChange('hopi', (formData.hopi ? formData.hopi + '\n' : '') + text);

  const generateAutoSummary = () => {
      const summary = `Patient ${patient?.first_name} ${patient?.last_name} (${patient?.age}y/${patient?.gender}) presented with ${formData.chief_complaint}.\n\nHistory: ${formData.hopi}\n\nVitals: BP ${formData.blood_pressure}, Pulse ${formData.pulse}\n\nDiagnosis: ${formData.provisional_diagnosis}`;
      handleInputChange('auto_summary', summary);
  };
  
  const handleSave = async () => {
    setSaving(true);
    const token = localStorage.getItem('token');
    try {
        await axios.put(`${config.BACKEND_URL}/api/appointments/${id}/`, formData, { headers: { 'Authorization': `Token ${token}` } });
        alert("✅ Data Saved!");
        setSaving(false);
    } catch (err) { alert("Error saving"); setSaving(false); }
  };

  // 🟢 NEXT BUTTON: Passes Diagnosis & Selections Correctly
  const handleNext = () => {
      navigate(`/prescription/${id}`, { 
          state: { 
              patient: patient,
              // 🟢 CRITICAL: Pass the diagnosis string for protocol matching
              diagnosis: formData.provisional_diagnosis, 
              aiContext: {
                  complaint: formData.chief_complaint,
                  diagnosis: formData.provisional_diagnosis
              },
              aiSuggestions: {
                  // Merge selected items (if any) with defaults
                  inv: Array.from(selectedInv).length > 0 ? Array.from(selectedInv) : [...aiSuggestions.inv_essential, ...aiSuggestions.inv_optional],
                  rx: Array.from(selectedRx).length > 0 ? Array.from(selectedRx) : [...aiSuggestions.rx_essential, ...aiSuggestions.rx_optional]
              }
          } 
      });
  };

  if (loading) return <Box p={4} display="flex" justifyContent="center"><CircularProgress /></Box>;

  return (
    <Box sx={{ backgroundColor: '#f4f6f8', minHeight: '100vh', pb: 10 }}>
      <Navbar />
      <Container maxWidth="xl" sx={{ pt: 2 }}>
        
        {/* HEADER */}
        <Paper elevation={0} sx={{ p: 1.5, mb: 2, borderRadius: 3, border: '1px solid #e0e0e0', display:'flex', justifyContent:'space-between', alignItems:'center', bgcolor: 'white' }}>
            <Box display="flex" alignItems="center" gap={2}>
                <IconButton size="small" onClick={() => navigate('/dashboard')}><ArrowBackIcon /></IconButton>
                <Avatar sx={{ bgcolor: '#1976d2', width: 40, height: 40 }}>{patient?.first_name ? patient.first_name[0] : 'P'}</Avatar>
                <Box>
                    <Typography variant="h6" fontWeight="bold" lineHeight={1.1}>{patient?.first_name} {patient?.last_name}</Typography>
                    <Typography variant="body2" color="textSecondary">{patient?.gender} | {patient?.age} Yrs | ID: {patient?.id}</Typography>
                </Box>
            </Box>
            <Box display="flex" gap={2}>
                <Button variant="outlined" color="primary" onClick={() => window.print()}>Print</Button>
                <Button variant="contained" color="primary" startIcon={<SaveIcon />} onClick={handleSave} disabled={saving}>{saving ? "Saving..." : "Save Draft"}</Button>
            </Box>
        </Paper>

        {/* VITALS */}
        <Paper elevation={0} sx={{ p: 2, mb: 3, borderRadius: 3, border: '1px solid #e0e0e0', bgcolor: '#fff' }}>
            <Box display="flex" alignItems="center" gap={1} mb={1.5}>
                <MonitorHeartIcon color="error" fontSize="small" />
                <Typography variant="subtitle2" fontWeight="800" textTransform="uppercase" color="text.primary">Vitals</Typography>
            </Box>
            <Grid container spacing={2}>
                {[{ label: 'Pulse', field: 'pulse' }, { label: 'BP', field: 'blood_pressure' }, { label: 'SpO2', field: 'spo2' }, { label: 'Temp', field: 'temperature' }, { label: 'Resp', field: 'respiratory_rate' }, { label: 'Height', field: 'height' }, { label: 'Weight', field: 'weight' }, { label: 'BMI', field: 'bmi', disabled: true }].map((item) => (
                    <Grid item xs={6} sm={4} md={1.5} key={item.field}>
                        <TextField label={item.label} fullWidth size="small" disabled={item.disabled} value={formData[item.field]} onChange={(e) => handleInputChange(item.field, e.target.value)} sx={compactInputSx} InputLabelProps={{ shrink: true }} />
                    </Grid>
                ))}
            </Grid>
        </Paper>

        <Grid container spacing={3}>
            
            {/* === LEFT COLUMN === */}
            <Grid item xs={12} md={7}>
                <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid #e0e0e0', height: '100%' }}>
                    <SectionHeader icon={<HistoryEduIcon fontSize="medium" color="primary"/>} title="Clinical History" />
                    
                    <Box mb={3}><MiniLabel>CHIEF COMPLAINT *</MiniLabel><MedicalHistoryInput category="Complaint" multiple={true} value={formData.chief_complaint} onChange={(v)=>handleInputChange('chief_complaint', v)} onAddNew={handleAddNewOption} options={getOptions('Complaint', 'complaint')} sx={compactInputSx} /></Box>
                    <Box mb={3}><Box display="flex" justifyContent="space-between" alignItems="center" mb={0.5}><MiniLabel>HOPI</MiniLabel><Button size="small" startIcon={<AutoFixHighIcon sx={{fontSize: 14}}/>} onClick={() => setHopiModalOpen(true)} sx={{ fontSize: '0.75rem', py: 0 }}>Auto-Generate</Button></Box><TextField fullWidth multiline minRows={4} value={formData.hopi} onChange={(e) => handleInputChange('hopi', e.target.value)} sx={{ ...compactInputSx, '& textarea': { resize: 'vertical' } }} placeholder="Detailed history..." /></Box>

                    <Box display="flex" flexDirection="column" gap={2} mb={3}>
                        <Box><MiniLabel>PAST HISTORY</MiniLabel><MedicalHistoryInput category="Past" value={formData.past_history} onChange={(v)=>handleInputChange('past_history', v)} onAddNew={handleAddNewOption} options={getOptions('Past', 'past')} shortcuts={SHORTCUTS.past} sx={compactInputSx} /></Box>
                        <Box><MiniLabel>FAMILY HISTORY</MiniLabel><MedicalHistoryInput category="Family" value={formData.family_history} onChange={(v)=>handleInputChange('family_history', v)} onAddNew={handleAddNewOption} options={getOptions('Family', 'family')} shortcuts={SHORTCUTS.family} sx={compactInputSx} /></Box>
                        <Box><MiniLabel>NEGATIVE HISTORY</MiniLabel><MedicalHistoryInput category="Negative" value={formData.negative_history} onChange={(v)=>handleInputChange('negative_history', v)} onAddNew={handleAddNewOption} options={getOptions('Negative', 'negative')} shortcuts={SHORTCUTS.negative} sx={compactInputSx} /></Box>
                    </Box>

                    <Box mt={3} pt={2} borderTop="4px solid #f0f0f0">
                        <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}><SectionHeader icon={<DescriptionIcon fontSize="medium" color="primary"/>} title="Clinical Summary" /><Button size="small" variant="contained" color="secondary" onClick={generateAutoSummary}>Auto-Generate Summary</Button></Box>
                        <TextField fullWidth multiline minRows={6} placeholder="Summary..." value={formData.auto_summary} onChange={(e) => handleInputChange('auto_summary', e.target.value)} sx={{ ...compactInputSx, bgcolor: '#fffde7' }} />
                    </Box>
                </Paper>
            </Grid>

            {/* === RIGHT COLUMN === */}
            <Grid item xs={12} md={5}>
                <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid #e0e0e0', height: '100%' }}>
                    
                    {/* 🟢 LIVE AI DIAGNOSTICS & INSIGHTS */}
                    <Box sx={{ mb: 3, p: 2, bgcolor: '#e0f2f1', borderRadius: 2, border: '1px solid #80cbc4', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                        <Box display="flex" alignItems="center" gap={1} mb={2}>
                            <AutoAwesomeIcon sx={{ color: '#00695c' }} />
                            <Typography variant="subtitle2" fontWeight="bold" color="#00695c">LIVE AI DIAGNOSTICS</Typography>
                        </Box>
                        
                        {(aiSuggestions.prov.length > 0 || aiSuggestions.inv_essential.length > 0) ? (
                            <Box>
                                {/* 1. DIAGNOSIS */}
                                <Box mb={2}>
                                    <Box display="flex" alignItems="center" gap={0.5} mb={0.5}><LightbulbIcon fontSize="small" color="warning" /><Typography variant="caption" fontWeight="bold" color="textSecondary">POSSIBLE DIAGNOSIS (Click to fill)</Typography></Box>
                                    <Box display="flex" flexWrap="wrap" gap={0.5}>
                                        {aiSuggestions.prov.map(d => (
                                            <Chip key={d} label={d} size="small" 
                                                onClick={() => handleAddDiagnosis(d, 'prov')} 
                                                sx={{ fontWeight: 'bold', bgcolor: '#ffecb3', border: '1px solid #ffcc80' }} />
                                        ))}
                                        {aiSuggestions.diff.map(d => (
                                            <Chip key={d} label={`? ${d}`} size="small" variant="outlined" 
                                                onClick={() => handleAddDiagnosis(d, 'diff')} 
                                                sx={{ borderStyle: 'dashed', color: '#666' }} />
                                        ))}
                                    </Box>
                                </Box>

                                {/* 2. INVESTIGATIONS */}
                                {(aiSuggestions.inv_essential.length > 0 || aiSuggestions.inv_optional.length > 0) && (
                                    <Box mb={2}>
                                        <Box display="flex" alignItems="center" gap={0.5} mb={0.5}><PlaylistAddCheckIcon fontSize="small" color="primary" /><Typography variant="caption" fontWeight="bold" color="textSecondary">INVESTIGATIONS</Typography></Box>
                                        <Box display="flex" flexWrap="wrap" gap={0.5}>
                                            {/* ESSENTIAL - Filled */}
                                            {aiSuggestions.inv_essential.map(item => (
                                                <Chip key={item} label={item} size="small" color="primary" variant="filled"
                                                    icon={<StarIcon sx={{ fontSize: '14px !important' }} />}
                                                    onClick={() => handleToggleInv(item)}
                                                    sx={{ 
                                                        bgcolor: selectedInv.has(item) ? '#0d47a1' : '#1565c0', 
                                                        color: 'white', fontWeight: 'bold',
                                                        border: selectedInv.has(item) ? '2px solid #0d47a1' : 'none'
                                                    }} />
                                            ))}
                                            {/* OPTIONAL - Outlined */}
                                            {aiSuggestions.inv_optional.map(item => (
                                                <Chip key={item} label={item} size="small" color="default" variant="outlined"
                                                    icon={selectedInv.has(item) ? <CheckCircleIcon /> : undefined}
                                                    onClick={() => handleToggleInv(item)}
                                                    sx={{ 
                                                        bgcolor: selectedInv.has(item) ? '#e0e0e0' : 'transparent',
                                                        color: '#555', borderColor: '#bdbdbd'
                                                    }} />
                                            ))}
                                        </Box>
                                    </Box>
                                )}
                                
                                {/* 3. TREATMENT */}
                                {(aiSuggestions.rx_essential.length > 0 || aiSuggestions.rx_optional.length > 0) && (
                                    <Box>
                                        <Box display="flex" alignItems="center" gap={0.5} mb={0.5}><MedicationIcon fontSize="small" color="secondary" /><Typography variant="caption" fontWeight="bold" color="textSecondary">TREATMENT PROTOCOL</Typography></Box>
                                        <Box display="flex" flexWrap="wrap" gap={0.5}>
                                            {/* ESSENTIAL */}
                                            {aiSuggestions.rx_essential.map(item => (
                                                <Chip key={item} label={item} size="small" color="secondary" variant="filled"
                                                    icon={<StarIcon sx={{ fontSize: '14px !important' }} />}
                                                    onClick={() => handleToggleRx(item)}
                                                    sx={{ 
                                                        bgcolor: selectedRx.has(item) ? '#4a148c' : '#7b1fa2', 
                                                        color: 'white', fontWeight: 'bold',
                                                        border: selectedRx.has(item) ? '2px solid #4a148c' : 'none'
                                                    }} />
                                            ))}
                                            {/* OPTIONAL */}
                                            {aiSuggestions.rx_optional.map(item => (
                                                <Chip key={item} label={item} size="small" color="default" variant="outlined"
                                                    icon={selectedRx.has(item) ? <CheckCircleIcon /> : undefined}
                                                    onClick={() => handleToggleRx(item)}
                                                    sx={{ 
                                                        color: '#555', borderColor: '#bdbdbd',
                                                        bgcolor: selectedRx.has(item) ? '#e0e0e0' : 'transparent'
                                                    }} />
                                            ))}
                                        </Box>
                                    </Box>
                                )}
                            </Box>
                        ) : (
                            <Typography variant="body2" color="textSecondary" fontStyle="italic">Start typing Chief Complaint (e.g. Fever, Cough) to get live diagnosis...</Typography>
                        )}
                    </Box>

                    <SectionHeader icon={<BiotechIcon fontSize="medium" color="primary"/>} title="General Examination" />
                    <Box sx={{ bgcolor: '#fafafa', p: 2, borderRadius: 2, mb: 3, border: '1px solid #f0f0f0' }}>
                        <Grid container spacing={1}> 
                            {['Pallor', 'Icterus', 'Cyanosis', 'Clubbing', 'Edema', 'Lymphadenopathy'].map(item => <Grid item xs={6} key={item}><FormControlLabel control={<Checkbox size="small" checked={formData[item.toLowerCase()] === 'Present'} onChange={(e) => handleInputChange(item.toLowerCase(), e.target.checked ? 'Present' : '')} sx={{ py: 0 }} />} label={<Typography fontSize="0.85rem">{item}</Typography>} /></Grid>)}
                        </Grid>
                        <Box mt={2}><MiniLabel>OTHER FINDINGS</MiniLabel><MedicalHistoryInput category="Physical" value={formData.physical_other} onChange={(v)=>handleInputChange('physical_other', v)} onAddNew={handleAddNewOption} options={getOptions('Physical', 'physical')} sx={compactInputSx} /></Box>
                    </Box>

                    <SectionHeader icon={<MedicalServicesIcon fontSize="medium" color="primary"/>} title="Systemic Examination" />
                    <Box mb={3}>
                        <Box display="flex" gap={1} mb={1}>{['CNS', 'CVS', 'RS', 'P/A'].map(sys => <Button key={sys} size="small" variant={activeSystem === sys ? "contained" : "outlined"} onClick={() => setActiveSystem(sys)} sx={{ minWidth: '60px' }}>{sys}</Button>)}</Box>
                        <TextField fullWidth multiline minRows={4} placeholder={`Enter ${activeSystem} findings...`} value={activeSystem === 'CNS' ? formData.cns_exam : activeSystem === 'CVS' ? formData.cvs_exam : activeSystem === 'RS' ? formData.rs_exam : formData.abdomen_exam} onChange={(e) => { const field = activeSystem === 'CNS' ? 'cns_exam' : activeSystem === 'CVS' ? 'cvs_exam' : activeSystem === 'RS' ? 'rs_exam' : 'abdomen_exam'; handleInputChange(field, e.target.value); }} sx={{ ...compactInputSx, '& textarea': { resize: 'vertical' } }} />
                    </Box>

                    {/* UPLOAD & DIAGNOSIS */}
                    <SectionHeader icon={<AttachFileIcon fontSize="medium" color="primary"/>} title="Lab Reports" />
                    <Box sx={{ mb: 3, p: 2, bgcolor: '#fff', border: '1px dashed #bdbdbd', borderRadius: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                        <input accept="image/*,application/pdf" style={{ display: 'none' }} id="upload-file" type="file" onChange={handleFileSelect} />
                        <label htmlFor="upload-file"><Button variant="outlined" component="span" startIcon={<AttachFileIcon />} size="small">Select File</Button></label>
                        {selectedFile && <Typography variant="caption" fontWeight="bold">{selectedFile.name}</Typography>}
                        <Button variant="contained" color="secondary" size="small" onClick={handleFileUpload} disabled={!selectedFile || uploading} startIcon={uploading ? <CircularProgress size={16} /> : <CloudUploadIcon />}>{uploading ? "Uploading..." : "Upload Document"}</Button>
                    </Box>

                    <SectionHeader icon={<ScienceIcon fontSize="medium" color="secondary"/>} title="Diagnosis & Plan" />
                    <Box mb={2}><MiniLabel>PROVISIONAL DIAGNOSIS</MiniLabel><MedicalHistoryInput category="Diagnosis" value={formData.provisional_diagnosis} onChange={(v)=>handleInputChange('provisional_diagnosis', v)} onAddNew={handleAddNewOption} options={getOptions('Diagnosis', 'diagnosis')} shortcuts={SHORTCUTS.diagnosis} sx={compactInputSx} /></Box>
                    <Box mb={3}><MiniLabel>DIFFERENTIAL DIAGNOSIS</MiniLabel><MedicalHistoryInput category="Diagnosis" value={formData.differential_diagnosis} onChange={(v)=>handleInputChange('differential_diagnosis', v)} onAddNew={handleAddNewOption} options={getOptions('Diagnosis', 'diagnosis')} sx={compactInputSx} /></Box>

                    {/* Chat Box */}
                    <Box sx={{ border: '1px solid #d1c4e9', borderRadius: 2, bgcolor: '#f3e5f5', overflow: 'hidden', display: 'flex', flexDirection: 'column', height: '280px' }}>
                        <Box p={1} bgcolor="#7b1fa2" color="white" display="flex" alignItems="center" gap={1}><AutoAwesomeIcon fontSize="small" /><Typography variant="subtitle2" fontWeight="bold">ChatGPT Assistant</Typography></Box>
                        <Box sx={{ flexGrow: 1, overflowY: 'auto', p: 1.5, display: 'flex', flexDirection: 'column', gap: 1 }}>{chatHistory.map((msg, index) => <Box key={index} sx={{ alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start', maxWidth: '85%' }}><Paper sx={{ p: 1, px: 1.5, fontSize: '0.85rem', bgcolor: msg.sender === 'user' ? '#1976d2' : '#ffffff', color: msg.sender === 'user' ? '#fff' : '#000', borderRadius: '12px' }}>{msg.text}</Paper></Box>)}<div ref={chatEndRef} /></Box>
                        <Box p={1} bgcolor="white" borderTop="1px solid #e0e0e0" display="flex" gap={1}><TextField fullWidth size="small" placeholder="Ask anything..." value={chatInput} onChange={(e) => setChatInput(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && handleSendChat()} sx={{ '& .MuiInputBase-root': { fontSize: '0.9rem' } }} /><IconButton color="primary" onClick={handleSendChat} size="small"><SendIcon /></IconButton></Box>
                    </Box>

                </Paper>
            </Grid>

        </Grid>
        
        <Paper sx={{ position: 'fixed', bottom: 0, left: 0, right: 0, p: 2, borderTop: '1px solid #ddd', display: 'flex', justifyContent: 'flex-end', gap: 2, zIndex: 1000 }} elevation={3}>
            <Button variant="outlined" color="inherit" onClick={handleSave}>Save Draft</Button>
            <Button variant="contained" color="primary" size="large" endIcon={<ArrowForwardIcon />} onClick={handleNext} sx={{ px: 4, fontWeight: 'bold' }}>Next: Prescription</Button>
        </Paper>

        <HopiGenerator open={hopiModalOpen} onClose={() => setHopiModalOpen(false)} onSave={handleHopiGenerated} initialComplaint={formData.chief_complaint} />
      </Container>
    </Box>
  );
}

export default DoctorDesk;