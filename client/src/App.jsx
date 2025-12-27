import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import UserManagement from './pages/Users';
import FeeManagement from './pages/Fees';
import AcademicManagement from './pages/Academic';
import EventManagement from './pages/Events';
import Certificates from './pages/Certificates';
import Transport from './pages/Transport';
import Emergency from './pages/Emergency';
import Analytics from './pages/Analytics';
import Layout from './components/Layout';

function App() {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="bg-white p-8 rounded-lg shadow-md max-w-md w-full">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Configuration Error</h1>
          <p className="text-gray-700 mb-4">
            Supabase credentials are missing from your environment.
          </p>
          <div className="bg-gray-100 p-4 rounded text-sm font-mono overflow-x-auto mb-6">
            <p>Please update your <strong>client/.env</strong> file:</p>
            <pre className="mt-2 text-gray-600">
VITE_SUPABASE_URL=your_project_url
VITE_SUPABASE_ANON_KEY=your_anon_key
            </pre>
          </div>
          <p className="text-sm text-gray-500">
            Restart the server after saving changes.
          </p>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/users" element={<UserManagement />} />
          <Route path="/fees" element={<FeeManagement />} />
          <Route path="/academic" element={<AcademicManagement />} />
          <Route path="/events" element={<EventManagement />} />
          <Route path="/certificates" element={<Certificates />} />
          <Route path="/transport" element={<Transport />} />
          <Route path="/emergency" element={<Emergency />} />
          <Route path="/analytics" element={<Analytics />} />
        </Route>

        <Route path="/" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
