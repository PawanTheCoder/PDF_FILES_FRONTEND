import React, { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import ContainerList from './components/ContainerList';
import ContainerForm from './components/ContainerForm';
import FileUpload from './components/FileUpload';
import FileList from './components/FileList';
import Login from './components/Login';
import Register from './components/Register';
import ProtectedRoute from './components/ProtectedRoute';
import './App.css';

function Dashboard() {
  const [selectedContainer, setSelectedContainer] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const { user, logout } = useAuth();

  const handleContainerCreated = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  const handleFileUploaded = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  return (
    <div className="App">
      <header className="app-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', maxWidth: '1400px', margin: '0 auto' }}>
          <h1>PDF Hosting Platform</h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span style={{ color: '#fff', fontSize: '0.875rem' }}>Welcome, {user?.username}</span>
            <button
              onClick={logout}
              style={{
                padding: '0.5rem 1rem',
                background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                color: '#fff',
                border: 'none',
                borderRadius: '0.5rem',
                cursor: 'pointer',
                fontWeight: '600',
                fontSize: '0.875rem',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                transition: 'all 0.25s ease'
              }}
              onMouseEnter={(e) => {
                e.target.style.transform = 'translateY(-2px)';
                e.target.style.boxShadow = '0 4px 15px rgba(239, 68, 68, 0.4)';
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = 'none';
              }}
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="app-container">
        <div className="sidebar">
          <ContainerForm onContainerCreated={handleContainerCreated} />
          <div className='ContainerList'>
          <ContainerList
            onContainerSelect={setSelectedContainer}
            onRefresh={refreshTrigger}
          />
          </div>
        </div>

        <div className="main-content">
          {selectedContainer && (
            <>
              <div className="container-header">
                <h2>{selectedContainer.name}</h2>
                <p>{selectedContainer.description}</p>
              </div>

              <FileUpload
                containerId={selectedContainer.id}
                onFileUploaded={handleFileUploaded}
              />

              <FileList containerId={selectedContainer.id} />
            </>
          )}
        </div>
      </div>
        <footer className="site-footer">Created by Pawan Fuke</footer>
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;