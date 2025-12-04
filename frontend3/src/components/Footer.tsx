import React from 'react';
import { Link } from 'react-router-dom';

const Footer: React.FC = () => {
  return (
    <footer style={footerStyle}>
      <div style={containerStyle}>
        <div style={gridStyle}>
          <div style={columnStyle}>
            <h3 style={titleStyle}>Loya Design</h3>
            <p style={descriptionStyle}>
              Votre partenaire pour des matériaux de décoration premium et un service d'excellence.
            </p>
          </div>

          <div style={columnStyle}>
            <h4 style={subtitleStyle}>Navigation</h4>
            <Link to="/produits" style={linkStyle}>Produits</Link>
            <Link to="/inspiration" style={linkStyle}>Inspiration</Link>
            <Link to="/rendez-vous" style={linkStyle}>Rendez-vous</Link>
          </div>

          <div style={columnStyle}>
            <h4 style={subtitleStyle}>Compte</h4>
            <Link to="/connexion" style={linkStyle}>Connexion</Link>
            <Link to="/inscription" style={linkStyle}>Inscription</Link>
            <Link to="/compte" style={linkStyle}>Mon Compte</Link>
          </div>

          <div style={columnStyle}>
            <h4 style={subtitleStyle}>Contact</h4>
            <p style={contactStyle}>📧 contact@loyadesign.ca</p>
            <p style={contactStyle}>📞 +1 (514) 555-0123</p>
            <p style={contactStyle}>📍 Montréal, Québec, Canada</p>
          </div>
        </div>

        <div style={bottomStyle}>
          <p style={copyrightStyle}>© 2025 Loya Design. Tous droits réservés.</p>
        </div>
      </div>
    </footer>
  );
};

const footerStyle: React.CSSProperties = {
  backgroundColor: '#1a1a2e',
  color: 'white',
  padding: '3rem 0 1rem',
  marginTop: 'auto',
};

const containerStyle: React.CSSProperties = {
  maxWidth: '1400px',
  margin: '0 auto',
  padding: '0 2rem',
};

const gridStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
  gap: '2rem',
  marginBottom: '2rem',
};

const columnStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '0.8rem',
};

const titleStyle: React.CSSProperties = {
  fontSize: '1.5rem',
  fontWeight: 'bold',
  marginBottom: '0.5rem',
  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
  backgroundClip: 'text',
};

const subtitleStyle: React.CSSProperties = {
  fontSize: '1.1rem',
  fontWeight: '600',
  marginBottom: '0.5rem',
};

const descriptionStyle: React.CSSProperties = {
  color: '#b0b0b0',
  lineHeight: '1.6',
  fontSize: '0.9rem',
};

const linkStyle: React.CSSProperties = {
  color: '#b0b0b0',
  textDecoration: 'none',
  fontSize: '0.9rem',
  transition: 'color 0.2s',
};

const contactStyle: React.CSSProperties = {
  color: '#b0b0b0',
  fontSize: '0.9rem',
  margin: '0.2rem 0',
};

const bottomStyle: React.CSSProperties = {
  borderTop: '1px solid #2a2a3e',
  paddingTop: '1.5rem',
  textAlign: 'center',
};

const copyrightStyle: React.CSSProperties = {
  color: '#888',
  fontSize: '0.9rem',
};

export default Footer;
