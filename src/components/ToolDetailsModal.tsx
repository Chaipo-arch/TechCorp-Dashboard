import React from 'react';
import { Dialog, DialogTitle, DialogContent, Box, Typography, IconButton, Grid, Chip, Divider, useTheme } from '@mui/material';
import { X, Users, CreditCard, Calendar, Activity, ExternalLink } from 'lucide-react';
import { formatCurrency, formatNumber, getStatusColor } from '../utils/formatter';
import type { Tool } from '../hooks/useTools';

interface ToolDetailsModalProps {
  tool: Tool | null;
  onClose: () => void;
}

export default function ToolDetailsModal({ tool, onClose }: ToolDetailsModalProps) {
  const theme = useTheme();
  if (!tool) return null;

  return (
    <Dialog open={!!tool} onClose={onClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3, backgroundImage: 'none', bgcolor: 'background.paper' } }}>
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          {tool.icon_url ? (
            <img src={tool.icon_url} alt={tool.name} width={40} height={40} style={{ borderRadius: 8 }} />
          ) : (
            <Box sx={{ width: 40, height: 40, bgcolor: 'primary.main', borderRadius: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
              <ExternalLink size={20} />
            </Box>
          )}
          <Box>
            <Typography variant="h6" fontWeight="bold">{tool.name}</Typography>
            <Typography variant="body2" color="text.secondary">{tool.category} • {tool.owner_department}</Typography>
          </Box>
        </Box>
        <IconButton onClick={onClose} size="small"><X size={20} /></IconButton>
      </DialogTitle>
      
      <DialogContent dividers>
        <Grid container spacing={3} sx={{ mt: 0 }}>
          {/* Métriques */}
          <Grid item xs={6}>
            <Box sx={{ p: 2, bgcolor: 'background.default', borderRadius: 2, border: `1px solid ${theme.palette.divider}` }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1, color: 'text.secondary' }}>
                <CreditCard size={18} />
                <Typography variant="body2">Monthly Cost</Typography>
              </Box>
              <Typography variant="h5" fontWeight="bold">{formatCurrency(tool.monthly_cost)}</Typography>
            </Box>
          </Grid>
          <Grid item xs={6}>
            <Box sx={{ p: 2, bgcolor: 'background.default', borderRadius: 2, border: `1px solid ${theme.palette.divider}` }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1, color: 'text.secondary' }}>
                <Users size={18} />
                <Typography variant="body2">Active Users</Typography>
              </Box>
              <Typography variant="h5" fontWeight="bold">{formatNumber(tool.active_users_count)}</Typography>
            </Box>
          </Grid>

          <Grid item xs={12}><Divider /></Grid>

          {/* Statut et infos */}
          <Grid item xs={6}>
            <Typography variant="body2" color="text.secondary" mb={1}>Current Status</Typography>
            <Chip 
              icon={<Activity size={14} />} 
              label={tool.status.toUpperCase()} 
              sx={{ bgcolor: getStatusColor(tool.status, theme), color: 'white', fontWeight: 'bold' }} 
            />
          </Grid>
          <Grid item xs={6}>
            <Typography variant="body2" color="text.secondary" mb={1}>Last Updated</Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Calendar size={18} color={theme.palette.text.secondary} />
              <Typography variant="body2">{tool.updated_at ? new Date(tool.updated_at).toLocaleDateString() : 'N/A'}</Typography>
            </Box>
          </Grid>
        </Grid>
      </DialogContent>
    </Dialog>
  );
}