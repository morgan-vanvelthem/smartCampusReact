import React from 'react';
import { Link } from 'react-router-dom';
import logoImg from '../../assets/react.svg'; 

const Header = () => {
  return (
    <header className="main-header">
      
      <div className="header-brand">
        <Link to="/">
            <img src={logoImg} alt="Logo Projet" className="header-logo" width="40" />
            <span className="project-name">[Nom du Projet S4]</span>
        </Link>
      </div>

      <div className="header-actions">
        <button className="menu-burger-btn" aria-label="Ouvrir le menu">
          ☰
        </button>

        <Link to="/login" className="btn-connexion">
          Connexion
        </Link>
      </div>

    </header>
  );
};

export default Header;