import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  components: {
    // 1. FORCE ALL INPUTS TO BE WIDE ENOUGH
    MuiFormControl: {
      styleOverrides: {
        root: {
          minWidth: '140px !important', // This forces the box to stay wide
          width: '100%',                // Tries to fill the available space
          marginBottom: '10px'          // Adds breathing room
        }
      }
    },
    // 2. PREVENT LABEL TEXT FROM BEING CUT OFF
    MuiInputLabel: {
      styleOverrides: {
        root: {
          whiteSpace: 'nowrap',         // Prevents "1. Onset" from wrapping
          fontSize: '0.9rem'
        }
      }
    },
    // 3. FIX CHIPS (ASSOCIATED SYMPTOMS) WRAPPING
    MuiChip: {
      styleOverrides: {
        root: {
          height: 'auto',
          padding: '6px 4px',
          margin: '4px'
        },
        label: {
          whiteSpace: 'normal'          // Allows long text inside chips to wrap
        }
      }
    },
    // 4. FIX MODAL SCROLLING
    MuiDialogContent: {
      styleOverrides: {
        root: {
          padding: '24px !important',   // Adds padding so content isn't stuck to edges
        }
      }
    },
    // 5. FIX RADIO BUTTON GROUPS SQUASHING
    MuiRadioGroup: {
      styleOverrides: {
        root: {
          flexDirection: 'row',
          flexWrap: 'wrap'              // Forces wrapping if screen is narrow
        }
      }
    }
  }
});

export default theme;