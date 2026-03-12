import React, { useState, useEffect, useMemo } from 'react';
import { 
  Box, Typography, Table, TableBody, TableCell, TableContainer, 
  TableHead, TableRow, Chip, useTheme, CircularProgress, 
  TextField, MenuItem, Select, Button, Checkbox,
  TablePagination, IconButton, TableSortLabel // <-- Ajout de TableSortLabel
} from '@mui/material';
import { Plus, MoreVertical, Box as BoxIcon, Filter } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import NewToolModal from '../components/CreateToolsModal'; 
import ToolDetailsModal from '../components/ToolDetailsModal';
import { useTools } from '../hooks/useTools'; 
import type { Tool } from '../hooks/useTools';
import { getStatusColor } from '../utils/formatter'; 

// --- TYPES POUR LE TRI ---
type Order = 'asc' | 'desc';

export default function ToolsPage() {
  const theme = useTheme();
  
  const { tools, loading, refetch } = useTools();
  
  const [selectedTool, setSelectedTool] = useState<Tool | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const [departmentFilter, setDepartmentFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [selected, setSelected] = useState<number[]>([]);

  // NOUVEAUX ÉTATS POUR LE TRI
  const [order, setOrder] = useState<Order>('desc');
  const [orderBy, setOrderBy] = useState<keyof Tool>('monthly_cost');

  useEffect(() => {
    setSearchTerm(searchParams.get('search') || '');
  }, [searchParams]);

  // Logique de filtrage croisé
  const filteredTools = useMemo(() => {
    return tools.filter(tool => {
      const matchesSearch = (tool.name || '').toLowerCase().includes(searchTerm.toLowerCase());
      const matchesDept = departmentFilter === 'All' || tool.owner_department === departmentFilter;
      const matchesStatus = statusFilter === 'All' || (tool.status || '').toLowerCase() === statusFilter.toLowerCase();
      return matchesSearch && matchesDept && matchesStatus;
    });
  }, [tools, searchTerm, departmentFilter, statusFilter]);

  // --- LOGIQUE DE TRI ---
  const handleRequestSort = (property: keyof Tool) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const sortedTools = useMemo(() => {
    return [...filteredTools].sort((a, b) => {
      // Valeurs par défaut pour éviter les crashs sur des champs vides
      const valA = a[orderBy] ?? '';
      const valB = b[orderBy] ?? '';

      if (valB < valA) {
        return order === 'asc' ? 1 : -1;
      }
      if (valB > valA) {
        return order === 'asc' ? -1 : 1;
      }
      return 0;
    });
  }, [filteredTools, order, orderBy]);

  // On pagine à partir de la liste TRIÉE (sortedTools) et non plus simplement filtrée
  const paginatedTools = sortedTools.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  const handleSelectAllClick = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      setSelected(paginatedTools.map((n) => n.id));
      return;
    }
    setSelected([]);
  };

  const getStatusColorLocal = (status?: string) => {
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

  const uniqueDepartments = ['All', ...Array.from(new Set(tools.map(t => t.owner_department).filter(Boolean)))];

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 1400, mx: 'auto', width: '100%', pb: 6 }}>
      {/* En-tête */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 4, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: 'text.primary', mb: 1 }}>
            Tools Catalog
          </Typography>
          <Typography variant="body1" sx={{ color: 'text.secondary' }}>
            Manage and track all software tools used across the company
          </Typography>
        </Box>
        <Button 
          variant="contained" 
          startIcon={<Plus size={20} />}
          sx={{ bgcolor: theme.palette.primary.main, textTransform: 'none', fontWeight: 600, borderRadius: 2 }}
          onClick={() => setIsModalOpen(true)} 
        >
          Add New Tool
        </Button>
      </Box>

      {/* Filtres */}
      <Box sx={{ 
        display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap', 
        bgcolor: 'background.paper', p: 2, borderRadius: 3, 
        border: `1px solid ${theme.palette.divider}` 
      }}>
        <TextField
          placeholder="Search in tools catalog..."
          variant="outlined"
          size="small"
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setSearchParams(e.target.value ? { search: e.target.value } : {});
          }}
          sx={{ flexGrow: 1, minWidth: 250 }}
        />
        <Select
          size="small"
          value={departmentFilter}
          onChange={(e) => setDepartmentFilter(e.target.value)}
          sx={{ minWidth: 180 }}
          displayEmpty
        >
          {uniqueDepartments.map(dept => (
            <MenuItem key={dept} value={dept}>{dept === 'All' ? 'All Departments' : dept}</MenuItem>
          ))}
        </Select>
        <Select
          size="small"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          sx={{ minWidth: 150 }}
        >
          <MenuItem value="All">All Statuses</MenuItem>
          <MenuItem value="active">Active</MenuItem>
          <MenuItem value="expiring">Expiring</MenuItem>
          <MenuItem value="unused">Unused</MenuItem>
        </Select>
      </Box>

      {/* Tableau */}
      <Box sx={{ bgcolor: 'background.paper', border: `1px solid ${theme.palette.divider}`, borderRadius: 3, overflow: 'hidden' }}>
        {selected.length > 0 && (
          <Box sx={{ bgcolor: 'action.selected', p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="subtitle1" color="primary" fontWeight="600">
              {selected.length} tool(s) selected
            </Typography>
            <Button size="small" variant="outlined" color="primary">Bulk Actions</Button>
          </Box>
        )}

        <TableContainer>
          <Table sx={{ minWidth: 800 }}>
            <TableHead>
              <TableRow sx={{ bgcolor: 'background.default' }}>
                <TableCell padding="checkbox" sx={{ borderBottom: `1px solid ${theme.palette.divider}` }}>
                  <Checkbox 
                    color="primary"
                    indeterminate={selected.length > 0 && selected.length < paginatedTools.length}
                    checked={paginatedTools.length > 0 && selected.length === paginatedTools.length}
                    onChange={handleSelectAllClick}
                  />
                </TableCell>
                
                {/* Colonne NOM (Non triable ici pour simplifier, mais on pourrait le faire) */}
                <TableCell sx={{ color: 'text.secondary', fontWeight: 600, borderBottom: `1px solid ${theme.palette.divider}` }}>Tool Name</TableCell>
                
                {/* Colonnes Triables via TableSortLabel */}
                <TableCell sx={{ color: 'text.secondary', fontWeight: 600, borderBottom: `1px solid ${theme.palette.divider}` }}>
                  <TableSortLabel
                    active={orderBy === 'category'}
                    direction={orderBy === 'category' ? order : 'asc'}
                    onClick={() => handleRequestSort('category')}
                  >
                    Category
                  </TableSortLabel>
                </TableCell>
                
                <TableCell sx={{ color: 'text.secondary', fontWeight: 600, borderBottom: `1px solid ${theme.palette.divider}` }}>
                  <TableSortLabel
                    active={orderBy === 'owner_department'}
                    direction={orderBy === 'owner_department' ? order : 'asc'}
                    onClick={() => handleRequestSort('owner_department')}
                  >
                    Department
                  </TableSortLabel>
                </TableCell>
                
                <TableCell sx={{ color: 'text.secondary', fontWeight: 600, borderBottom: `1px solid ${theme.palette.divider}` }}>
                  <TableSortLabel
                    active={orderBy === 'active_users_count'}
                    direction={orderBy === 'active_users_count' ? order : 'asc'}
                    onClick={() => handleRequestSort('active_users_count')}
                  >
                    Users
                  </TableSortLabel>
                </TableCell>
                
                <TableCell sx={{ color: 'text.secondary', fontWeight: 600, borderBottom: `1px solid ${theme.palette.divider}` }}>
                  <TableSortLabel
                    active={orderBy === 'monthly_cost'}
                    direction={orderBy === 'monthly_cost' ? order : 'asc'}
                    onClick={() => handleRequestSort('monthly_cost')}
                  >
                    Monthly Cost
                  </TableSortLabel>
                </TableCell>
                
                <TableCell sx={{ color: 'text.secondary', fontWeight: 600, borderBottom: `1px solid ${theme.palette.divider}` }}>Status</TableCell>
                <TableCell align="right" sx={{ borderBottom: `1px solid ${theme.palette.divider}` }}></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedTools.length > 0 ? paginatedTools.map((row) => {
                const isItemSelected = selected.indexOf(row.id) !== -1;
                return (
                  <TableRow 
                    key={row.id} 
                    hover 
                    onClick={() => setSelectedTool(row)} 
                    role="checkbox"
                    aria-checked={isItemSelected}
                    selected={isItemSelected}
                    sx={{ 
                      cursor: 'pointer', 
                      '&:last-child td, &:last-child th': { border: 0 },
                      bgcolor: isItemSelected ? 'rgba(79, 70, 229, 0.08)' : 'inherit',
                    }}
                  >
                    <TableCell padding="checkbox" sx={{ borderBottom: `1px solid ${theme.palette.divider}` }}>
                      <Checkbox color="primary" checked={isItemSelected} onClick={(e) => {
                        e.stopPropagation();
                      }}/>
                    </TableCell>
                    <TableCell sx={{ borderBottom: `1px solid ${theme.palette.divider}` }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        {row.icon_url ? (
                          <img src={row.icon_url} alt={row.name || 'Tool'} width={28} height={28} style={{ borderRadius: 6 }} />
                        ) : (
                          <BoxIcon size={24} color={theme.palette.text.secondary} />
                        )}
                        <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                          {row.name || 'Unknown Tool'}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell sx={{ color: 'text.secondary', borderBottom: `1px solid ${theme.palette.divider}` }}>{row.category || '-'}</TableCell>
                    <TableCell sx={{ color: 'text.secondary', borderBottom: `1px solid ${theme.palette.divider}` }}>{row.owner_department || '-'}</TableCell>
                    <TableCell sx={{ color: 'text.secondary', borderBottom: `1px solid ${theme.palette.divider}` }}>{(row.active_users_count || 0).toLocaleString()}</TableCell>
                    <TableCell sx={{ color: 'text.secondary', fontWeight: 500, borderBottom: `1px solid ${theme.palette.divider}` }}>€{(row.monthly_cost || 0).toLocaleString()}</TableCell>
                    <TableCell sx={{ borderBottom: `1px solid ${theme.palette.divider}` }}>
                      <Chip label={capitalize(row.status)} size="small" sx={{ bgcolor: getStatusColorLocal(row.status), color: 'white', height: 22, fontSize: '0.7rem', fontWeight: 600 }} />
                    </TableCell>
                    <TableCell align="right" sx={{ borderBottom: `1px solid ${theme.palette.divider}` }}>
                      <IconButton size="small" onClick={(e) => e.stopPropagation()}>
                        <MoreVertical size={18} />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                );
              }) : (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 6, color: 'text.secondary' }}>
                    <Filter size={40} style={{ opacity: 0.5, marginBottom: 8 }} />
                    <Typography>No tools found matching your criteria</Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        
        <TablePagination
          rowsPerPageOptions={[10, 25, 50]}
          component="div"
          count={filteredTools.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={(e, newPage) => setPage(newPage)}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(0);
          }}
          sx={{ borderTop: `1px solid ${theme.palette.divider}` }}
        />
      </Box>

      <NewToolModal 
        open={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={refetch} 
      />

      <ToolDetailsModal 
        tool={selectedTool} 
        onClose={() => setSelectedTool(null)} 
      />

    </Box>
  );
}