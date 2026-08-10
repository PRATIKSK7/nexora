import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute from './components/ProtectedRoute';
import AdminLayout from './layouts/AdminLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Customers from './pages/Customers';
import Inventory from './pages/Inventory';
import CustomerDetail from './pages/CustomerDetail';
import Challans from './pages/Challans';
import ChallanDetail from './pages/ChallanDetail';
import ChallanBuilder from './pages/ChallanBuilder';
import Users from './pages/Users';

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            
            <Route path="/" element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }>
              <Route index element={<Dashboard />} />
              <Route path="customers" element={<Customers />} />
              <Route path="customers/:id" element={<CustomerDetail />} />
              <Route path="inventory" element={<Inventory />} />
              <Route path="products" element={<Navigate to="/inventory" replace />} />
              <Route path="sales" element={<Navigate to="/challans" replace />} />
              <Route path="challans" element={<Challans />} />
              <Route path="challans/new" element={<ChallanBuilder />} />
              <Route path="challans/:id" element={<ChallanDetail />} />
              <Route path="users" element={<ProtectedRoute allowedRoles={['ADMIN']}><Users /></ProtectedRoute>} />
            </Route>
            
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
};

export default App;
