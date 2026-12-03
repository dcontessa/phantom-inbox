import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
// Order matters: responsive overrides in layout.css must load after the panel rules.
import './styles/base.css';
import './styles/panels.css';
import './styles/haunt.css';
import './styles/layout.css';
import './styles/terror.css';
import './styles/sound.css';
import './styles/safety.css';

const root = document.getElementById('root');
if (!root) throw new Error('Root element missing');

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
