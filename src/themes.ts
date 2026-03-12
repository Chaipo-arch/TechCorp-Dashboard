import { createTheme } from '@mui/material/styles';

// Thème SOMBRE (inspiré de image_2.png)
export const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#4f46e5', // Indigo
    },
    background: {
      default: '#000000', // Vrai fond noir
      paper: '#0a0a0a',   // Fond légèrement plus clair pour les cartes
    },
    text: {
      primary: '#ffffff',
      secondary: '#a1a1aa',
    },
    divider: '#27272a', // Couleur des bordures fines
  },
  typography: {
    fontFamily: 'system-ui, -apple-system, sans-serif',
  },
});

// Thème CLAIR (inspiré de image_1.png)
export const lightTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#4f46e5',
    },
    background: {
      default: '#ffffff', // Vrai fond blanc
      paper: '#f9fafb',   // Fond légèrement plus gris pour les cartes
    },
    text: {
      primary: '#000000',
      secondary: '#71717a',
    },
    divider: '#e5e7eb', // Couleur des bordures fines
  },
  typography: {
    fontFamily: 'system-ui, -apple-system, sans-serif',
  },
});