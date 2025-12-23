import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import config from '../config';

import { 
  Box, Typography, Paper, Container, Button, 
  TextField, IconButton, Table, TableBody, TableCell, 
  TableContainer, TableHead, TableRow, Autocomplete, 
  Chip, MenuItem, Select, FormControl, InputLabel, Stack, List, ListItem, ListItemText, ListItemSecondaryAction, Snackbar, Alert
} from '@mui/material';

// Icons
import AddCircleIcon from '@mui/icons-material/AddCircle';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import SaveIcon from '@mui/icons-material/Save';
import PrintIcon from '@mui/icons-material/Print';
import ScienceIcon from '@mui/icons-material/Science';
import MedicationIcon from '@mui/icons-material/Medication';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import PlaylistAddCheckIcon from '@mui/icons-material/PlaylistAddCheck';
import AddIcon from '@mui/icons-material/Add';
import TipsAndUpdatesIcon from '@mui/icons-material/TipsAndUpdates';
import BookmarkAddedIcon from '@mui/icons-material/BookmarkAdded';
import StarIcon from '@mui/icons-material/Star';

import Navbar from '../components/Navbar';
import PrintLayout from '../components/PrintLayout';

// 🟢 SMART SPECIFIC KNOWLEDGE BASE
const AI_DIAGNOSTIC_DB = {
    "fever": { 
        inv_essential: ["CBC", "Urine Routine"], 
        inv_optional: ["Widal Test", "MP Smear", "Dengue NS1"],
        rx_essential: ["Tab. Paracetamol 650mg (TDS for 3 Days)", "Plenty of Fluids"],
        rx_optional: ["Tab. Cefixime 200mg (BD for 5 Days)", "Tepid Sponging"]
    },
    "cough": { 
        inv_essential: ["Clinical Exam (Chest)"], 
        inv_optional: ["CXR PA View", "Sputum AFB", "CBC"],
        rx_essential: ["Syp. Ambroxol (TDS for 5 Days)", "Steam Inhalation"],
        rx_optional: ["Tab. Azithromycin 500mg (OD for 3 Days)", "Tab. Cetirizine 10mg (HS for 3 Days)"]
    },
    "headache": { 
        inv_essential: ["BP Monitoring"], 
        inv_optional: ["Eye Checkup", "CT Brain"],
        rx_essential: ["Tab. Paracetamol 650mg (SOS)", "Rest in Dark Room"],
        rx_optional: ["Tab. Naproxen 500mg (BD for 3 Days)", "Tab. Pantoprazole 40mg (OD for 5 Days)"]
    },
    "abdominal pain": { 
        inv_essential: ["USG Abdomen"], 
        inv_optional: ["S. Amylase", "LFT", "KFT"],
        rx_essential: ["Tab. Pantoprazole 40mg (OD for 5 Days)", "Tab. Dicyclomine (BD for 3 Days)"],
        rx_optional: ["Syp. Sucralfate (TDS for 5 Days)", "Probiotics"]
    },
    "vomiting": { 
        inv_essential: ["S. Electrolytes"], 
        inv_optional: ["Stool Routine", "RBS"],
        rx_essential: ["Tab. Ondansetron 4mg (SOS)", "ORS Sachets"],
        rx_optional: ["Inj. Pantoprazole 40mg (OD)", "Probiotics"]
    },
    "hypertension": { 
        inv_essential: ["ECG", "Lipid Profile"], 
        inv_optional: ["Echo", "Fundoscopy"],
        rx_essential: ["Tab. Amlodipine 5mg (OD for 1 Month)", "Salt Restriction"],
        rx_optional: ["Tab. Telmisartan 40mg (OD for 1 Month)"]
    }
};

const DRUG_DB = ["Tab. Pan 40mg", "Tab. Paracetamol 650mg", "Tab. Azithromycin 500mg", "Tab. Metformin 500mg", "Tab. Amlodipine 5mg", "Syp. Grillinctus", "Cap. Omeprazole 20mg", "Inj. Diclofenac", "Tab. Cetirizine 10mg", "Tab. Augmentin 625mg", "Tab. Pantoprazole 40mg"];
const LAB_DB = ["CBC", "Widal Test", "Urine Routine", "RBS", "HBA1c", "Lipid Profile", "LFT", "KFT", "X-Ray Chest PA", "USG Abdomen"];
const FREQUENCIES = ["1-0-0", "1-0-1", "0-0-1", "1-1-1", "0-1-0", "SOS", "QD", "BID", "TID"];
const DURATIONS = ["1 Day", "2 Days", "3 Days", "5 Days", "7 Days", "1 Month", "Continue"];
const INSTRUCTIONS = ["After Food", "Before Food", "With Water", "At Bedtime"];

function PrescriptionPage() {
  const { state } = useLocation(); 
  const navigate = useNavigate();

  const patient = state?.patient || { first_name: 'Unknown', last_name: '', age: '-', gender: '-' };
  const diagnosis = state?.diagnosis || "General Evaluation";
  const aiContext = state?.aiContext || {}; 

  // --- STATE ---
  const [rxList, setRxList] = useState([]);
  const [invList, setInvList] = useState([]);
  const [adviceList, setAdviceList] = useState([]);
  
  // 🟢 NEW: State for Dynamic Profiles
  const [doctorProfile, setDoctorProfile] = useState(null);
  const [hospitalProfile, setHospitalProfile] = useState(null);

  const [aiSuggestions, setAiSuggestions] = useState({ 
      inv_essential: [], inv_optional: [], 
      rx_essential: [], rx_optional: [] 
  });

  const [notification, setNotification] = useState({ open: false, msg: '' });

  // Inputs
  const [currentDrug, setCurrentDrug] = useState({ name: '', freq: '1-0-1', dur: '3 Days', instr: 'After Food' });
  const [currentInv, setCurrentInv] = useState('');
  const [currentAdvice, setCurrentAdvice] = useState('');
  const [editId, setEditId] = useState(null); 

  // 🟢 1. FETCH HOSPITAL PROFILE ON LOAD
  useEffect(() => {
    const loadProfile = async () => {
      try {
        // Try LocalStorage first (Fastest response)
        const savedLocal = localStorage.getItem('HOSPITAL_PROFILE_LOCAL');
        if (savedLocal) {
          const data = JSON.parse(savedLocal);
          mapProfileData(data);
        }

        // Try fetching fresh data from API (Background update)
        const token = localStorage.getItem('token');
        const res = await axios.get(`${config.BACKEND_URL}/api/hospital-profile/`, {
           headers: { 'Authorization': `Token ${token}` }
        });
        
        if(res.data) {
           mapProfileData(res.data);
           // Update local cache
           localStorage.setItem('HOSPITAL_PROFILE_LOCAL', JSON.stringify(res.data)); 
        }
      } catch (err) {
        console.warn("Could not load hospital profile, using defaults.");
        // Fallback default if nothing found
        if (!doctorProfile) {
            setDoctorProfile({ name: "Dr. Name", degree: "MBBS", regNo: "", signature: "(Signature)" });
            setHospitalProfile({ name: "Medical Center", address: "", city: "", contact: "" });
        }
      }
    };
    loadProfile();
  }, []);

  // Helper to map API data to Print Layout structure
  const mapProfileData = (data) => {
    setDoctorProfile({
      name: data.default_dr_name || "Dr. Name",
      degree: data.default_dr_degree || "MBBS",
      regNo: data.default_dr_reg || "",
      signature: "(Signature)"
    });
    setHospitalProfile({
      name: data.hospital_name || "Medical Center",
      address: data.address || "",
      city: data.city || "",
      contact: data.contact_no || ""
    });
  };

  // 🟢 2. LOAD AI SUGGESTIONS BASED ON DIAGNOSIS
  useEffect(() => {
    const searchString = (diagnosis + " " + (aiContext.complaint || "")).toLowerCase();
    
    let newInvEss = new Set();
    let newInvOpt = new Set();
    let newRxEss = new Set();
    let newRxOpt = new Set();

    Object.keys(AI_DIAGNOSTIC_DB).forEach(key => {
        if (searchString.includes(key)) {
            const data = AI_DIAGNOSTIC_DB[key];
            data.inv_essential.forEach(i => newInvEss.add(i));
            data.inv_optional.forEach(i => newInvOpt.add(i));
            data.rx_essential.forEach(r => newRxEss.add(r));
            data.rx_optional.forEach(r => newRxOpt.add(r));
        }
    });

    setAiSuggestions({ 
        inv_essential: Array.from(newInvEss), 
        inv_optional: Array.from(newInvOpt),
        rx_essential: Array.from(newRxEss), 
        rx_optional: Array.from(newRxOpt) 
    });

    // Check for saved protocol
    const savedProtocol = localStorage.getItem(`PROTOCOL_${diagnosis.toUpperCase()}`);
    if (savedProtocol) {
        const parsed = JSON.parse(savedProtocol);
        setRxList(parsed.rxList || []);
        setInvList(parsed.invList || []);
        setAdviceList(parsed.adviceList || []);
        setNotification({ open: true, msg: `🔄 Auto-loaded protocol for ${diagnosis}` });
    }
  }, [diagnosis, aiContext.complaint]);

  // 🟢 SMART PARSER
  const parseMedicineString = (fullString) => {
      let name = fullString;
      let freq = "1-0-1"; let dur = "3 Days"; let instr = "After Food";
      
      const match = fullString.match(/(.*?)\s*\((.*?)\)/);
      if (match) {
          name = match[1].trim();
          const details = match[2].toLowerCase();
          
          if (details.includes("tds") || details.includes("tid")) freq = "1-1-1";
          else if (details.includes("bd") || details.includes("bid")) freq = "1-0-1";
          else if (details.includes("od")) freq = "1-0-0";
          else if (details.includes("hs") || details.includes("night")) freq = "0-0-1";
          else if (details.includes("sos")) freq = "SOS";

          if (details.includes("1 day")) dur = "1 Day";
          else if (details.includes("2 days")) dur = "2 Days";
          else if (details.includes("3 days")) dur = "3 Days";
          else if (details.includes("5 days")) dur = "5 Days";
          else if (details.includes("7 days")) dur = "7 Days";
          else if (details.includes("1 month")) dur = "1 Month";
      }
      return { name, freq, dur, instr };
  };

  // CRUD Handlers
  const handleAddRx = () => {
    if (!currentDrug.name) return;
    if (editId) {
      setRxList(rxList.map(item => item.id === editId ? { ...currentDrug, id: editId } : item));
      setEditId(null);
    } else {
      setRxList([...rxList, { ...currentDrug, id: Date.now() }]);
    }
    setCurrentDrug({ name: '', freq: '1-0-1', dur: '3 Days', instr: 'After Food' }); 
  };

  const handleEditRx = (drug) => {
    setCurrentDrug(drug);
    setEditId(drug.id);
    window.scrollTo({ top: 400, behavior: 'smooth' });
  };

  const handleAddAdvice = () => {
    if (currentAdvice && !adviceList.includes(currentAdvice)) {
      setAdviceList([...adviceList, currentAdvice]);
      setCurrentAdvice('');
    }
  };

  const handleAddInv = (val) => {
    const value = val?.target ? val.target.value : val;
    if (value && !invList.includes(value)) {
      setInvList([...invList, value]);
      setCurrentInv('');
    }
  };

  // 🟢 SMART ADD HANDLER
  const addAiItem = (item) => {
    const isDrug = /^(Tab|Cap|Inj|Syp|Drop|Oint)\.?\s/i.test(item);
    if (isDrug) {
        const parsed = parseMedicineString(item);
        if (!rxList.some(r => r.name === parsed.name)) {
            setRxList([...rxList, { id: Date.now() + Math.random(), ...parsed }]);
        }
    } else {
        if (!adviceList.includes(item)) setAdviceList([...adviceList, item]);
    }
  };

  const deleteRx = (id) => setRxList(rxList.filter(i => i.id !== id));
  const deleteInv = (item) => setInvList(invList.filter(i => i !== item));
  const deleteAdvice = (item) => setAdviceList(adviceList.filter(i => i !== item));

  const saveAsProtocol = () => {
      const protocolData = { rxList, invList, adviceList };
      localStorage.setItem(`PROTOCOL_${diagnosis.toUpperCase()}`, JSON.stringify(protocolData));
      setNotification({ open: true, msg: `✅ Saved as default protocol for ${diagnosis}` });
  };

  const handleFinalSave = () => {
      alert("✅ Prescription Finalized!");
      console.log({ patient, diagnosis, invList, rxList, adviceList });
  };

  return (
    <Box sx={{ bgcolor: '#f8f9fa', minHeight: '100vh', pb: 5 }}>
      <Navbar />
      <Container maxWidth="md" sx={{ pt: 3 }}>
        
        {/* HEADER */}
        <Paper elevation={0} sx={{ p: 2, mb: 3, borderRadius: 2, border: '1px solid #e0e0e0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', bgcolor: 'white' }}>
            <Box display="flex" alignItems="center" gap={2}>
                <IconButton onClick={() => navigate(-1)}><ArrowBackIcon /></IconButton>
                <Box>
                    <Typography variant="h6" fontWeight="bold" lineHeight={1.2}>{patient.first_name} {patient.last_name}</Typography>
                    <Typography variant="body2" color="textSecondary">{patient.gender} | {patient.age} Yrs | ID: {patient.id || 'N/A'}</Typography>
                </Box>
            </Box>
            <Box display="flex" gap={1}>
                {/* 🟢 PRINT BUTTON */}
                <Button 
                    variant="outlined" 
                    color="inherit" 
                    startIcon={<PrintIcon />} 
                    onClick={() => window.print()}
                >
                    Print
                </Button>
                <Button variant="contained" color="primary" startIcon={<SaveIcon />} onClick={handleFinalSave}>Finalize</Button>
            </Box>
        </Paper>

        {/* 🟢 DIAGNOSIS PROTOCOL BAR */}
        <Paper elevation={0} sx={{ p: 2, mb: 3, bgcolor: '#fff3e0', border: '1px solid #ffcc80', borderRadius: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Box display="flex" alignItems="center" gap={1}>
                <Typography variant="subtitle2" fontWeight="bold" color="#e65100">DIAGNOSIS:</Typography>
                <Typography variant="h6" fontWeight="bold" color="#e65100">{diagnosis}</Typography>
            </Box>
            <Button size="small" variant="outlined" color="warning" startIcon={<BookmarkAddedIcon />} onClick={saveAsProtocol}>
                Remember Protocol
            </Button>
        </Paper>

        {/* 🟢 LIVE CLINICAL INSIGHTS */}
        {(aiSuggestions.rx_essential.length > 0 || aiSuggestions.inv_essential.length > 0) && (
            <Paper elevation={0} sx={{ p: 2.5, mb: 3, bgcolor: '#e0f2f1', border: '1px solid #80cbc4', borderRadius: 2 }}>
                <Box display="flex" alignItems="center" gap={1} mb={2}>
                    <AutoAwesomeIcon sx={{ color: '#00695c' }} />
                    <Typography variant="subtitle2" fontWeight="bold" color="#00695c" letterSpacing={0.5}>LIVE CLINICAL INSIGHTS (Click to Add)</Typography>
                </Box>
                
                <Stack spacing={2}>
                    {/* INVESTIGATIONS */}
                    <Box>
                        <Typography variant="caption" fontWeight="bold" color="textSecondary" display="block" mb={0.5}>SUGGESTED INVESTIGATIONS</Typography>
                        <Box display="flex" flexWrap="wrap" gap={0.5}>
                            {aiSuggestions.inv_essential.map(item => (
                                <Chip 
                                    key={item} label={item} size="small" color="primary" variant="filled"
                                    icon={<StarIcon sx={{ fontSize: '14px !important' }} />}
                                    onClick={() => handleAddInv(item)}
                                    sx={{ bgcolor: invList.includes(item) ? '#0d47a1' : '#1565c0', color: 'white', fontWeight: 'bold' }} 
                                />
                            ))}
                            {aiSuggestions.inv_optional.map(item => (
                                <Chip 
                                    key={item} label={item} size="small" color="default" variant="outlined"
                                    icon={<AddIcon />}
                                    onClick={() => handleAddInv(item)}
                                    sx={{ bgcolor: invList.includes(item) ? '#e0e0e0' : 'transparent', color: '#555' }} 
                                />
                            ))}
                        </Box>
                    </Box>

                    {/* TREATMENT */}
                    <Box>
                        <Typography variant="caption" fontWeight="bold" color="textSecondary" display="block" mb={0.5}>SUGGESTED TREATMENT & ADVICE</Typography>
                        <Box display="flex" flexWrap="wrap" gap={0.5}>
                            {aiSuggestions.rx_essential.map(item => (
                                <Chip 
                                    key={item} label={item} size="small" color="secondary" variant="filled"
                                    icon={<StarIcon sx={{ fontSize: '14px !important' }} />}
                                    onClick={() => addAiItem(item)}
                                    sx={{ bgcolor: rxList.some(r => item.includes(r.name)) ? '#4a148c' : '#7b1fa2', color: 'white', fontWeight: 'bold' }} 
                                />
                            ))}
                            {aiSuggestions.rx_optional.map(item => (
                                <Chip 
                                    key={item} label={item} size="small" color="default" variant="outlined"
                                    icon={<AddIcon />}
                                    onClick={() => addAiItem(item)}
                                    sx={{ bgcolor: rxList.some(r => item.includes(r.name)) ? '#e0e0e0' : 'transparent', color: '#555' }} 
                                />
                            ))}
                        </Box>
                    </Box>
                </Stack>
            </Paper>
        )}

        <Stack spacing={3}>
            
            {/* === 1. INVESTIGATIONS === */}
            <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2, border: '1px solid #e0e0e0' }}>
                <Box display="flex" alignItems="center" gap={1} mb={2}><ScienceIcon color="secondary" /><Typography variant="h6" fontWeight="bold">Investigations</Typography></Box>
                <Box display="flex" gap={1} mb={2}>
                    <Autocomplete freeSolo options={LAB_DB} fullWidth value={currentInv} onInputChange={(e, v) => setCurrentInv(v)} renderInput={(params) => <TextField {...params} placeholder="Search Lab Test" size="small" />} />
                    <Button variant="contained" color="secondary" onClick={() => handleAddInv(currentInv)} sx={{ minWidth: '80px' }}>Add</Button>
                </Box>
                <Box display="flex" flexWrap="wrap" gap={1} minHeight="30px">
                    {invList.map((inv, idx) => <Chip key={idx} label={inv} onDelete={() => deleteInv(inv)} color="primary" variant="filled" />)}
                </Box>
            </Paper>

            {/* === 2. PRESCRIPTION (RX) === */}
            <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2, border: '1px solid #e0e0e0' }}>
                <Box display="flex" alignItems="center" gap={1} mb={2}><MedicationIcon color="primary" /><Typography variant="h6" fontWeight="bold">Prescription (Rx)</Typography></Box>
                <Box sx={{ bgcolor: editId ? '#e3f2fd' : '#f5f7f9', p: 2, borderRadius: 2, mb: 3, border: '1px dashed', borderColor: editId ? '#2196f3' : '#ced4da' }}>
                    <Box display="flex" gap={2} mb={2}>
                        <Autocomplete freeSolo options={DRUG_DB} fullWidth value={currentDrug.name} onInputChange={(e, v) => setCurrentDrug({ ...currentDrug, name: v })} renderInput={(params) => <TextField {...params} label="Medicine Name" size="small" sx={{ bgcolor: 'white' }} />} />
                    </Box>
                    <Box display="flex" gap={1.5} alignItems="center">
                        <FormControl size="small" sx={{ minWidth: 100, bgcolor: 'white' }}><InputLabel>Freq</InputLabel><Select value={currentDrug.freq} label="Freq" onChange={(e) => setCurrentDrug({...currentDrug, freq: e.target.value})}>{FREQUENCIES.map(f => <MenuItem key={f} value={f}>{f}</MenuItem>)}</Select></FormControl>
                        <FormControl size="small" sx={{ minWidth: 100, bgcolor: 'white' }}><InputLabel>Dur</InputLabel><Select value={currentDrug.dur} label="Dur" onChange={(e) => setCurrentDrug({...currentDrug, dur: e.target.value})}>{DURATIONS.map(d => <MenuItem key={d} value={d}>{d}</MenuItem>)}</Select></FormControl>
                        <FormControl size="small" fullWidth sx={{ bgcolor: 'white' }}><InputLabel>Instruction</InputLabel><Select value={currentDrug.instr} label="Instruction" onChange={(e) => setCurrentDrug({...currentDrug, instr: e.target.value})}>{INSTRUCTIONS.map(i => <MenuItem key={i} value={i}>{i}</MenuItem>)}</Select></FormControl>
                        <Button variant="contained" color={editId ? "success" : "primary"} onClick={handleAddRx} startIcon={editId ? <SaveIcon /> : <AddCircleIcon />} sx={{ minWidth: '100px', height: '40px' }}>{editId ? "Update" : "Add"}</Button>
                    </Box>
                </Box>
                <TableContainer sx={{ border: '1px solid #eee', borderRadius: 1 }}>
                    <Table size="small">
                        <TableHead sx={{ bgcolor: '#eeeeee' }}><TableRow><TableCell><strong>Medicine</strong></TableCell><TableCell><strong>Freq</strong></TableCell><TableCell><strong>Dur</strong></TableCell><TableCell><strong>Instr</strong></TableCell><TableCell align="center"><strong>Actions</strong></TableCell></TableRow></TableHead>
                        <TableBody>
                            {rxList.map((row) => (
                                <TableRow key={row.id} hover selected={editId === row.id}>
                                    <TableCell sx={{ fontWeight: 'bold' }}>{row.name}</TableCell>
                                    <TableCell>{row.freq}</TableCell>
                                    <TableCell>{row.dur}</TableCell>
                                    <TableCell>{row.instr}</TableCell>
                                    <TableCell align="center">
                                        <IconButton size="small" color="primary" onClick={() => handleEditRx(row)}><EditIcon fontSize="small" /></IconButton>
                                        <IconButton size="small" color="error" onClick={() => deleteRx(row.id)}><DeleteIcon fontSize="small" /></IconButton>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {rxList.length === 0 && <TableRow><TableCell colSpan={5} align="center" sx={{py:3, color:'text.secondary'}}>No medicines added.</TableCell></TableRow>}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Paper>

            {/* === 3. MEDICAL ADVICE === */}
            <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2, border: '1px solid #e0e0e0' }}>
                <Box display="flex" alignItems="center" gap={1} mb={2}><TipsAndUpdatesIcon color="warning" /><Typography variant="h6" fontWeight="bold">Medical Advice & Instructions</Typography></Box>
                <Box display="flex" gap={1} mb={2}>
                    <TextField fullWidth size="small" placeholder="e.g. Drink plenty of water..." value={currentAdvice} onChange={(e) => setCurrentAdvice(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && handleAddAdvice()} />
                    <Button variant="contained" color="warning" onClick={handleAddAdvice} sx={{ minWidth: '80px' }}>Add</Button>
                </Box>
                <List dense sx={{ bgcolor: '#fff8e1', borderRadius: 2 }}>
                    {adviceList.map((item, idx) => (
                        <ListItem key={idx} divider={idx !== adviceList.length - 1}>
                            <ListItemText primary={`• ${item}`} primaryTypographyProps={{ fontWeight: 500 }} />
                            <ListItemSecondaryAction><IconButton edge="end" size="small" onClick={() => deleteAdvice(item)}><DeleteIcon fontSize="small" color="disabled" /></IconButton></ListItemSecondaryAction>
                        </ListItem>
                    ))}
                    {adviceList.length === 0 && <Typography variant="caption" sx={{p:2}} color="textSecondary">No specific advice added.</Typography>}
                </List>
            </Paper>

        </Stack>

        <Snackbar open={notification.open} autoHideDuration={3000} onClose={() => setNotification({ ...notification, open: false })} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
            <Alert onClose={() => setNotification({ ...notification, open: false })} severity="success" sx={{ width: '100%' }}>{notification.msg}</Alert>
        </Snackbar>

        {/* 🟢 3. PASS DYNAMIC PROFILES TO PRINT LAYOUT */}
        <PrintLayout 
          patient={patient}
          doctorProfile={doctorProfile}
          hospitalProfile={hospitalProfile}
          diagnosis={diagnosis}
          rxList={rxList}
          invList={invList}
          adviceList={adviceList}
        />

      </Container>
    </Box>
  );
}

export default PrescriptionPage;