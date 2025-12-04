import React from 'react';
import Header from './Header';
import Footer from './Footer';
import ChatbotWidget from './ChatbotWidget';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div style={wrapperStyle}>
      <Header />
      <main style={mainStyle}>{children}</main>
      <Footer />
      <ChatbotWidget />
    </div>
  );
};

const wrapperStyle: React.CSSProperties = {
  minHeight: '100vh',
  display: 'flex',
  flexDirection: 'column',
  backgroundColor: '#f8f9fa',
};

const mainStyle: React.CSSProperties = {
  flex: 1,
};

export default Layout;
