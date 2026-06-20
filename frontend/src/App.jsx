import React, { useState } from 'react';
import { Routes, Route } from 'react-router-dom';

import Navbar from './components/Navbar';
import Alert from './components/Alert';
import Dashboard from './pages/Dashboard';
import AddTask from './pages/AddTask';
import EditTask from './pages/EditTask';

function App() {
  const [alert, setAlert] = useState(null);

  const triggerAlert = (message, type = 'success') => {
    setAlert({ message, type });
  };

  const handleCloseAlert = () => {
    setAlert(null);
  };

  return (
    <>
      <Navbar />

      <div className="container py-4" id="app-content-container">
        {alert && (
          <Alert 
            message={alert.message} 
            type={alert.type} 
            onClose={handleCloseAlert} 
          />
        )}

        <Routes>
          <Route path="/" element={<Dashboard triggerAlert={triggerAlert} />} />
          <Route path="/add" element={<AddTask triggerAlert={triggerAlert} />} />
          <Route path="/edit/:id" element={<EditTask triggerAlert={triggerAlert} />} />
        </Routes>
      </div>
    </>
  );
}

export default App;