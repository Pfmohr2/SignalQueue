import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useAuthStore } from './store/authStore';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import RequestEntry from './pages/RequestEntry';
import RequestManager from './pages/RequestManager';
import LabGovernance from './pages/LabGovernance';
import OrderDetails from './pages/OrderDetails';
import NewOrder from './pages/NewOrder';
import Layout from './components/Layout';

function App() {
  const { isAuthenticated, isLoading, loadUser } = useAuthStore();

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />

        {isAuthenticated ? (
          <Route element={<Layout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/request-entry" element={<RequestEntry />} />
            <Route path="/request-entry/new" element={<NewOrder />} />
            <Route path="/request-manager" element={<RequestManager />} />
            <Route path="/lab-governance" element={<LabGovernance />} />
            <Route path="/orders/:id" element={<OrderDetails />} />
          </Route>
        ) : (
          <Route path="*" element={<Navigate to="/login" replace />} />
        )}
      </Routes>
    </BrowserRouter>
  );
}

export default App;
