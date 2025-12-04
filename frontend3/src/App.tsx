import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';

// ========================================
// PAGES PARTAGÉES (Shared)
// ========================================
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import HomePage from './pages/HomePage';
import ProfilePage from './pages/ProfilePage';

// ========================================
// PAGES CLIENT
// ========================================
import ClientDashboard from './pages/client/ClientDashboard';
import FormulaireConsultationPage from './pages/client/FormulaireConsultationPage';
import ProductsPage from './pages/ProductsPage';
import ProductDetailPage from './pages/ProductDetailPage';
import CartPage from './pages/CartPage';
import FavoritesPage from './pages/FavoritesPage';
import AccountPage from './pages/AccountPage';
import RendezVousPage from './pages/RendezVousPage';
import InspirationPage from './pages/InspirationPage';

// ========================================
// PAGES CONSEILLER
// ========================================
import ConseillerDashboard from './pages/conseiller/ConseillerDashboard';

// ========================================
// PAGES ADMIN
// ========================================
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminClients from './pages/admin/AdminClients';
import AdminConseillers from './pages/admin/AdminConseillers';
import AdminRendezVous from './pages/admin/AdminRendezVous';
import AdminProduits from './pages/admin/AdminProduits';
import AdminAdministrateurs from './pages/admin/AdminAdministrateurs';
import AdminStatistiques from './pages/admin/AdminStatistiques';
import AdminInspiration from './pages/admin/AdminInspiration';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            {/* ========================================
                ROUTES PARTAGÉES (Connexion/Inscription)
                ======================================== */}
            <Route path="/" element={<HomePage />} />
            <Route path="/connexion" element={<LoginPage />} />
            <Route path="/inscription" element={<RegisterPage />} />
            
            {/* ========================================
                ROUTES PUBLIQUES (Catalogue)
                ======================================== */}
            <Route path="/produits" element={<ProductsPage />} />
            <Route path="/produits/:id" element={<ProductDetailPage />} />
            <Route path="/inspiration" element={<InspirationPage />} />
            
            {/* ========================================
                ROUTES CLIENT
                ======================================== */}
            <Route path="/client" element={
              <ProtectedRoute allowedRole="client">
                <ClientDashboard />
              </ProtectedRoute>
            } />
            <Route path="/client/profil" element={
              <ProtectedRoute allowedRole="client">
                <ProfilePage />
              </ProtectedRoute>
            } />
            <Route path="/client/produits" element={
              <ProtectedRoute allowedRole="client">
                <ProductsPage />
              </ProtectedRoute>
            } />
            <Route path="/client/produits/:id" element={
              <ProtectedRoute allowedRole="client">
                <ProductDetailPage />
              </ProtectedRoute>
            } />
            <Route path="/client/panier" element={
              <ProtectedRoute allowedRole="client">
                <CartPage />
              </ProtectedRoute>
            } />
            <Route path="/client/favoris" element={
              <ProtectedRoute allowedRole="client">
                <FavoritesPage />
              </ProtectedRoute>
            } />
            <Route path="/client/rendez-vous" element={
              <ProtectedRoute allowedRole="client">
                <RendezVousPage />
              </ProtectedRoute>
            } />
            <Route path="/client/compte" element={
              <ProtectedRoute allowedRole="client">
                <AccountPage />
              </ProtectedRoute>
            } />
            <Route path="/client/inspiration" element={
              <ProtectedRoute allowedRole="client">
                <InspirationPage />
              </ProtectedRoute>
            } />
            <Route path="/client/formulaire/:idRdv" element={
              <ProtectedRoute allowedRole="client">
                <FormulaireConsultationPage />
              </ProtectedRoute>
            } />
            
            {/* ========================================
                ROUTES CONSEILLER
                ======================================== */}
            <Route path="/conseiller" element={
              <ProtectedRoute allowedRole="conseiller">
                <ConseillerDashboard />
              </ProtectedRoute>
            } />
            <Route path="/conseiller/profil" element={
              <ProtectedRoute allowedRole="conseiller">
                <ProfilePage />
              </ProtectedRoute>
            } />
            
            {/* ========================================
                ROUTES ADMIN
                ======================================== */}
            <Route path="/admin" element={
              <ProtectedRoute allowedRole="admin">
                <AdminDashboard />
              </ProtectedRoute>
            } />
            <Route path="/admin/clients" element={
              <ProtectedRoute allowedRole="admin">
                <AdminClients />
              </ProtectedRoute>
            } />
            <Route path="/admin/conseillers" element={
              <ProtectedRoute allowedRole="admin">
                <AdminConseillers />
              </ProtectedRoute>
            } />
            <Route path="/admin/rendez-vous" element={
              <ProtectedRoute allowedRole="admin">
                <AdminRendezVous />
              </ProtectedRoute>
            } />
            <Route path="/admin/produits" element={
              <ProtectedRoute allowedRole="admin">
                <AdminProduits />
              </ProtectedRoute>
            } />
            <Route path="/admin/administrateurs" element={
              <ProtectedRoute allowedRole="admin">
                <AdminAdministrateurs />
              </ProtectedRoute>
            } />
            <Route path="/admin/statistiques" element={
              <ProtectedRoute allowedRole="admin">
                <AdminStatistiques />
              </ProtectedRoute>
            } />
            <Route path="/admin/inspiration" element={
              <ProtectedRoute allowedRole="admin">
                <AdminInspiration />
              </ProtectedRoute>
            } />
            <Route path="/admin/profil" element={
              <ProtectedRoute allowedRole="admin">
                <ProfilePage />
              </ProtectedRoute>
            } />
            
            {/* Redirection par défaut vers page d'accueil */}
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
