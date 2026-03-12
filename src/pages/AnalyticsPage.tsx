import React, { useMemo, useState } from 'react';
import {
  Box, Typography, useTheme, Grid, Paper, Select, MenuItem,
  Button, Chip, CircularProgress, Stack, Divider
} from '@mui/material';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip as RechartsTooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts';
import { AlertTriangle, TrendingUp, ArrowRight, ArrowLeft } from 'lucide-react';
import { useTools } from '../hooks/useTools';
import { formatCurrency } from '../utils/formatter';
import { useNavigate } from 'react-router-dom';

// ─── Custom Tooltip ──────────────────────────────────────────────────────────
const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <Box sx={{
      bgcolor: 'background.paper',
      border: '1px solid',
      borderColor: 'divider',
      borderRadius: 2,
      p: 1.5,
      boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
    }}>
      {label && <Typography variant="caption" color="text.secondary" display="block" mb={0.5}>{label}</Typography>}
      {payload.map((p: any, i: number) => (
        <Typography key={i} variant="body2" fontWeight={600} color={p.color || 'text.primary'}>
          {formatCurrency(p.value)}
        </Typography>
      ))}
    </Box>
  );
};

// ─── Custom Donut Label ───────────────────────────────────────────────────────
const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
  if (percent < 0.05) return null;
  const RADIAN = Math.PI / 180;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);
  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={12} fontWeight={700}>
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

// ─── Metric Card ─────────────────────────────────────────────────────────────
interface MetricCardProps {
  title: string;
  value: string;
  subtitle: string;
  color: string;
}
const MetricCard: React.FC<MetricCardProps> = ({ title, value, subtitle, color }) => {
  const theme = useTheme();
  return (
    <Paper sx={{
      p: 3,
      borderRadius: 3,
      border: `1px solid ${theme.palette.divider}`,
      bgcolor: 'background.paper',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      transition: 'box-shadow 0.2s ease',
      '&:hover': { boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }
    }}>
      <Typography variant="body2" color="text.secondary" fontWeight={500}>{title}</Typography>
      <Typography variant="h3" fontWeight={800} sx={{ my: 1, lineHeight: 1 }}>{value}</Typography>
      <Typography variant="caption" sx={{ color, fontWeight: 600, fontSize: '0.78rem' }}>{subtitle}</Typography>
    </Paper>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────
export default function AnalyticsPage() {
  const theme = useTheme();
  const navigate = useNavigate();
  const { tools, loading } = useTools();
  const [timeRange, setTimeRange] = useState('90d');

  // 1. Spend Evolution (6 derniers mois)
  const spendEvolutionData = useMemo(() => {
    if (!tools || tools.length === 0) return [];
    const now = new Date();
    return Array.from({ length: 6 }, (_, i) => {
      const endOfMonth = new Date(now.getFullYear(), now.getMonth() - (5 - i) + 1, 0);
      const monthName = endOfMonth.toLocaleString('en-US', { month: 'short' });
      const total = tools.reduce((sum, tool) => {
        const cost = Number(tool.monthly_cost) || 0;
        const dateStr = (tool as any).created_at || (tool as any).updated_at;
        const toolDate = dateStr ? new Date(dateStr) : new Date('2000-01-01');
        return toolDate <= endOfMonth ? sum + cost : sum;
      }, 0);
      return { name: monthName, total };
    });
  }, [tools]);

  // 2. Budget par département
  const deptData = useMemo(() => {
    const costs: Record<string, number> = {};
    tools.forEach(t => {
      const dept = t.owner_department || 'Unknown';
      costs[dept] = (costs[dept] || 0) + (Number(t.monthly_cost) || 0);
    });
    return Object.entries(costs)
      .filter(([, v]) => v > 0)
      .sort((a, b) => b[1] - a[1])
      .map(([name, value]) => ({ name, value }));
  }, [tools]);

  // 3. Top 5 outils les plus chers
  const topExpensive = useMemo(() => (
    [...tools]
      .sort((a, b) => (Number(b.monthly_cost) || 0) - (Number(a.monthly_cost) || 0))
      .slice(0, 5)
      .map(t => ({
        ...t,
        // Normalise en number pour que Recharts puisse calculer la largeur des barres
        monthly_cost: Number(t.monthly_cost) || 0,
        shortName: t.name?.length > 22 ? t.name.slice(0, 20) + '…' : t.name,
      }))
  ), [tools]);

  const unusedTools = useMemo(() => tools.filter(t => t.status === 'unused'), [tools]);
  const potentialSavings = unusedTools.reduce((acc, t) => acc + (Number(t.monthly_cost) || 0), 0);

  const COLORS = [
    theme.palette.primary.main, '#8b5cf6', '#ec4899',
    '#f59e0b', '#10b981', '#ef4444', '#3b82f6', '#14b8a6',
  ];

  if (loading) return (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
      <CircularProgress />
    </Box>
  );

  return (
    <Box sx={{ maxWidth: 1400, mx: 'auto', width: '100%', pb: 6 }}>

      {/* ── Header ── */}
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 2 }}>
        <Stack spacing={0.5}>
          <Button
            startIcon={<ArrowLeft size={16} />}
            onClick={() => navigate('/')}
            sx={{ alignSelf: 'flex-start', textTransform: 'none', color: 'text.secondary', px: 0 }}
          >
            Back to Dashboard
          </Button>
          <Typography variant="h4" sx={{ fontWeight: 800, color: 'text.primary' }}>
            Analytics & BI
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Deep insights into usage patterns and cost optimization
          </Typography>
        </Stack>

        <Select
          size="small"
          value={timeRange}
          onChange={(e) => setTimeRange(e.target.value)}
          sx={{ minWidth: 150, bgcolor: 'background.paper', alignSelf: 'flex-start' }}
        >
          <MenuItem value="30d">Last 30 Days</MenuItem>
          <MenuItem value="90d">Last 90 Days</MenuItem>
          <MenuItem value="1y">Last Year</MenuItem>
        </Select>
      </Box>

      {/* ── Alert banner ── */}
      {unusedTools.length > 0 && (
        <Paper sx={{
          mb: 4, p: 3, borderRadius: 3,
          bgcolor: 'rgba(225, 29, 72, 0.05)',
          border: '1px solid rgba(225, 29, 72, 0.2)',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          flexWrap: 'wrap', gap: 2,
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box sx={{ p: 1.5, bgcolor: '#e11d48', borderRadius: 2, color: 'white', display: 'flex' }}>
              <AlertTriangle size={24} />
            </Box>
            <Box>
              <Typography variant="h6" color="#e11d48" fontWeight="bold">Cost Optimization Alert</Typography>
              <Typography variant="body2" color="text.secondary">
                You have {unusedTools.length} unused tools costing {formatCurrency(potentialSavings)}/month.
              </Typography>
            </Box>
          </Box>
          <Button
            variant="outlined" color="error"
            onClick={() => navigate('/tools?status=unused')}
            endIcon={<ArrowRight size={16} />}
          >
            Review Unused Tools
          </Button>
        </Paper>
      )}

      <Grid container spacing={3}>

        {/* ── 1. Spend Evolution (full width) ── */}
        <Grid item xs={12}>
          <Paper sx={{
            p: 3, borderRadius: 3,
            border: `1px solid ${theme.palette.divider}`,
            bgcolor: 'background.paper',
            height: { xs: 380, md: 440 },
            display: 'flex', flexDirection: 'column',
          }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6" fontWeight={700}>Monthly Spend Evolution</Typography>
              <Chip
                icon={<TrendingUp size={14} />}
                label="Based on tool creation date"
                color="primary" size="small" variant="outlined"
              />
            </Box>
            <Divider sx={{ mb: 2 }} />
            <Box sx={{ flexGrow: 1, minHeight: 0 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={spendEvolutionData} margin={{ top: 10, right: 16, left: 8, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={theme.palette.primary.main} stopOpacity={0.25} />
                      <stop offset="95%" stopColor={theme.palette.primary.main} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} vertical={false} />
                  <XAxis
                    dataKey="name"
                    stroke={theme.palette.text.secondary}
                    fontSize={13}
                    axisLine={false} tickLine={false}
                    tick={{ fontWeight: 500 }}
                  />
                  <YAxis
                    stroke={theme.palette.text.secondary}
                    fontSize={12}
                    tickFormatter={(v) => `€${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`}
                    axisLine={false} tickLine={false}
                    width={56}
                  />
                  <RechartsTooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone" dataKey="total"
                    stroke={theme.palette.primary.main} strokeWidth={2.5}
                    fillOpacity={1} fill="url(#colorTotal)"
                    dot={{ fill: theme.palette.primary.main, r: 4, strokeWidth: 0 }}
                    activeDot={{ r: 6, strokeWidth: 2, stroke: theme.palette.background.paper }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>

        {/* ── 2. Budget by Department (Donut) ── */}
        <Grid item xs={12} lg={6}>
          <Paper sx={{
            p: 3, borderRadius: 3,
            border: `1px solid ${theme.palette.divider}`,
            bgcolor: 'background.paper',
            height: { xs: 520, sm: 580, lg: 640 },
            display: 'flex', flexDirection: 'column',
          }}>
            <Typography variant="h6" fontWeight={700} mb={1}>Budget by Department</Typography>
            <Divider sx={{ mb: 1 }} />
            {/* Donut occupe tout l'espace dispo, légende en bas à hauteur fixe */}
            <Box sx={{ flexGrow: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
              <Box sx={{ flexGrow: 1, minHeight: 0 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={deptData}
                      cx="50%"
                      cy="50%"
                      innerRadius="35%"
                      outerRadius="72%"
                      paddingAngle={3}
                      dataKey="value"
                      labelLine={false}
                      label={renderCustomLabel}
                    >
                      {deptData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <RechartsTooltip
                      formatter={(val: number, name: string) => [formatCurrency(val), name]}
                      contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 16px rgba(0,0,0,0.12)' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </Box>
              {/* Légende manuelle — hauteur fixe, wrap en grille */}
              <Box sx={{
                flexShrink: 0,
                pt: 1.5,
                borderTop: `1px solid ${theme.palette.divider}`,
                display: 'flex',
                flexWrap: 'wrap',
                gap: '6px 20px',
                justifyContent: 'center',
                maxHeight: 120,
                overflowY: 'auto',
              }}>
                {deptData.map((entry, index) => (
                  <Box key={entry.name} sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                    <Box sx={{
                      width: 10, height: 10, borderRadius: '50%', flexShrink: 0,
                      bgcolor: COLORS[index % COLORS.length],
                    }} />
                    <Typography variant="caption" color="text.secondary">{entry.name}</Typography>
                    <Typography variant="caption" fontWeight={700} color="text.primary">
                      {formatCurrency(entry.value)}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </Box>
          </Paper>
        </Grid>

        {/* ── 3. Top Expensive Tools (custom CSS bars) ── */}
        <Grid item xs={12} lg={6}>
          <Paper sx={{
            p: 3, borderRadius: 3,
            border: `1px solid ${theme.palette.divider}`,
            bgcolor: 'background.paper',
            height: { xs: 520, sm: 580, lg: 640 },
            display: 'flex', flexDirection: 'column',
          }}>
            <Typography variant="h6" fontWeight={700} mb={1}>Top Expensive Tools</Typography>
            <Divider sx={{ mb: 2 }} />
            <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-around', gap: 1 }}>
              {(() => {
                const maxCost = topExpensive[0]?.monthly_cost || 1;
                return topExpensive.map((tool, index) => {
                  const pct = Math.max(4, (tool.monthly_cost / maxCost) * 100);
                  const color = COLORS[index % COLORS.length];
                  return (
                    <Box key={tool.name} sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                      {/* Ligne nom + valeur */}
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                        <Typography
                          variant="body2"
                          fontWeight={600}
                          color="text.primary"
                          sx={{ maxWidth: '65%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                        >
                          {tool.name}
                        </Typography>
                        <Typography variant="body2" fontWeight={700} sx={{ color }}>
                          {formatCurrency(tool.monthly_cost)}
                        </Typography>
                      </Box>
                      {/* Barre */}
                      <Box sx={{
                        width: '100%', height: 28, borderRadius: 1,
                        bgcolor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)',
                        overflow: 'hidden',
                      }}>
                        <Box sx={{
                          width: `${pct}%`,
                          height: '100%',
                          borderRadius: 1,
                          bgcolor: color,
                          opacity: 0.85,
                          transition: 'width 0.6s cubic-bezier(0.4,0,0.2,1)',
                        }} />
                      </Box>
                    </Box>
                  );
                });
              })()}
            </Box>
          </Paper>
        </Grid>

        {/* ── 4. KPI Cards ── */}
        <Grid item xs={12}>
          <Grid container spacing={2}>
            {[
              { title: 'Average Tool Adoption', value: '78%', subtitle: '▲ +5% this month', color: 'success.main' },
              { title: 'Estimated ROI',          value: '2.4×', subtitle: 'Based on time saved',         color: 'info.main'    },
              { title: 'New Tools (30d)',         value: '3',    subtitle: 'Pending security review',     color: 'warning.main' },
              { title: 'Tools Expiring Soon',     value: '12',   subtitle: 'Require immediate action',    color: 'error.main'   },
            ].map((metric, idx) => (
              <Grid item xs={12} sm={6} lg={3} key={idx}>
                <MetricCard {...metric} />
              </Grid>
            ))}
          </Grid>
        </Grid>

      </Grid>
    </Box>
  );
}