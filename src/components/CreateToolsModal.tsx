import React, { useState, useMemo } from 'react';
import { 
  Dialog, DialogTitle, DialogContent, DialogActions, 
  Button, TextField, Grid, Select, MenuItem, 
  FormControl, InputLabel, CircularProgress, IconButton, Typography
} from '@mui/material';
import { X } from 'lucide-react';
import { useTools } from '../hooks/useTools';

interface NewToolModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

// Le format exact attendu par ton API
const initialFormState = {
  name: "",
  description: "",
  vendor: "",
  category: "",
  owner_department: "",
  website_url: "",
  icon_url: "",
  status: "active",
  monthly_cost: 0,
  active_users_count: 0
};

export default function NewToolModal({ open, onClose, onSuccess }: NewToolModalProps) {
  const { tools } = useTools(); // On récupère les outils pour en extraire les départements
  const [formData, setFormData] = useState(initialFormState);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Extraction dynamique des départements uniques depuis l'API
  const uniqueDepartments = useMemo(() => {
    const deps = tools.map(t => t.owner_department).filter(Boolean);
    return Array.from(new Set(deps));
  }, [tools]);

  // Extraction dynamique des catégories (Bonus UX)
  const uniqueCategories = useMemo(() => {
    const cats = tools.map(t => t.category).filter(Boolean);
    return Array.from(new Set(cats));
  }, [tools]);

  const handleChange = (e: any) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      // On s'assure que les coûts et utilisateurs sont convertis en nombres
      [name]: (name === 'monthly_cost' || name === 'active_users_count') ? Number(value) : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch('https://tt-jsonserver-01.alt-tools.tech/tools', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) throw new Error('Erreur lors de la création');

      onSuccess(); // Déclenche le refetch dans ToolsPage
      setFormData(initialFormState); // Réinitialise le formulaire
      onClose(); // Ferme la modale
    } catch (error) {
      console.error("Erreur de sauvegarde:", error);
      alert("Une erreur est survenue lors de la création de l'outil.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setFormData(initialFormState);
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 2 }}>
        <Typography variant="h6" fontWeight="bold">Add New Tool</Typography>
        <IconButton onClick={handleClose} size="small"><X size={20} /></IconButton>
      </DialogTitle>

      <form onSubmit={handleSubmit}>
        <DialogContent dividers>
          <Grid container spacing={2}>
            {/* Ligne 1 : Nom et Vendeur */}
            <Grid item xs={12} sm={6}>
              <TextField fullWidth required label="Tool Name" name="name" value={formData.name} onChange={handleChange} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth required label="Vendor (e.g., Figma Inc)" name="vendor" value={formData.vendor} onChange={handleChange} />
            </Grid>

            {/* Ligne 2 : Description */}
            <Grid item xs={12}>
              <TextField fullWidth label="Description" name="description" value={formData.description} onChange={handleChange} multiline rows={2} />
            </Grid>

            {/* Ligne 3 : Catégorie et Département (Select) */}
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth required sx={{ minWidth: 220 }}>
                <InputLabel id="category-label" shrink>Category</InputLabel>
                <Select 
                  labelId="category-label"
                  name="category" 
                  value={formData.category} 
                  label="Category" 
                  onChange={handleChange}
                  displayEmpty // <-- Force l'affichage de l'option vide
                  notched // <-- Assure que la bordure se coupe bien
                >
                  <MenuItem value="" disabled>
                    <em>-- Select a category --</em>
                  </MenuItem>
                  {uniqueCategories.map(cat => (
                    <MenuItem key={cat} value={cat}>{cat}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth required sx={{ minWidth: 220 }}>
                <InputLabel id="department-label" shrink>Department</InputLabel>
                <Select 
                  labelId="department-label"
                  name="owner_department" 
                  value={formData.owner_department} 
                  label="Department" 
                  onChange={handleChange}
                  displayEmpty
                  notched
                >
                  <MenuItem value="" disabled>
                    <em>-- Select a department --</em>
                  </MenuItem>
                  {uniqueDepartments.map(dept => (
                    <MenuItem key={dept} value={dept}>{dept}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {/* Ligne 4 : URLs */}
            <Grid item xs={12} sm={6}>
              <TextField fullWidth  label="Website URL" name="website_url" type="url" placeholder="https://..." value={formData.website_url} onChange={handleChange} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Icon URL" name="icon_url" type="url" placeholder="https://..." value={formData.icon_url} onChange={handleChange} />
            </Grid>

            {/* Ligne 5 : Métriques et Statut */}
            <Grid item xs={12} sm={4}>
              <TextField fullWidth required label="Monthly Cost (€)" name="monthly_cost" type="number" inputProps={{ min: 0, step: 0.01 }} value={formData.monthly_cost} onChange={handleChange} />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField fullWidth required label="Active Users" name="active_users_count" type="number" inputProps={{ min: 0 }} value={formData.active_users_count} onChange={handleChange} />
            </Grid>
            <Grid item xs={12} sm={4}>
              <FormControl fullWidth required>
                <InputLabel id="status-label">Status</InputLabel>
                <Select 
                  labelId="status-label"
                  name="status" 
                  value={formData.status} 
                  label="Status" 
                  onChange={handleChange}
                >
                  <MenuItem value="" disabled>
                    <em>-- Select a status --</em>
                  </MenuItem>
                  <MenuItem value="active">Active</MenuItem>
                  <MenuItem value="expiring">Expiring</MenuItem>
                  <MenuItem value="unused">Unused</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </DialogContent>
        
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={handleClose} color="inherit" disabled={isSubmitting}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={isSubmitting} sx={{ borderRadius: 2 }}>
            {isSubmitting ? <CircularProgress size={24} color="inherit" /> : 'Create Tool'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}