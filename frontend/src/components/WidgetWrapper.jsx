import React, { useState, useRef, useEffect } from 'react';
import { Box, IconButton, Typography, TextField, Paper } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';
import OpenWithIcon from '@mui/icons-material/OpenWith'; // Resize icon

const WidgetWrapper = ({ 
  id, title, children, isEditing, 
  onRemove, onRename, 
  dragHandleProps 
}) => {
  const [currentTitle, setCurrentTitle] = useState(title);
  const [isRenaming, setIsRenaming] = useState(false);

  // Sync state if prop changes
  useEffect(() => { setCurrentTitle(title); }, [title]);

  const handleTitleSubmit = () => {
    setIsRenaming(false);
    onRename(id, currentTitle);
  };

  return (
    <Paper 
      elevation={isEditing ? 4 : 1}
      sx={{
        height: '100%', 
        display: 'flex', 
        flexDirection: 'column',
        position: 'relative',
        transition: 'box-shadow 0.2s, border 0.2s',
        border: isEditing ? '2px dashed #2196f3' : '1px solid #e0e0e0',
        borderRadius: 2,
        overflow: 'hidden',
        bgcolor: 'white'
      }}
    >
      {/* 🟢 WIDGET HEADER (Visible only in Edit Mode or if it has a title) */}
      <Box 
        sx={{
          p: 1, 
          bgcolor: isEditing ? '#e3f2fd' : '#f5f5f5', 
          borderBottom: '1px solid #e0e0e0',
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between',
          cursor: isEditing ? 'grab' : 'default'
        }}
        {... (isEditing ? dragHandleProps : {})}
      >
        <Box display="flex" alignItems="center" gap={1} flex={1}>
            {isEditing && <DragIndicatorIcon fontSize="small" color="disabled" />}
            
            {/* RENAME LOGIC */}
            {isRenaming ? (
                <TextField 
                    size="small" 
                    variant="standard" 
                    value={currentTitle} 
                    onChange={(e) => setCurrentTitle(e.target.value)} 
                    onBlur={handleTitleSubmit}
                    onKeyDown={(e) => e.key === 'Enter' && handleTitleSubmit()}
                    autoFocus
                />
            ) : (
                <Typography 
                    variant="subtitle2" 
                    fontWeight="bold" 
                    sx={{ cursor: isEditing ? 'text' : 'default', width: '100%' }}
                    onDoubleClick={() => isEditing && setIsRenaming(true)}
                    title={isEditing ? "Double click to rename" : ""}
                >
                    {currentTitle}
                </Typography>
            )}
        </Box>

        {/* DELETE BUTTON */}
        {isEditing && (
            <IconButton size="small" onClick={() => onRemove(id)} color="error">
                <CloseIcon fontSize="small" />
            </IconButton>
        )}
      </Box>

      {/* 🟢 WIDGET CONTENT */}
      <Box sx={{ flexGrow: 1, overflow: 'auto', p: 0 }}>
        {children}
      </Box>

      {/* 🟢 RESIZE HANDLE (Bottom Right) */}
      {isEditing && (
         <Box 
            sx={{
                position: 'absolute', bottom: 0, right: 0, 
                width: 20, height: 20, 
                cursor: 'nwse-resize', 
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                zIndex: 10, bgcolor: 'rgba(255,255,255,0.8)'
            }}
         >
            <OpenWithIcon sx={{ fontSize: 14, transform: 'rotate(90deg)', color: '#2196f3' }} />
         </Box>
      )}
    </Paper>
  );
};

export default WidgetWrapper;