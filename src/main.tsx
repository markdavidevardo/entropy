import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { migrateStoredData } from './utils/migrate.ts';
import './index.css';

try {
  migrateStoredData();
} catch (error) {
  console.error(error);
}

const root = document.getElementById('root');
if (root) createRoot(root).render(<ErrorBoundary><App /></ErrorBoundary>);
