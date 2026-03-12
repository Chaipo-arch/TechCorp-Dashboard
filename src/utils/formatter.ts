// src/utils/formatters.ts
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(amount);
};

export const formatNumber = (num: number): string => {
  return new Intl.NumberFormat('fr-FR').format(num);
};

export const getStatusColor = (status: string, theme: any) => {
  switch (status.toLowerCase()) {
    case 'active': return '#059669'; // Vert
    case 'expiring': return '#d97706'; // Orange
    case 'unused': return '#e11d48'; // Rouge
    default: return theme.palette.text.secondary;
  }
};