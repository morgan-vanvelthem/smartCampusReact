import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// importation des pages
import Accueil from './pages/Accueil';
import AlertesPublic from './pages/AlertesPublic';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import CmAlertes from './pages/CmAlertes';
import Seuils from './pages/Seuils';

import Header from './components/layout/Header';

function App() {
  return (
    <Router>
      {/* header plus tard */}
      <Header />
      
      <Routes>
        <Route path="/" element={<Accueil />} />
        <Route path="/alertes" element={<AlertesPublic />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/cm-alertes" element={<CmAlertes />} />
        <Route path="/seuils" element={<Seuils />} />
      </Routes>
    </Router>
  );
}

export default App;