import { ColorModeContextProvider } from './components/ThemeContextProvider';
import ResponsiveAppBar from './components/topbar';
import CssBaseline from '@mui/material/CssBaseline';
import { Box } from '@mui/material';
import { Outlet } from 'react-router-dom'; // Import de Outlet

function AppContent() {

  return (
    <Box 
      sx={{ 
        display: 'flex', 
        flexDirection: 'column',
       
      }}
    >
      <ResponsiveAppBar />
      
      <Box component="main" sx={{ p: { xs: 2, md: 4 }, flexGrow: 1 }}>
        {/* Outlet est la zone dynamique qui affichera la bonne page */}
        <Outlet /> 
      </Box>
    </Box>
  );
}

function App() {
  return (
    <ColorModeContextProvider>
      <CssBaseline />
      <AppContent />
    </ColorModeContextProvider>
  );
}

export default App;