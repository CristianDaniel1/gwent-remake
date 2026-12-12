import '@fontsource/alegreya-sans/400.css';
import '@fontsource/alegreya-sans/500.css';
import '@fontsource/alegreya-sans/700.css';
import '@fontsource/alegreya-sans-sc/500.css';
import '@fontsource/alegreya-sans-sc/700.css';
import '@fontsource/cinzel/400.css';
import '@fontsource/cinzel/700.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from '@/app/App';
import { bootSettings } from '@/features/settings';
import { reportError } from '@/shared/lib/report-error';
import '@/styles/index.css';

const render = () => {
  const root = document.getElementById('root');
  if (!root) throw new Error('#root element not found');
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
};

const start = async () => {
  try {
    await bootSettings();
  } catch (error) {
    reportError('boot: settings', error);
  }
  render();
};

void start();
