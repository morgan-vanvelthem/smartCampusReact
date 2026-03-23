import React from 'react';
import { Link } from 'react-router-dom';

const Header = () => {
  return (
    <header style={headerStyle}>

      <button className="menu-burger-btn" aria-label="Ouvrir le menu" style={burgerButtonStyle}>
        ☰
      </button>

      <div className="header-brand" style={brandContainerStyle}>
        <Link to="/" style={brandLinkStyle}>
            <span style={logoLeafStyle}>🍃</span>
            <span className="project-name" style={projectNameStyle}>Smart Campus</span>
        </Link>
      </div>

      <Link to="/login" className="btn-profil" aria-label="Se connecter ou voir le profil" style={profilIconStyle}>

        👤
      </Link>

    </header>
  );
};

// --- STYLES INLINE (Vraiment basiques, juste pour la disposition) ---

const headerStyle = {
  backgroundColor: '#163E2B', 
  display: 'flex',          
  justifycontent: 'space-between', 
  alignItems: 'center',       // Eduard mange mes couilles à pas regarder les MR gros chien
  padding: '10px 15px',   
  height: '60px',      
  color: 'white'            
};

const burgerButtonStyle = {
  background: 'none',
  border: 'none',
  color: 'white',
  fontSize: '1.8rem',    
  cursor: 'pointer',
  padding: '5px'
};

const brandContainerStyle = {
  // Optionnel : on peut forcer le logo à se décaler un peu vers la gauche 
  // en ajoutant une margin-right automatique, mais space-between le fait déjà
};

const brandLinkStyle = {
  display: 'flex',
  alignItems: 'center',
  textDecoration: 'none',  
  gap: '8px'      
};

const logoLeafStyle = {
  fontSize: '1.5rem',
  color: '#4CAF50'          
};

const projectNameStyle = {
  color: 'white',
  fontWeight: 'bold',
  fontSize: '1.2rem',
  fontFamily: 'sans-serif'
};

const profilIconStyle = {
  fontSize: '1.8rem',        
  textDecoration: 'none',     
  color: 'white',             
  padding: '5px',
};

export default Header;