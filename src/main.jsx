import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles/base.css';
import './styles/toast.css';
import './styles/components.css';
import './styles/status.css';
import './styles/profile.css';
import './styles/tcc-form.css';
import './styles/upload.css';
import './styles/detail.css';
import './styles/board.css';
import './styles/dashboard.css';
import './styles/charts.css';
import './styles/responsive.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
