import { useState, useEffect, useCallback } from 'react';

export interface Tool {
  id: number;
  name: string;
  category: string;
  owner_department: string;
  active_users_count: number;
  monthly_cost: number;
  status: string;
  icon_url?: string;
  updated_at?: string;
}

export const useTools = () => {
  const [tools, setTools] = useState<Tool[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTools = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch('https://tt-jsonserver-01.alt-tools.tech/tools?_sort=updated_at&_order=desc', {
        cache: 'no-store'
      });
      
      // Sécurité supplémentaire : on vérifie que le statut HTTP est bon (200-299)
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      setTools(data);
    } catch (error) {
      console.error("Erreur lors de la récupération des outils:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTools();
  }, [fetchTools]);

  return { tools, loading, refetch: fetchTools };
};