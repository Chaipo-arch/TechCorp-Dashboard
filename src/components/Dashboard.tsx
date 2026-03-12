import React, { useState, useEffect } from 'react';
import { Box, Typography, CircularProgress } from '@mui/material';
import { TrendingUp, Wrench, Building2, Users } from 'lucide-react';
import StatCard from './StatCard';
import ToolsTable from './ToolsTable';

export default function Dashboard() {
  const [kpiData, setKpiData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // Appels parallèles à l'API pour récupérer toutes les infos nécessaires
        const [analyticsRes, toolsRes, deptsRes] = await Promise.all([
          fetch('https://tt-jsonserver-01.alt-tools.tech/analytics'),
          fetch('https://tt-jsonserver-01.alt-tools.tech/tools'),
          fetch('https://tt-jsonserver-01.alt-tools.tech/departments')
        ]);

        const analytics = await analyticsRes.json();
        const tools = await toolsRes.json();
        const depts = await deptsRes.json();

        // On formate les données pour nos StatCards
        setKpiData({
          budget: `€${analytics.budget_overview.current_month_total.toLocaleString()}`,
          budgetLimit: `/€${(analytics.budget_overview.monthly_limit / 1000)}k`,
          budgetTrend: analytics.kpi_trends.budget_change,
          
          toolsCount: tools.length.toString(),
          toolsTrend: analytics.kpi_trends.tools_change,
          
          departmentsCount: depts.length.toString(),
          departmentsTrend: analytics.kpi_trends.departments_change,
          
          costPerUser: `€${analytics.cost_analytics.cost_per_user}`,
          costPerUserTrend: analytics.kpi_trends.cost_per_user_change,
        });
      } catch (error) {
        console.error("Erreur lors de la récupération des données:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading || !kpiData) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 1400, mx: 'auto', width: '100%' }}>
      <Box sx={{ mb: { xs: 3, md: 4 } }}>
        <Typography variant="h4" sx={{ fontWeight: 800, color: 'text.primary', mb: 1, fontSize: { xs: '1.75rem', md: '2.125rem' } }}>
          Internal Tools Dashboard
        </Typography>
        <Typography variant="body1" sx={{ color: 'text.secondary', fontSize: { xs: '0.875rem', md: '1rem' } }}>
          Monitor and manage your organization's software tools and expenses
        </Typography>
      </Box>

      <Box 
        sx={{ 
          display: 'grid', 
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
          gap: { xs: 2, md: 3 },
          mb: { xs: 4, md: 5 }
        }}
      >
        <StatCard 
          title="Monthly Budget" 
          value={kpiData.budget} 
          total={kpiData.budgetLimit} 
          trend={kpiData.budgetTrend} 
          trendColor="#059669" 
          icon={<TrendingUp size={20} />} 
          iconBg="#059669"
        />
        <StatCard 
          title="Active Tools" 
          value={kpiData.toolsCount} 
          trend={kpiData.toolsTrend} 
          trendColor="#4f46e5" 
          icon={<Wrench size={20} />} 
          iconBg="#4f46e5"
        />
        <StatCard 
          title="Departments" 
          value={kpiData.departmentsCount} 
          trend={kpiData.departmentsTrend} 
          trendColor="#e11d48" 
          icon={<Building2 size={20} />} 
          iconBg="#e11d48"
        />
        <StatCard 
          title="Cost/User" 
          value={kpiData.costPerUser} 
          trend={kpiData.costPerUserTrend} 
          trendColor="#db2777" 
          icon={<Users size={20} />} 
          iconBg="#db2777"
        />
      </Box>

      <ToolsTable />
    </Box>
  );
}