import React from 'react';
import { Autocomplete, TextField, Box, Chip, createFilterOptions } from '@mui/material';

const filter = createFilterOptions();

const MedicalHistoryInput = ({ 
  category, 
  value, 
  onChange, 
  onAddNew, 
  options = [], 
  shortcuts = [], 
  placeholder = "Type or select...",
  sx = {},
  multiple = false 
}) => {

  // 1. Safe Value Conversion (String -> Array for Multi-select)
  const safeValue = value || "";
  const componentValue = multiple 
    ? (safeValue ? safeValue.split(',').map(s => s.trim()).filter(s => s) : [])
    : safeValue;

  // 2. Shortcut Click Handler
  const handleShortcutClick = (text) => {
    if (multiple) {
      const currentList = componentValue;
      // Prevent duplicates
      if (!currentList.includes(text)) {
        const newList = [...currentList, text];
        onChange(newList.join(', '));
      }
    } else {
      onChange(text);
    }
  };

  return (
    <Box>
      <Autocomplete
        multiple={multiple}
        freeSolo
        options={options}
        value={componentValue}
        
        // 🟢 FIX 1: Ensure strict equality check for options
        isOptionEqualToValue={(option, value) => option === value}

        // 🟢 FIX 2: Handle both Strings and "Add" Objects
        getOptionLabel={(option) => {
          if (typeof option === 'string') return option;
          if (option.inputValue) return option.inputValue;
          return option.text || ''; 
        }}

        // 🟢 FIX 3: Filter Logic to show "Add 'X'"
        filterOptions={(options, params) => {
          const filtered = filter(options, params);
          const { inputValue } = params;
          
          // Check if the typed value already exists in the list
          const isExisting = options.some((option) => 
            inputValue.toLowerCase() === (typeof option === 'string' ? option : option.text || '').toLowerCase()
          );

          // If not existing, push a special object
          if (inputValue !== '' && !isExisting) {
            filtered.push({
              inputValue,
              title: `Add "${inputValue}"`,
              isNew: true // Marker for custom rendering
            });
          }
          return filtered;
        }}

        // 🟢 FIX 4: Robust Change Handler
        onChange={(event, newValue) => {
          let finalResult;

          if (multiple) {
            // newValue is an array of [Strings AND Objects]
            const processedList = newValue.map(item => {
              if (typeof item === 'string') return item;
              
              // If it's the "Add New" object
              if (item.inputValue) {
                if (onAddNew) onAddNew(item.inputValue, category); // Save to DB
                return item.inputValue; // Return just the text
              }
              return item;
            });
            finalResult = processedList.join(', ');
          } else {
            // Single Selection Logic
            if (typeof newValue === 'string') {
              finalResult = newValue;
            } else if (newValue && newValue.inputValue) {
              if (onAddNew) onAddNew(newValue.inputValue, category);
              finalResult = newValue.inputValue;
            } else {
              finalResult = newValue;
            }
          }
          
          onChange(finalResult || ""); // Update Parent State
        }}

        // 🟢 FIX 5: Render Option (Handles the "+ Add" style)
        renderOption={(props, option) => {
            const { key, ...otherProps } = props;
            return (
              <li key={key} {...otherProps}>
                  {option.isNew ? (
                      <span style={{ color: '#1976d2', fontWeight: 'bold' }}>
                          + {option.title}
                      </span>
                  ) : (
                      option
                  )}
              </li>
            );
        }}

        // 🟢 FIX 6: Render Tags (Chips for Multi-select)
        renderTags={(value, getTagProps) =>
          value.map((option, index) => {
             const { key, ...tagProps } = getTagProps({ index });
             return (
              <Chip 
                key={key}
                variant="outlined" 
                label={option} 
                size="small" 
                {...tagProps} 
                sx={{ bgcolor: '#e3f2fd', color: '#1565c0', fontWeight: 500 }}
              />
             );
          })
        }

        renderInput={(params) => (
          <TextField 
            {...params} 
            placeholder={multiple && componentValue.length > 0 ? "" : placeholder}
            fullWidth 
            size="small" 
            sx={sx} 
          />
        )}
      />

      {/* Shortcuts Display */}
      {shortcuts && shortcuts.length > 0 && (
        <Box display="flex" flexWrap="wrap" gap={0.5} mt={0.5}>
          {shortcuts.map((shortcut) => (
            <Chip 
              key={shortcut} 
              label={shortcut} 
              size="small" 
              onClick={() => handleShortcutClick(shortcut)}
              sx={{ 
                fontSize: '0.7rem', 
                height: '20px', 
                cursor: 'pointer',
                backgroundColor: '#f5f5f5', 
                border: '1px solid #e0e0e0',
                '&:hover': { backgroundColor: '#e3f2fd', borderColor: '#2196f3' }
              }} 
            />
          ))}
        </Box>
      )}
    </Box>
  );
};

export default MedicalHistoryInput;