import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const errorTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  // Nettoyer le timeout quand le composant se démonte
  useEffect(() => {
    return () => {
      if (errorTimeoutRef.current) {
        clearTimeout(errorTimeoutRef.current);
      }
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Réinitialiser l'erreur et le timeout précédent
    setError('');
    if (errorTimeoutRef.current) {
      clearTimeout(errorTimeoutRef.current);
      errorTimeoutRef.current = null;
    }
    
    setLoading(true);

    try {
      await login(email, password);
      // La redirection est gérée automatiquement dans AuthContext
    } catch (err: any) {
      const errorMessage = err.message || 'Erreur de connexion';
      setError(errorMessage);
      setLoading(false);
      
      // Faire défiler vers le haut pour voir l'erreur
      window.scrollTo({ top: 0, behavior: 'smooth' });
      
      // L'erreur restera affichée jusqu'à la prochaine soumission
      return;
    }
  };

  return (
    <div style={containerStyle}>
      <div style={formBoxStyle}>
        <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem', color: '#1a1a2e' }}>Connexion</h2>
        <p style={{ color: '#666', marginBottom: '2rem' }}>Content de vous revoir !</p>
        <form onSubmit={handleSubmit}>
          {error && (
            <div style={errorStyle}>
              <span style={{ fontSize: '1.2rem' }}>⚠️</span>
              <span>{error}</span>
            </div>
          )}
          
          <div style={inputGroupStyle}>
            <label style={{ fontWeight: '500', color: '#333' }}>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={inputStyle}
              placeholder="votre@email.com"
            />
          </div>

          <div style={inputGroupStyle}>
            <label>Mot de passe</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={inputStyle}
              placeholder="••••••••"
            />
          </div>

          <button type="submit" disabled={loading} style={buttonStyle}>
            {loading ? 'Connexion...' : 'Se connecter'}
          </button>
        </form>

        <p style={{ marginTop: '20px' }}>
          Pas encore de compte ? <a href="/inscription">S'inscrire</a>
        </p>
      </div>
    </div>
  );
};

const containerStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  minHeight: 'calc(100vh - 400px)',
  padding: '3rem 1rem',
  background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
};

const formBoxStyle: React.CSSProperties = {
  backgroundColor: 'white',
  padding: '3rem',
  borderRadius: '20px',
  boxShadow: '0 10px 40px rgba(0,0,0,0.15)',
  width: '100%',
  maxWidth: '450px',
};

const inputGroupStyle: React.CSSProperties = {
  marginBottom: '1.5rem',
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '14px 16px',
  fontSize: '1rem',
  border: '2px solid #e0e0e0',
  borderRadius: '10px',
  marginTop: '8px',
  transition: 'all 0.3s',
};

const buttonStyle: React.CSSProperties = {
  width: '100%',
  padding: '14px',
  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  color: 'white',
  border: 'none',
  borderRadius: '10px',
  fontSize: '1.1rem',
  fontWeight: '600',
  boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)',
  transition: 'all 0.3s',
};

const errorStyle: React.CSSProperties = {
  backgroundColor: '#fee2e2',
  color: '#dc2626',
  padding: '14px 16px',
  borderRadius: '10px',
  marginBottom: '1.5rem',
  border: '2px solid #fca5a5',
  fontSize: '0.95rem',
  fontWeight: '600',
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
  animation: 'shake 0.5s',
  boxShadow: '0 4px 12px rgba(220, 38, 38, 0.2)',
};

export default LoginPage;
