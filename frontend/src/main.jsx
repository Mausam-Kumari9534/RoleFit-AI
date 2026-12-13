import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import axios from 'axios'
import './index.css'
import App from './App.jsx'

// Configure global Axios defaults
const rawApiUrl = import.meta.env.VITE_API_URL || '';
axios.defaults.baseURL = typeof rawApiUrl === 'string' ? rawApiUrl.trim().replace(/\/+$/, '') : '';
axios.defaults.withCredentials = true;
axios.defaults.timeout = 10000; // 10 second timeout prevents indefinite hanging requests

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
