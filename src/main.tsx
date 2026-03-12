import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import Dashboard from './components/Dashboard'
import ToolsPage from './pages/ToolsPage'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { Box } from '@mui/material'
import AnalyticsPage from './pages/AnalyticsPage';

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />, // App sert de "Layout" (mise en page globale)
    children: [
      {
        path: "/",
        element: <Dashboard />,
      },
      {
        path: "/tools",
        element: <ToolsPage />,
      },
      {
        path: "/analytics",
        element: <AnalyticsPage />,
      },
      {
        path: "/settings",
        element: (
          <Box sx={{ textAlign: 'center', mt: 10 }}>
            <h2>Settings Page</h2>
          </Box>
        ),
      }
    ]
  },
]);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)