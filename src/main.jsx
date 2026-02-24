import React from 'react'
import ReactDOM from 'react-dom/client'
import { Toaster } from 'react-hot-toast'
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
    <Toaster
      position="bottom-right"
      toastOptions={{
        style: {
          background: '#1A0F0A',
          color: '#FAF7F2',
          fontFamily: 'IBM Plex Sans, sans-serif',
          fontSize: '0.875rem',
        },
        success: { iconTheme: { primary: '#2D6A4F', secondary: '#FAF7F2' } },
        error: { iconTheme: { primary: '#C0392B', secondary: '#FAF7F2' } },
      }}
    />
  </React.StrictMode>
)
