import { Navigate, Route, Routes } from 'react-router-dom';
import ActivityPage from './pages/ActivityPage';
import CreateOfferPage from './pages/CreateOfferPage';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import RegisterPage from './pages/RegisterPage';

export default function App() {
  return (
    <div className="app-shell">
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/share" element={<ProtectedRoute><CreateOfferPage /></ProtectedRoute>} />
          <Route path="/activity" element={<ProtectedRoute><ActivityPage /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className="site-footer">
        <span>Good food deserves another chance.</span>
        <span>Built for SDG 2: Zero Hunger.</span>
      </footer>
    </div>
  );
}
