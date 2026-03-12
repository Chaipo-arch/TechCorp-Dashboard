import React, { useState, useEffect } from 'react';
import { 
  Box, Typography, Table, TableBody, TableCell, TableContainer, 
  TableHead, TableRow, Chip, useTheme, CircularProgress
} from '@mui/material';
import { Calendar, Box as BoxIcon } from 'lucide-react';

interface Tool {
  id: number;
  name: string;
  owner_department?: string;
  active_users_count?: number;
  monthly_cost?: number; // On le rend optionnel dans l'interface
  status?: string; // Optionnel aussi pour éviter les crashs
  icon_url?: string;
}

export default function ToolsTable() {
  const theme = useTheme();
  const [toolsData, setToolsData] = useState<Tool[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRecentTools = async () => {
      try {
        const response = await fetch('https://tt-jsonserver-01.alt-tools.tech/tools?_sort=updated_at&_order=desc&_limit=8');
        const data = await response.json();
        setToolsData(data);
      } catch (error) {
        console.error("Erreur lors de la récupération des outils:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchRecentTools();
  }, []);
const truncate = (value: string, max = 25): string => {
  if (!value) return '';
  return value.length > max ? value.slice(0, max) + '...' : value;
};
  const getStatusColor = (status?: string) => {
    // Sécurité: si status n'existe pas, on retourne une couleur par défaut
    if (!status) return theme.palette.text.secondary;
    
    switch (status.toLowerCase()) {
      case 'active': return '#059669';
      case 'expiring': return '#d97706';
      case 'unused': return '#e11d48';
      default: return theme.palette.text.secondary;
    }
  };

  const capitalize = (s?: string) => {
    if (!s) return 'Unknown';
    return s.charAt(0).toUpperCase() + s.slice(1);
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4, bgcolor: 'background.paper', borderRadius: 3, mt: 4 }}>
        <CircularProgress size={30} />
      </Box>
    );
  }

  return (
    <Box
      sx={{
        bgcolor: 'background.paper',
        border: `1px solid ${theme.palette.divider}`,
        borderRadius: 3,
        p: 3,
        mt: 4,
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6" sx={{ fontWeight: 600, color: 'text.primary' }}>
          Recent Tools
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'text.secondary' }}>
          <Calendar size={18} />
          <Typography variant="body2">Last 30 days</Typography>
        </Box>
      </Box>

      <TableContainer>
        <Table sx={{ minWidth: 650 }} aria-label="tools table">
          <TableHead>
            <TableRow>
              <TableCell sx={{ color: 'text.secondary', borderBottom: `1px solid ${theme.palette.divider}` }}>Tool</TableCell>
              <TableCell sx={{ color: 'text.secondary', borderBottom: `1px solid ${theme.palette.divider}` }}>Department</TableCell>
              <TableCell sx={{ color: 'text.secondary', borderBottom: `1px solid ${theme.palette.divider}` }}>Users</TableCell>
              <TableCell sx={{ color: 'text.secondary', borderBottom: `1px solid ${theme.palette.divider}` }}>Monthly Cost</TableCell>
              <TableCell sx={{ color: 'text.secondary', borderBottom: `1px solid ${theme.palette.divider}` }}>Status</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {toolsData.map((row) => (
              <TableRow key={row.id} sx={{ '&:last-child td, &:last-child th': { border: 0 }, '&:hover': { bgcolor: 'action.hover' } }}>
                <TableCell component="th" scope="row" sx={{ borderBottom: `1px solid ${theme.palette.divider}` }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    {row.icon_url ? (
                      <img src={row.icon_url} alt={row.name || 'Tool'} width={24} height={24} style={{ borderRadius: 4 }} />
                    ) : (
                      <BoxIcon size={20} color={theme.palette.text.secondary} />
                    )}
                    <Typography variant="body2" sx={{ fontWeight: 500, color: 'text.primary' }}>
                      {row.name ? truncate(row.name, 30) : 'Unknown Tool'}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell sx={{ color: 'text.secondary', borderBottom: `1px solid ${theme.palette.divider}` }}>
                  {row.owner_department || '-'}
                </TableCell>
                <TableCell sx={{ color: 'text.secondary', borderBottom: `1px solid ${theme.palette.divider}` }}>
                  {/* Sécurité avec fallback (|| 0) */}
                  {(row.active_users_count || 0).toLocaleString()}
                </TableCell>
                <TableCell sx={{ color: 'text.secondary', borderBottom: `1px solid ${theme.palette.divider}` }}>
                  {/* C'EST ICI LA CORRECTION PRINCIPALE : on force un 0 si monthly_cost est undefined */}
                  €{(row.monthly_cost || 0).toLocaleString()}
                </TableCell>
                <TableCell sx={{ borderBottom: `1px solid ${theme.palette.divider}` }}>
                  <Chip 
                    label={capitalize(row.status)} 
                    size="small" 
                    sx={{ 
                      bgcolor: getStatusColor(row.status), 
                      color: 'white', 
                      height: 22, 
                      fontSize: '0.7rem',
                      fontWeight: 600
                    }} 
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}