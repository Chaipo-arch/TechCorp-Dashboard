import React from 'react';
import { Box, Typography, Chip, useTheme } from '@mui/material';

interface StatCardProps {
  title: string;
  value: string;
  total?: string;
  trend: string;
  trendColor: string;
  icon: React.ReactNode;
  iconBg: string;
}

export default function StatCard({ title, value, total, trend, trendColor, icon, iconBg }: StatCardProps) {
  const theme = useTheme();

  return (
    <Box
      sx={{
        bgcolor: 'background.paper',
        border: `1px solid ${theme.palette.divider}`,
        borderRadius: 3,
        p: 3,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        height: '100%',
        boxShadow: 'none',
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
        <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>
          {title}
        </Typography>
        <Box
          sx={{
            bgcolor: iconBg,
            borderRadius: 2,
            p: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
          }}
        >
          {icon}
        </Box>
      </Box>

      <Box>
        <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.5, mb: 1.5 }}>
          <Typography variant="h4" sx={{ fontWeight: 700, color: 'text.primary' }}>
            {value}
          </Typography>
          {total && (
            <Typography variant="h6" sx={{ color: 'text.secondary', fontWeight: 600 }}>
              {total}
            </Typography>
          )}
        </Box>
        <Chip 
          label={trend} 
          size="small" 
          sx={{ 
            bgcolor: trendColor, 
            color: 'white', 
            fontWeight: 600, 
            height: 24, 
            fontSize: '0.75rem' 
          }} 
        />
      </Box>
    </Box>
  );
}