import React from 'react';
import ReactDOM from 'react-dom/client';

import { App } from './App';
import { initMessages } from '../i18n';
import './options.css';

const root = document.getElementById('root');
if (!root) {
  throw new Error('Options root element was not found.');
}

// Preload the active locale before mounting so the first paint is localized.
void initMessages().then(
  () => {
    ReactDOM.createRoot(root).render(
      <React.StrictMode>
        <App />
      </React.StrictMode>,
    );
  },
  () => {
    // Storage failures still render; getMessages falls back to English.
    ReactDOM.createRoot(root).render(
      <React.StrictMode>
        <App />
      </React.StrictMode>,
    );
  },
);
