import React from 'react';
import { Link } from 'react-router-dom';

const Accueil = () => {
  return (
    <div className="accueil-container">
      
      <header className="accueil-header">
        <h1>Bienvenue sur Smart-Campus</h1>
        <p>Le système de suivi environnemental des salles de l'IUT.</p>
      </header>

      <section className="accueil-infos">
        <h2>À propos du projet</h2>
        <p>
          Cette plateforme permet de surveiller en temps réel la qualité 
          de l'air (CO2), la température et l'humidité dans les différentes salles de classe.
        </p>
        
        <p>
          On a fait cette application pour aider les étudiants et le personnel à mieux comprendre les conditions
        </p>
      </section>

      <section className="accueil-actions">
        <Link to="/alertes" className="btn-primary">
          Accéder aux alertes
        </Link>
      </section>

    </div>
  );
};

export default Accueil;