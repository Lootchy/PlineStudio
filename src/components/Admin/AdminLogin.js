import React, { useState } from 'react';
import { supabase } from '../supabaseClient';
import '../Admin/AdminLogin.css';

const AdminLogin = ({ onLogin }) => {
  const [email, setEmail] = useState(''); // Ajout de l'email
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Connexion via Supabase Auth
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email,
        password: password,
      });

      if (error) throw error;

      // Si succès
      onLogin();
      
    } catch (error) {
      setError('Email ou mot de passe incorrect');
      console.error('Erreur login:', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login">
      <div className="login-card">
        <h1>🔒 Administration</h1>
        <p>Accès réservé</p>
        
        <div className="login-form">
          {/* Ajout du champ Email car Supabase en a besoin */}
          <input
            type="email"
            placeholder="Email administrateur"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            type="password"
            placeholder="Mot de passe"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSubmit(e)}
            disabled={loading}
          />
          {error && <p className="error-message">{error}</p>}
          <button 
            onClick={handleSubmit} 
            className="btn-primary"
            disabled={loading}
          >
            {loading ? 'Connexion...' : 'Se connecter'}
          </button>
        </div>

        <p className="security-info">
          🔐 Connexion sécurisée par Supabase
        </p>
      </div>
    </div>
  );
};

export default AdminLogin;