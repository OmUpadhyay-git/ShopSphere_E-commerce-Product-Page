import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { CartProvider } from './context/CartContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { AppRoutes } from './routes/AppRoutes';

function ThemedToaster() {
  const { theme } = useTheme();
  const dark = theme === 'dark';

  return (
    <Toaster
      position="bottom-right"
      toastOptions={{
        duration: 2500,
        style: {
          background: dark ? '#0f172a' : '#ffffff',
          color: dark ? '#e2e8f0' : '#0f172a',
          border: dark ? '1px solid #334155' : '1px solid #e2e8f0',
          borderRadius: '12px',
          boxShadow:
            '0 10px 15px -3px rgb(15 23 42 / 0.08), 0 4px 6px -4px rgb(15 23 42 / 0.04)',
          fontSize: '0.875rem',
          padding: '10px 14px',
        },
        success: {
          iconTheme: {
            primary: '#2563eb',
            secondary: dark ? '#0f172a' : '#ffffff',
          },
        },
      }}
    />
  );
}

export function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <CartProvider>
          <AppRoutes />
          <ThemedToaster />
        </CartProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
