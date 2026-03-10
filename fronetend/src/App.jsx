import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Layouts
import DashboardLayout from './layouts/DashboardLayout';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Properties from './pages/Properties';
import Units from './pages/Units';
import Tenants from './pages/Tenants';
import UtilityBills from './pages/UtilityBills';
import FinanceReport from './pages/FinanceReport';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected Routes */}
          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>
              <Route path="/" element={<Dashboard />} />

              <Route element={<ProtectedRoute allowedRoles={['Admin']} />}>
                <Route path="/properties" element={<Properties />} />
                <Route path="/units" element={<Units />} />
                <Route path="/tenants" element={<Tenants />} />
              </Route>

              <Route element={<ProtectedRoute allowedRoles={['Admin', 'Accountant']} />}>
                <Route path="/bills" element={<UtilityBills />} />
                <Route path="/finance-report" element={<FinanceReport />} />
              </Route>
            </Route>
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
