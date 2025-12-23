import React, { useState, useEffect } from 'react';
import { 
  Dialog, DialogTitle, DialogContent, DialogActions, 
  Button, FormControl, Select, MenuItem, TextField, 
  Typography, Box, Chip, Radio, RadioGroup, FormControlLabel, 
  InputLabel, Tabs, Tab, IconButton
} from '@mui/material';

import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import CloseIcon from '@mui/icons-material/Close';

// ==========================================
// 🟢 1. UNIVERSAL & SPECIFIC TEMPLATES
// ==========================================
const COMMON_FIELDS = [
    { id: 'onset', label: 'Onset', type: 'select', options: ['Sudden', 'Gradual', 'Acute', 'Insidious'] },
    { id: 'duration', label: 'Duration', type: 'duration' }, 
    { id: 'progression', label: 'Progression', type: 'select', options: ['Progressive', 'Static', 'Regressing', 'Intermittent'] },
    { id: 'severity', label: 'Severity / Grade', type: 'select', options: ['Mild', 'Moderate', 'Severe', 'Grade 1', 'Grade 2', 'Grade 3'] },
    { id: 'aggravating', label: 'Aggravating Factors', type: 'text', placeholder: 'e.g. Food, Movement, Cold air...' },
    { id: 'relieving', label: 'Relieving Factors', type: 'text', placeholder: 'e.g. Rest, Medication, Heat...' },
    { id: 'associated', label: 'Associated Symptoms', type: 'chips', options: ['Fever', 'Nausea', 'Vomiting', 'Headache', 'Fatigue', 'Weight Loss'] }
];

const TEMPLATES = {
  // 🟢 THE MASTER TEMPLATE (Fallback for any symptom)
  Generic: {
    label: 'General Symptom',
    fields: [
      ...COMMON_FIELDS,
      { id: 'nature', label: 'Nature / Character', type: 'text', placeholder: 'e.g. Burning, Sharp, Dull aching...' }
    ],
    generate: (symptom, data) => {
      let text = `Patient complains of ${symptom.toLowerCase()}`;
      if (data.onset) text += ` which was ${data.onset.toLowerCase()} in onset`;
      if (data.duration) text += ` and has been present for ${data.duration} ${data.durationUnit || 'days'}`;
      text += `. `;
      if (data.progression) text += `The course is ${data.progression.toLowerCase()}. `;
      if (data.nature) text += `Described as ${data.nature}. `;
      if (data.severity) text += `Severity is ${data.severity.toLowerCase()}. `;
      if (data.aggravating) text += `It is aggravated by ${data.aggravating}. `;
      if (data.relieving) text += `Relieved by ${data.relieving}. `;
      if (data.associated?.length) text += `Associated with ${data.associated.join(', ').toLowerCase()}.`;
      return text;
    }
  },

  Fever: {
    label: 'Fever',
    fields: [
      { id: 'onset', label: 'Onset', type: 'select', options: ['Sudden', 'Gradual'] },
      { id: 'duration', label: 'Duration', type: 'duration' }, 
      { id: 'pattern', label: 'Pattern', type: 'select', options: ['Continuous', 'Remittent', 'Intermittent', 'Step-ladder', 'Evening rise'] },
      { id: 'grade', label: 'Grade', type: 'select', options: ['Low Grade', 'High Grade', 'With Chills/Rigors'] },
      { id: 'relieving', label: 'Relieving Factors', type: 'text', placeholder: 'e.g. Paracetamol' },
      { id: 'associated', label: 'Associated', type: 'chips', options: ['Headache', 'Body ache', 'Burning Micturition', 'Vomiting', 'Rash', 'Cough'] }
    ],
    generate: (symptom, data) => {
      let text = `Patient has fever`;
      if (data.duration) text += ` for ${data.duration} ${data.durationUnit || 'days'}`;
      text += `. `;
      if (data.onset) text += `Onset was ${data.onset.toLowerCase()}. `;
      if (data.grade) text += `It is ${data.grade.toLowerCase()}. `;
      if (data.pattern) text += `Pattern is ${data.pattern.toLowerCase()}. `;
      if (data.relieving) text += `Relieved by ${data.relieving}. `;
      if (data.associated?.length) text += `Accompanied by ${data.associated.join(', ').toLowerCase()}.`;
      return text;
    }
  },

  Pain: { 
    label: 'Pain (General)',
    fields: [
      { id: 'site', label: 'Site', type: 'text', placeholder: 'Location...' },
      { id: 'duration', label: 'Duration', type: 'duration' },
      { id: 'character', label: 'Character', type: 'select', options: ['Throbbing', 'Stabbing', 'Dull Aching', 'Burning', 'Colicky', 'Crushing'] },
      { id: 'radiation', label: 'Radiation', type: 'text', placeholder: 'Radiates to...' },
      { id: 'severity', label: 'Severity', type: 'select', options: ['Mild', 'Moderate', 'Severe', '10/10'] },
      { id: 'aggravating', label: 'Aggravating', type: 'text' },
      { id: 'relieving', label: 'Relieving', type: 'text' },
      { id: 'associated', label: 'Associated', type: 'chips', options: ['Nausea', 'Sweating', 'Palpitations'] }
    ],
    generate: (symptom, data) => {
      let text = `Patient complains of ${data.character ? data.character.toLowerCase() : ''} pain`;
      if (data.site) text += ` in ${data.site}`;
      if (data.duration) text += ` for ${data.duration} ${data.durationUnit || 'days'}`;
      text += `. `;
      if (data.radiation) text += `Radiates to ${data.radiation}. `;
      if (data.aggravating) text += `Aggravated by ${data.aggravating}. `;
      if (data.relieving) text += `Relieved by ${data.relieving}. `;
      return text;
    }
  }
};

const HopiGenerator = ({ open, onClose, onSave, initialComplaint }) => {
  const [symptoms, setSymptoms] = useState([]);
  const [activeTab, setActiveTab] = useState(0);
  const [formData, setFormData] = useState({}); // Stores data for ALL tabs: { 0: {...}, 1: {...} }

  // 🟢 1. Initialize Tabs based on Chief Complaint String
  useEffect(() => {
    if (open) {
      const complaintList = initialComplaint 
        ? initialComplaint.split(',').map(s => s.trim()).filter(s => s) 
        : ['Symptom 1'];
      
      setSymptoms(complaintList);
      setActiveTab(0);
      setFormData({}); // Reset form
    }
  }, [open, initialComplaint]);

  // 🟢 2. Handle Input Change for SPECIFIC Tab
  const handleChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [activeTab]: {
        ...(prev[activeTab] || {}),
        [field]: value
      }
    }));
  };

  const handleToggleChip = (value) => {
    setFormData(prev => {
      const currentTab = prev[activeTab] || {};
      const list = currentTab.associated || [];
      const newList = list.includes(value) ? list.filter(i => i !== value) : [...list, value];
      return {
        ...prev,
        [activeTab]: { ...currentTab, associated: newList }
      };
    });
  };

  const handleAddSymptom = () => {
    setSymptoms([...symptoms, "New Symptom"]);
    setActiveTab(symptoms.length); // Switch to new tab
  };

  const handleRemoveSymptom = (e, index) => {
    e.stopPropagation();
    const newSymptoms = symptoms.filter((_, i) => i !== index);
    setSymptoms(newSymptoms);
    if (activeTab >= newSymptoms.length) setActiveTab(Math.max(0, newSymptoms.length - 1));
  };

  // 🟢 3. Determine Template Logic
  const currentSymptomName = symptoms[activeTab] || "";
  let templateKey = 'Generic';
  if (currentSymptomName.toLowerCase().includes('fever')) templateKey = 'Fever';
  else if (currentSymptomName.toLowerCase().includes('pain') || currentSymptomName.toLowerCase().includes('ache')) templateKey = 'Pain';
  
  const currentTemplate = TEMPLATES[templateKey];
  const currentData = formData[activeTab] || { durationUnit: 'Days', associated: [] };

  // 🟢 4. Generate Final Combined Text
  const generateFinalText = () => {
    return symptoms.map((sym, index) => {
      const data = formData[index] || {};
      // Determine template for this specific symptom again for generation
      let tKey = 'Generic';
      if (sym.toLowerCase().includes('fever')) tKey = 'Fever';
      else if (sym.toLowerCase().includes('pain') || sym.toLowerCase().includes('ache')) tKey = 'Pain';
      
      return TEMPLATES[tKey].generate(sym, data);
    }).join('\n\n');
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth scroll="paper">
      <DialogTitle sx={{ bgcolor: '#e3f2fd', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box display="flex" alignItems="center" gap={1}>
            <AutoFixHighIcon color="primary" /> 
            <Typography variant="h6">HOPI Generator</Typography>
        </Box>
        <Button startIcon={<AddCircleOutlineIcon />} onClick={handleAddSymptom} size="small" variant="outlined">
            Add Symptom
        </Button>
      </DialogTitle>
      
      <DialogContent dividers sx={{ bgcolor: '#fff', p: 0 }}>
        
        {/* 🟢 TABS FOR MULTIPLE SYMPTOMS */}
        <Box sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: '#f5f5f5' }}>
            <Tabs 
                value={activeTab} 
                onChange={(e, v) => setActiveTab(v)} 
                variant="scrollable" 
                scrollButtons="auto"
                sx={{ '& .MuiTab-root': { minHeight: '48px', fontWeight: 'bold' } }}
            >
                {symptoms.map((sym, index) => (
                    <Tab 
                        key={index} 
                        label={
                            <Box display="flex" alignItems="center" gap={1}>
                                {sym}
                                {symptoms.length > 1 && (
                                    <CloseIcon fontSize="small" onClick={(e) => handleRemoveSymptom(e, index)} sx={{ opacity: 0.6, '&:hover': { opacity: 1 } }} />
                                )}
                            </Box>
                        } 
                    />
                ))}
            </Tabs>
        </Box>

        {/* 🟢 DYNAMIC FORM FIELDS */}
        <Box p={3}>
            <Typography variant="subtitle2" color="primary" gutterBottom sx={{ textTransform: 'uppercase', fontWeight: 'bold' }}>
                Describing: {currentSymptomName} ({currentTemplate.label} Template)
            </Typography>

            <Box display="grid" gridTemplateColumns="repeat(auto-fill, minmax(240px, 1fr))" gap={2}>
                {currentTemplate.fields.map((field) => (
                    <Box key={field.id} sx={{ gridColumn: field.type === 'chips' || field.type === 'text' ? 'span 2' : 'span 1' }}>
                        
                        {/* SELECT */}
                        {field.type === 'select' && (
                            <FormControl fullWidth size="small">
                                <InputLabel>{field.label}</InputLabel>
                                <Select 
                                    value={currentData[field.id] || ''} 
                                    label={field.label}
                                    onChange={(e) => handleChange(field.id, e.target.value)}
                                >
                                    <MenuItem value=""><em>None</em></MenuItem>
                                    {field.options.map(opt => <MenuItem key={opt} value={opt}>{opt}</MenuItem>)}
                                </Select>
                            </FormControl>
                        )}

                        {/* DURATION */}
                        {field.type === 'duration' && (
                            <Box>
                                <Typography variant="caption" color="textSecondary">{field.label}</Typography>
                                <Box display="flex" gap={1}>
                                    <TextField 
                                        type="number" size="small" fullWidth placeholder="Value"
                                        value={currentData.duration || ''} 
                                        onChange={(e) => handleChange('duration', e.target.value)} 
                                    />
                                    <FormControl size="small" sx={{ minWidth: 100 }}>
                                        <Select 
                                            value={currentData.durationUnit || 'Days'} 
                                            onChange={(e) => handleChange('durationUnit', e.target.value)}
                                        >
                                            {['Hours', 'Days', 'Weeks', 'Months', 'Years'].map(u => <MenuItem key={u} value={u}>{u}</MenuItem>)}
                                        </Select>
                                    </FormControl>
                                </Box>
                            </Box>
                        )}

                        {/* TEXT INPUT */}
                        {field.type === 'text' && (
                            <TextField 
                                label={field.label} fullWidth size="small" 
                                placeholder={field.placeholder || 'Type details...'}
                                value={currentData[field.id] || ''}
                                onChange={(e) => handleChange(field.id, e.target.value)}
                            />
                        )}

                        {/* CHIPS */}
                        {field.type === 'chips' && (
                            <Box sx={{ gridColumn: '1 / -1' }}>
                                <Typography variant="caption" fontWeight="bold" color="textSecondary">{field.label}</Typography>
                                <Box display="flex" flexWrap="wrap" gap={0.5} mt={0.5}>
                                    {field.options.map(opt => (
                                        <Chip 
                                            key={opt} label={opt} size="small"
                                            onClick={() => handleToggleChip(opt)}
                                            color={(currentData[field.id] || []).includes(opt) ? "primary" : "default"}
                                            variant={(currentData[field.id] || []).includes(opt) ? "filled" : "outlined"}
                                        />
                                    ))}
                                </Box>
                            </Box>
                        )}
                    </Box>
                ))}
            </Box>
        </Box>

        {/* 🟢 LIVE PREVIEW */}
        <Box p={2} bgcolor="#f8f9fa" borderTop="1px solid #eee">
            <Typography variant="caption" color="primary" fontWeight="bold">CURRENT PREVIEW:</Typography>
            <Typography variant="body2" sx={{ fontStyle: 'italic', color: '#555' }}>
                {generateFinalText().split('\n\n')[activeTab]}
            </Typography>
        </Box>

      </DialogContent>
      <DialogActions sx={{ p: 2 }}>
        <Button onClick={onClose} color="inherit">Cancel</Button>
        <Button 
            onClick={() => { onSave(generateFinalText()); onClose(); }} 
            variant="contained" 
            startIcon={<AutoFixHighIcon />}
        >
            Insert All HOPI
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default HopiGenerator;