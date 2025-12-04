import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const HomePage: React.FC = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div>
      {/* Hero Section */}
      <section style={heroStyle}>
        <div style={heroContentStyle}>
          <h1 style={heroTitleStyle}>
            Transformez votre intérieur
          </h1>
          <p style={heroSubtitleStyle}>
            Découvrez notre collection exclusive de matériaux de décoration premium
          </p>
          {isAuthenticated ? (
            <div style={ctaContainerStyle}>
              <Link to="/produits" style={primaryButtonStyle}>
                Découvrir nos produits
              </Link>
              <Link to="/rendez-vous" style={secondaryButtonStyle}>
                Prendre rendez-vous
              </Link>
            </div>
          ) : (
            <div style={ctaContainerStyle}>
              <Link to="/inscription" style={primaryButtonStyle}>
                Commencer maintenant
              </Link>
              <Link to="/produits" style={secondaryButtonStyle}>
                Voir les produits
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Services Section */}
      <section style={sectionStyle}>
        <div className="container">
          <h2 style={sectionTitleStyle}>Nos Services</h2>
          <div style={servicesGridStyle}>
            <div style={serviceCardStyle}>
              <div style={iconStyle}></div>
              <h3 style={cardTitleStyle}>Matériaux Premium</h3>
              <p style={cardDescStyle}>
                Une sélection rigoureuse de matériaux de haute qualité pour votre décoration
              </p>
            </div>
            <div style={serviceCardStyle}>
              <div style={iconStyle}>👥</div>
              <h3 style={cardTitleStyle}>Conseil Expert</h3>
              <p style={cardDescStyle}>
                Nos conseillers vous accompagnent dans vos projets de décoration
              </p>
            </div>
            <div style={serviceCardStyle}>
              <div style={iconStyle}>🚚</div>
              <h3 style={cardTitleStyle}>Livraison Rapide</h3>
              <p style={cardDescStyle}>
                Livraison soignée et rapide de vos commandes partout en France
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      {!isAuthenticated && (
        <section style={ctaSectionStyle}>
          <div style={ctaBoxStyle}>
            <h2 style={ctaTitleStyle}>Prêt à commencer ?</h2>
            <p style={ctaTextStyle}>
              Créez votre compte et accédez à nos services exclusifs
            </p>
            <Link to="/inscription" style={ctaButtonStyle}>
              S'inscrire gratuitement
            </Link>
          </div>
        </section>
      )}
    </div>
  );
};

// Styles
const heroStyle: React.CSSProperties = {
  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  color: 'white',
  padding: '6rem 2rem',
  textAlign: 'center',
};

const heroContentStyle: React.CSSProperties = {
  maxWidth: '800px',
  margin: '0 auto',
};

const heroTitleStyle: React.CSSProperties = {
  fontSize: '3rem',
  fontWeight: 'bold',
  marginBottom: '1.5rem',
  lineHeight: '1.2',
};

const heroSubtitleStyle: React.CSSProperties = {
  fontSize: '1.3rem',
  marginBottom: '2.5rem',
  opacity: 0.95,
  lineHeight: '1.6',
};

const ctaContainerStyle: React.CSSProperties = {
  display: 'flex',
  gap: '1rem',
  justifyContent: 'center',
  flexWrap: 'wrap',
};

const primaryButtonStyle: React.CSSProperties = {
  display: 'inline-block',
  padding: '1rem 2.5rem',
  backgroundColor: 'white',
  color: '#667eea',
  textDecoration: 'none',
  borderRadius: '12px',
  fontSize: '1.1rem',
  fontWeight: '600',
  boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
  transition: 'all 0.3s',
};

const secondaryButtonStyle: React.CSSProperties = {
  display: 'inline-block',
  padding: '1rem 2.5rem',
  backgroundColor: 'transparent',
  color: 'white',
  textDecoration: 'none',
  borderRadius: '12px',
  fontSize: '1.1rem',
  fontWeight: '600',
  border: '2px solid white',
  transition: 'all 0.3s',
};

const sectionStyle: React.CSSProperties = {
  padding: '5rem 2rem',
};

const sectionTitleStyle: React.CSSProperties = {
  fontSize: '2.5rem',
  fontWeight: 'bold',
  textAlign: 'center',
  marginBottom: '3rem',
  color: '#1a1a2e',
};

const servicesGridStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
  gap: '2rem',
  maxWidth: '1200px',
  margin: '0 auto',
};

const serviceCardStyle: React.CSSProperties = {
  backgroundColor: 'white',
  padding: '2.5rem',
  borderRadius: '16px',
  textAlign: 'center',
  boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
  transition: 'all 0.3s',
};

const iconStyle: React.CSSProperties = {
  fontSize: '3.5rem',
  marginBottom: '1.5rem',
};

const cardTitleStyle: React.CSSProperties = {
  fontSize: '1.5rem',
  fontWeight: '600',
  marginBottom: '1rem',
  color: '#1a1a2e',
};

const cardDescStyle: React.CSSProperties = {
  color: '#666',
  lineHeight: '1.6',
};

const ctaSectionStyle: React.CSSProperties = {
  padding: '5rem 2rem',
  backgroundColor: '#f8f9fa',
};

const ctaBoxStyle: React.CSSProperties = {
  maxWidth: '700px',
  margin: '0 auto',
  textAlign: 'center',
  backgroundColor: 'white',
  padding: '4rem 3rem',
  borderRadius: '20px',
  boxShadow: '0 10px 40px rgba(0,0,0,0.1)',
};

const ctaTitleStyle: React.CSSProperties = {
  fontSize: '2.2rem',
  fontWeight: 'bold',
  marginBottom: '1rem',
  color: '#1a1a2e',
};

const ctaTextStyle: React.CSSProperties = {
  fontSize: '1.1rem',
  color: '#666',
  marginBottom: '2rem',
  lineHeight: '1.6',
};

const ctaButtonStyle: React.CSSProperties = {
  display: 'inline-block',
  padding: '1rem 3rem',
  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  color: 'white',
  textDecoration: 'none',
  borderRadius: '12px',
  fontSize: '1.1rem',
  fontWeight: '600',
  boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)',
  transition: 'all 0.3s',
};

export default HomePage;
