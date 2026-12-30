import React from 'react';
import ReactDOM from 'react-dom/client';

import { initMessages } from '../i18n';
import { SidepanelApp } from './SidepanelApp';
import './sidepanel.css';

const root = document.getElementById('root');
if (!root) {
  throw new Error('Sidepanel root element was not found.');
}

// Preload the active locale before mounting so the first paint is localized.
void initMessages().then(
  () => {
    ReactDOM.createRoot(root).render(
      <React.StrictMode>
        <SidepanelApp />
      </React.StrictMode>,
    );
  },
  () => {
    ReactDOM.createRoot(root).render(
      <React.StrictMode>
        <SidepanelApp />
      </React.StrictMode>,
    );
  },
);