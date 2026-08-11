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
              <Route path="customers" element={<ProtectedRoute allowedRoles={['ADMIN', 'SALES', 'ACCOUNTS']}><Customers /></ProtectedRoute>} />
              <Route path="customers/:id" element={<ProtectedRoute allowedRoles={['ADMIN', 'SALES', 'ACCOUNTS']}><CustomerDetail /></ProtectedRoute>} />
              <Route path="inventory" element={<ProtectedRoute allowedRoles={['ADMIN', 'SALES', 'WAREHOUSE']}><Inventory /></ProtectedRoute>} />
              <Route path="products" element={<ProtectedRoute allowedRoles={['ADMIN', 'SALES', 'WAREHOUSE']}><Navigate to="/inventory" replace /></ProtectedRoute>} />
              <Route path="sales" element={<ProtectedRoute allowedRoles={['ADMIN', 'SALES', 'ACCOUNTS']}><Navigate to="/challans" replace /></ProtectedRoute>} />
              <Route path="challans" element={<ProtectedRoute allowedRoles={['ADMIN', 'SALES', 'ACCOUNTS']}><Challans /></ProtectedRoute>} />
              <Route path="challans/new" element={<ProtectedRoute allowedRoles={['ADMIN', 'SALES']}><ChallanBuilder /></ProtectedRoute>} />
              <Route path="challans/:id" element={<ProtectedRoute allowedRoles={['ADMIN', 'SALES', 'ACCOUNTS']}><ChallanDetail /></ProtectedRoute>} />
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
