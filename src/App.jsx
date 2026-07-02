import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { EcoProvider } from './context/EcoContext';
import EmployeePage from './pages/EmployeePage';
import Home from './pages/Home';
import MapPage from './pages/MapPage';
import UserDashboard from './pages/UserDashboard';
import './App.css';

export default function App() {
  return (
    <EcoProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/utilisateur" element={<UserDashboard />} />
          <Route path="/utilisateur/carte" element={<MapPage />} />
          <Route path="/employe" element={<EmployeePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </EcoProvider>
  );
}
