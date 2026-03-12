import React, { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { ThemeProvider } from '@mui/material/styles';
import { darkTheme, lightTheme } from '../themes';

// Définition de l'interface pour le contexte
interface ColorModeContextType {
  toggleColorMode: () => void;
  mode: 'light' | 'dark';
}

// Création du contexte pour l'icône
const ColorModeContext = createContext<ColorModeContextType>({
  toggleColorMode: () => {},
  mode: 'dark',
});

// Un hook pour utiliser facilement le contexte n'importe où
export const useColorMode = () => useContext(ColorModeContext);

// Le composant fournisseur qui enveloppe l'application
interface ColorModeContextProviderProps {
  children: ReactNode;
}

export function ColorModeContextProvider({ children }: ColorModeContextProviderProps) {
  // État pour stocker le thème actuel
  const [mode, setMode] = useState<'light' | 'dark'>('dark');

  // useMemo pour mémoriser les fonctions afin de ne pas recréer d'objets à chaque rendu
  const colorMode = useMemo(
    () => ({
      // La fonction de basculement
      toggleColorMode: () => {
        setMode((prevMode) => (prevMode === 'light' ? 'dark' : 'light'));
      },
      mode,
    }),
    [mode]
  );

  // useMemo pour mémoriser le thème MUI actuel
  const theme = useMemo(() => (mode === 'light' ? lightTheme : darkTheme), [mode]);

  return (
    <ColorModeContext.Provider value={colorMode}>
      <ThemeProvider theme={theme}>
        {children}
      </ThemeProvider>
    </ColorModeContext.Provider>
  );
}