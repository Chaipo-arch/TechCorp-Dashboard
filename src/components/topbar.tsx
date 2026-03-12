import * as React from 'react';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Toolbar from '@mui/material/Toolbar';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import Menu from '@mui/material/Menu';
import Container from '@mui/material/Container';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import Tooltip from '@mui/material/Tooltip';
import MenuItem from '@mui/material/MenuItem';
import InputBase from '@mui/material/InputBase';
import Badge from '@mui/material/Badge';
import { useTheme } from '@mui/material/styles';

// 1. Import de React Router
import { useNavigate, useLocation } from 'react-router-dom'; 

import { Zap, Search, Sun, Bell, Settings, Menu as MenuIcon, Moon } from 'lucide-react';
import { useColorMode } from './ThemeContextProvider';

const pages = ['Dashboard', 'Tools', 'Analytics', 'Settings'];
const settings = ['Profile', 'Account', 'Dashboard', 'Logout'];

function ResponsiveAppBar() {
  const theme = useTheme(); 
  const { toggleColorMode, mode } = useColorMode(); 

  // 2. Initialisation des hooks
  const navigate = useNavigate();
  const location = useLocation();

  const [anchorElNav, setAnchorElNav] = React.useState<null | HTMLElement>(null);
  const [anchorElUser, setAnchorElUser] = React.useState<null | HTMLElement>(null);
  const [searchValue, setSearchValue] = React.useState('');

  const handleNavigate = (page: string) => {
    setAnchorElNav(null); // Ferme le menu mobile
    const path = page === 'Dashboard' ? '/' : `/${page.toLowerCase()}`;
    navigate(path);
  };
  const handleGlobalSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
  if (e.key === 'Enter' && searchValue.trim() !== '') {
    navigate(`/tools?search=${encodeURIComponent(searchValue)}`);
    setSearchValue(''); // Optionnel : vider l'input après recherche
  }
};
  // 4. Déterminer si un lien est actif
  const isActive = (page: string) => {
    const path = page === 'Dashboard' ? '/' : `/${page.toLowerCase()}`;
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const handleOpenNavMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorElNav(event.currentTarget);
  };
  const handleOpenUserMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorElUser(event.currentTarget);
  };
  const handleCloseNavMenu = () => {
    setAnchorElNav(null);
  };
  const handleCloseUserMenu = () => {
    setAnchorElUser(null);
  };

  return (
    <AppBar 
      position="sticky"
      sx={{ 
        top: 0,
        bgcolor: 'background.default',
        backgroundImage: 'none', 
        boxShadow: 'none',
        borderBottom: `1px solid ${theme.palette.divider}`,
        color: 'text.primary',
      }}
    >
      <Container maxWidth={false} sx={{ px: { xs: 2, md: 4 } }}>
        <Toolbar disableGutters>
          
          {/* DESKTOP : LOGO */}
          <Box 
            sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', mr: 4, gap: 1, cursor: 'pointer' }}
            onClick={() => navigate('/')}
          >
            <Box sx={{ bgcolor: 'primary.main', p: 0.5, borderRadius: 1, display: 'flex' }}>
              <Zap size={20} color="white" fill="white" />
            </Box>
            <Typography variant="h6" noWrap sx={{ fontFamily: 'sans-serif', fontWeight: 700, letterSpacing: '-.05rem', color: 'inherit' }}>
              TechCorp
            </Typography>
          </Box>

          {/* MOBILE : MENU BURGER */}
          <Box sx={{ flexGrow: 1, display: { xs: 'flex', md: 'none' } }}>
            <IconButton size="large" onClick={handleOpenNavMenu} color="inherit">
              <MenuIcon />
            </IconButton>
            <Menu
              id="menu-appbar"
              anchorEl={anchorElNav}
              anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
              keepMounted
              transformOrigin={{ vertical: 'top', horizontal: 'left' }}
              open={Boolean(anchorElNav)}
              onClose={handleCloseNavMenu}
            >
              {pages.map((page) => (
                <MenuItem 
                  key={page} 
                  onClick={() => handleNavigate(page)} // Utilisation de handleNavigate
                  selected={isActive(page)}
                >
                  <Typography textAlign="center" fontWeight={isActive(page) ? 'bold' : 'normal'}>
                    {page}
                  </Typography>
                </MenuItem>
              ))}
            </Menu>
          </Box>

          {/* MOBILE : LOGO */}
          <Box 
            sx={{ display: { xs: 'flex', md: 'none' }, flexGrow: 1, alignItems: 'center', gap: 1, cursor: 'pointer' }}
            onClick={() => navigate('/')}
          >
            <Box sx={{ bgcolor: 'primary.main', p: 0.5, borderRadius: 1, display: 'flex' }}>
              <Zap size={20} color="white" fill="white" />
            </Box>
            <Typography variant="h5" noWrap sx={{ fontFamily: 'sans-serif', fontWeight: 700, letterSpacing: '-.05rem', color: 'inherit' }}>
              TechCorp
            </Typography>
          </Box>

          {/* DESKTOP : NAVIGATION */}
          <Box sx={{ flexGrow: 1, display: { xs: 'none', md: 'flex' }, gap: 2 }}>
            {pages.map((page) => (
              <Button
                key={page}
                onClick={() => handleNavigate(page)} // Utilisation de handleNavigate
                sx={{ 
                  my: 2, 
                  color: isActive(page) ? 'primary.main' : 'text.secondary', // Couleur conditionnelle
                  display: 'block', 
                  textTransform: 'none', 
                  fontWeight: isActive(page) ? 700 : 500, // Gras si actif
                  '&:hover': { color: isActive(page) ? 'primary.main' : 'text.primary' }
                }}
              >
                {page}
              </Button>
            ))}
          </Box>

          {/* DESKTOP : RECHERCHE & ICÔNES */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box sx={{ display: { xs: 'none', sm: 'flex' }, alignItems: 'center', bgcolor: 'background.paper', border: `1px solid ${theme.palette.divider}`, borderRadius: 2, px: 1.5, py: 0.5, mr: 2 }}>
              <Search size={18} color={theme.palette.text.secondary} />
              <InputBase 
                placeholder="Search tools... (Press Enter)" 
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                onKeyDown={handleGlobalSearch} // Déclenche la recherche sur Entrée
                sx={{ ml: 1, color: 'text.primary', '& input': { p: 0, fontSize: '0.875rem' } }} 
              />
            </Box>
            <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 1, mr: 1, color: 'text.secondary' }}>
              <IconButton color="inherit" onClick={toggleColorMode} sx={{ '&:hover': { color: 'text.primary' } }}>
                {mode === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
              </IconButton>
              <IconButton color="inherit" sx={{ '&:hover': { color: 'text.primary' } }}>
                <Badge variant="dot" sx={{ '& .MuiBadge-badge': { backgroundColor: '#ef4444' } }}>
                  <Bell size={20} />
                </Badge>
              </IconButton>
              <IconButton color="inherit" sx={{ '&:hover': { color: 'text.primary' } }}>
                <Settings size={20} />
              </IconButton>
            </Box>
            <Tooltip title="Open settings">
              <IconButton onClick={handleOpenUserMenu} sx={{ p: 0, ml: 1 }}>
                <Avatar sx={{ width: 32, height: 32 }} alt="User" src="/static/images/avatar/2.jpg" />
              </IconButton>
            </Tooltip>
            <Menu sx={{ mt: '45px' }} id="menu-appbar" anchorEl={anchorElUser} anchorOrigin={{ vertical: 'top', horizontal: 'right' }} keepMounted transformOrigin={{ vertical: 'top', horizontal: 'right' }} open={Boolean(anchorElUser)} onClose={handleCloseUserMenu}>
              {settings.map((setting) => (
                <MenuItem key={setting} onClick={handleCloseUserMenu}>
                  <Typography textAlign="center">{setting}</Typography>
                </MenuItem>
              ))}
            </Menu>
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
}

export default ResponsiveAppBar;