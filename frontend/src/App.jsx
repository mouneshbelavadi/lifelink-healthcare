import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Donors from './pages/Donors';
import Patients from './pages/Patients';
import PriorityQueue from './pages/PriorityQueue';
import MatchEngine from './pages/MatchEngine';
import QueryPanel from './pages/QueryPanel';
import Analytics from './pages/Analytics';
import AuditLogs from './pages/AuditLogs';
import EmergencyLocator from './pages/EmergencyLocator';
import useWebSocket from './hooks/useWebSocket';
import GlobalState from './components/UI/GlobalState';

function App() {
  useWebSocket();

  return (
    <BrowserRouter>
      <Toaster 
        position="top-right" 
        toastOptions={{ 
            style: { 
                background: '#111827', 
                color: '#fff', 
                border: '1px solid #1f2937' 
            } 
        }} 
      />
      <GlobalState />
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/donors" element={<Donors />} />
          <Route path="/patients" element={<Patients />} />
          <Route path="/patients/queue/:organ" element={<PriorityQueue />} />
          <Route path="/match" element={<MatchEngine />} />
          <Route path="/query-panel" element={<QueryPanel />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/logs" element={<AuditLogs />} />
          <Route path="/emergency-locator" element={<EmergencyLocator />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
