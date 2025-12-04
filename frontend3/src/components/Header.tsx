import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Header: React.FC = () => {
  const { isAuthenticated, user, userType, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/connexion');
    setMenuOpen(false);
  };

  // Navigation adaptée selon le type d'utilisateur
  const renderNavigation = () => {
    if (!isAuthenticated) {
      // Navigation pour les visiteurs non connectés
      return (
        <>
          <Link to="/produits" style={navLinkStyle}>🛋️ Produits</Link>
          <Link to="/inscription" style={navLinkStyle}>✨ Rejoignez-nous</Link>
        </>
      );
    }

    if (userType === 'admin') {
      return (
        <>
          <Link to="/admin" style={navLinkStyle}>📊 Tableau de bord</Link>
          <Link to="/admin/clients" style={navLinkStyle}>👥 Clients</Link>
          <Link to="/admin/conseillers" style={navLinkStyle}>👨‍💼 Conseillers</Link>
        </>
      );
    }

    if (userType === 'conseiller') {
      return (
        <>
          <Link to="/conseiller" style={navLinkStyle}>📅 Mes rendez-vous</Link>
        </>
      );
    }

    if (userType === 'client') {
      return (
        <>
          <Link to="/client/produits" style={navLinkStyle}>🛋️ Produits</Link>
          <Link to="/client/inspiration" style={navLinkStyle}>✨ Inspiration</Link>
          <Link to="/client/rendez-vous" style={navLinkStyle}>📅 Rendez-vous</Link>
        </>
      );
    }

    return null;
  };

  // Menu utilisateur adapté selon le type
  const renderUserMenu = () => {
    if (userType === 'client') {
      return (
        <>
          <Link 
            to="/client/profil" 
            style={dropdownItemStyle}
            onClick={() => setMenuOpen(false)}
          >
            👤 Mon Profil
          </Link>
          <Link 
            to="/client/compte" 
            style={dropdownItemStyle}
            onClick={() => setMenuOpen(false)}
          >
            📦 Mes Commandes
          </Link>
          <Link 
            to="/client/panier" 
            style={dropdownItemStyle}
            onClick={() => setMenuOpen(false)}
          >
            🛒 Panier
          </Link>
          <Link 
            to="/client/favoris" 
            style={dropdownItemStyle}
            onClick={() => setMenuOpen(false)}
          >
            ❤️ Favoris
          </Link>
        </>
      );
    }

    if (userType === 'conseiller') {
      return (
        <>
          <Link 
            to="/conseiller/profil" 
            style={dropdownItemStyle}
            onClick={() => setMenuOpen(false)}
          >
            👤 Mon Profil
          </Link>
          <Link 
            to="/conseiller" 
            style={dropdownItemStyle}
            onClick={() => setMenuOpen(false)}
          >
            📅 Mes rendez-vous
          </Link>
        </>
      );
    }

    if (userType === 'admin') {
      return (
        <>
          <Link 
            to="/admin/profil" 
            style={dropdownItemStyle}
            onClick={() => setMenuOpen(false)}
          >
            👤 Mon Profil
          </Link>
          <Link 
            to="/admin" 
            style={dropdownItemStyle}
            onClick={() => setMenuOpen(false)}
          >
            📊 Dashboard
          </Link>
          <Link 
            to="/admin/clients" 
            style={dropdownItemStyle}
            onClick={() => setMenuOpen(false)}
          >
            👥 Clients
          </Link>
        </>
      );
    }

    return null;
  };

  return (
    <header style={headerStyle}>
      <div style={containerStyle}>
        <Link to={
          !isAuthenticated ? '/' :
          userType === 'admin' ? '/admin' : 
          userType === 'conseiller' ? '/conseiller' : 
          '/client'
        } style={logoStyle}>
          <span style={logoIconStyle}>🏠</span>
          <span style={logoTextStyle}>Loya Design</span>
        </Link>

        <nav style={navStyle}>
          {renderNavigation()}
          
          {isAuthenticated ? (
            <div style={userMenuContainerStyle}>
              <button 
                onClick={() => setMenuOpen(!menuOpen)} 
                style={userButtonStyle}
              >
                <span style={userIconStyle}>
                  {userType === 'admin' ? '🔐' : userType === 'conseiller' ? '👨‍💼' : '👤'}
                </span>
                <span>{(user as any)?.prenom || 'Mon compte'}</span>
                <span style={arrowStyle}>{menuOpen ? '▲' : '▼'}</span>
              </button>
              
              {menuOpen && (
                <div style={dropdownStyle}>
                  {renderUserMenu()}
                  <button 
                    onClick={handleLogout} 
                    style={logoutButtonStyle}
                  >
                    🚪 Déconnexion
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div style={authButtonsStyle}>
              <Link to="/connexion" style={loginButtonStyle}>Connexion</Link>
              <Link to="/inscription" style={signupButtonStyle}>Inscription</Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
};

// Styles
const headerStyle: React.CSSProperties = {
  backgroundColor: '#1a1a2e',
  color: 'white',
  padding: '1rem 0',
  boxShadow: '0 2px 10px rgba(0,0,0,0.3)',
  position: 'sticky',
  top: 0,
  zIndex: 1000,
};

const containerStyle: React.CSSProperties = {
  maxWidth: '1400px',
  margin: '0 auto',
  padding: '0 2rem',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
};

const logoStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.5rem',
  textDecoration: 'none',
  color: 'white',
  fontSize: '1.5rem',
  fontWeight: 'bold',
  transition: 'transform 0.2s',
};

const logoIconStyle: React.CSSProperties = {
  fontSize: '2rem',
};

const logoTextStyle: React.CSSProperties = {
  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
  backgroundClip: 'text',
};

const navStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '2rem',
};

const navLinkStyle: React.CSSProperties = {
  color: 'white',
  textDecoration: 'none',
  fontSize: '1rem',
  fontWeight: '500',
  padding: '0.5rem 1rem',
  borderRadius: '8px',
  transition: 'all 0.3s',
};

const userMenuContainerStyle: React.CSSProperties = {
  position: 'relative',
};

const userButtonStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.5rem',
  backgroundColor: '#16213e',
  color: 'white',
  border: 'none',
  padding: '0.5rem 1rem',
  borderRadius: '8px',
  cursor: 'pointer',
  fontSize: '1rem',
  fontWeight: '500',
  transition: 'all 0.3s',
};

const userIconStyle: React.CSSProperties = {
  fontSize: '1.2rem',
};

const arrowStyle: React.CSSProperties = {
  fontSize: '0.7rem',
  marginLeft: '0.3rem',
};

const dropdownStyle: React.CSSProperties = {
  position: 'absolute',
  top: '100%',
  right: 0,
  marginTop: '0.5rem',
  backgroundColor: 'white',
  borderRadius: '8px',
  boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
  minWidth: '200px',
  overflow: 'hidden',
  animation: 'slideDown 0.2s ease-out',
};

const dropdownItemStyle: React.CSSProperties = {
  display: 'block',
  padding: '1rem 1.5rem',
  color: '#1a1a2e',
  textDecoration: 'none',
  fontSize: '0.95rem',
  borderBottom: '1px solid #f0f0f0',
  transition: 'background 0.2s',
};

const logoutButtonStyle: React.CSSProperties = {
  width: '100%',
  padding: '1rem 1.5rem',
  backgroundColor: 'transparent',
  color: '#dc3545',
  border: 'none',
  fontSize: '0.95rem',
  fontWeight: '500',
  cursor: 'pointer',
  textAlign: 'left',
  transition: 'background 0.2s',
};

const authButtonsStyle: React.CSSProperties = {
  display: 'flex',
  gap: '1rem',
};

const loginButtonStyle: React.CSSProperties = {
  color: 'white',
  textDecoration: 'none',
  padding: '0.5rem 1.5rem',
  borderRadius: '8px',
  border: '2px solid #667eea',
  transition: 'all 0.3s',
  fontWeight: '500',
};

const signupButtonStyle: React.CSSProperties = {
  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  color: 'white',
  textDecoration: 'none',
  padding: '0.5rem 1.5rem',
  borderRadius: '8px',
  border: 'none',
  transition: 'all 0.3s',
  fontWeight: '500',
};

export default Header;
