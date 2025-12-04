import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import rdvService from '../../services/rdvService';
import pdfService, { FormulaireConsultation } from '../../services/pdfService';

const FormulaireConsultationPage: React.FC = () => {
  const { idRdv } = useParams<{ idRdv: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  // États pour le formulaire
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [rdv, setRdv] = useState<any>(null);

  // Champs du formulaire
  const [stylesPreferes, setStylesPreferes] = useState<string[]>([]);
  const [couleursPreferes, setCouleursPreferes] = useState<string[]>([]);
  const [budgetMin, setBudgetMin] = useState<number>(0);
  const [budgetMax, setBudgetMax] = useState<number>(0);
  const [piecesConcernees, setPiecesConcernees] = useState<string[]>([]);
  const [descriptionProjet, setDescriptionProjet] = useState('');
  const [inspirations, setInspirations] = useState('');
  const [contraintes, setContraintes] = useState('');
  const [priorites, setPriorites] = useState('');

  // Options disponibles
  const stylesDisponibles = [
    'Moderne', 'Minimaliste', 'Scandinave', 'Industriel', 'Classique',
    'Contemporain', 'Bohème', 'Rustique', 'Art Déco', 'Mid-Century'
  ];

  const couleursDisponibles = [
    'Blanc', 'Noir', 'Gris', 'Beige', 'Bleu', 'Vert', 'Jaune',
    'Rouge', 'Rose', 'Violet', 'Marron', 'Or', 'Argent'
  ];

  const piecesDisponibles = [
    'Salon', 'Cuisine', 'Salle à manger', 'Chambre principale',
    'Chambres d\'enfants', 'Salle de bain', 'Bureau', 'Entrée',
    'Couloir', 'Balcon/Terrasse', 'Cave/Sous-sol', 'Grenier'
  ];

  useEffect(() => {
    if (idRdv) {
      chargerRdv();
    }
  }, [idRdv]);

  const chargerRdv = async () => {
    try {
      if (!user || !('id_client' in user)) return;
      
      // Récupérer les infos du RDV
      const rdvs = await rdvService.getRendezVousClient(user.id_client);
      const rdvTrouve = rdvs.find((r: any) => r.id_rdv === parseInt(idRdv!));
      
      // Enrichir avec les infos du conseiller si disponible
      if (rdvTrouve && rdvTrouve.id_conseiller) {
        try {
          const { authService } = await import('../../services/authService');
          const conseiller = await authService.getConseiller(rdvTrouve.id_conseiller);
          rdvTrouve.conseiller_info = {
            nom: conseiller.nom,
            prenom: conseiller.prenom,
            specialite: conseiller.specialite
          };
        } catch (err) {
          console.error('Erreur chargement conseiller:', err);
        }
      }
      
      setRdv(rdvTrouve);
    } catch (err) {
      console.error('Erreur chargement RDV:', err);
    }
  };

  const toggleSelection = (
    item: string,
    selected: string[],
    setSelected: React.Dispatch<React.SetStateAction<string[]>>
  ) => {
    if (selected.includes(item)) {
      setSelected(selected.filter(i => i !== item));
    } else {
      setSelected([...selected, item]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Validation
      if (stylesPreferes.length === 0) {
        throw new Error('Veuillez sélectionner au moins un style');
      }
      if (couleursPreferes.length === 0) {
        throw new Error('Veuillez sélectionner au moins une couleur');
      }
      if (piecesConcernees.length === 0) {
        throw new Error('Veuillez sélectionner au moins une pièce');
      }
      if (!descriptionProjet.trim()) {
        throw new Error('Veuillez décrire votre projet');
      }
      if (budgetMin <= 0 || budgetMax <= 0) {
        throw new Error('Veuillez indiquer votre budget');
      }
      if (budgetMin > budgetMax) {
        throw new Error('Le budget minimum ne peut pas être supérieur au budget maximum');
      }

      const formulaire: FormulaireConsultation = {
        styles_preferes: stylesPreferes,
        couleurs_preferees: couleursPreferes,
        budget_min: budgetMin,
        budget_max: budgetMax,
        pieces_concernees: piecesConcernees,
        description_projet: descriptionProjet,
        inspirations,
        contraintes,
        priorites,
        // Ajouter les infos du conseiller si disponibles
        conseiller_info: rdv?.conseiller_info
      };

      // Générer le PDF
      const response = await pdfService.genererPDF(parseInt(idRdv!), formulaire);
      
      setSuccess(true);
      setTimeout(() => {
        navigate('/client', { state: { message: 'Formulaire envoyé avec succès !' } });
      }, 2000);

    } catch (err: any) {
      setError(err.message || 'Erreur lors de la soumission du formulaire');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={containerStyle}>
      <div style={formContainerStyle}>
        <h1 style={titleStyle}>📋 Formulaire de Consultation Design</h1>
        
        {rdv && (
          <div style={rdvInfoStyle}>
            <p><strong>Rendez-vous:</strong> {new Date(rdv.date_rdv).toLocaleDateString()}</p>
            <p><strong>Heure:</strong> {rdv.heure_rdv}</p>
          </div>
        )}

        {error && (
          <div style={errorStyle}>
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div style={successStyle}>
            <span>✓</span>
            <span>Formulaire envoyé avec succès ! Redirection...</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={formStyle}>
          {/* Styles préférés */}
          <div style={sectionStyle}>
            <h3 style={subtitleStyle}>🎨 Styles Préférés *</h3>
            <p style={helpTextStyle}>Sélectionnez un ou plusieurs styles qui vous plaisent</p>
            <div style={chipContainerStyle}>
              {stylesDisponibles.map(style => (
                <button
                  key={style}
                  type="button"
                  onClick={() => toggleSelection(style, stylesPreferes, setStylesPreferes)}
                  style={{
                    ...chipStyle,
                    ...(stylesPreferes.includes(style) ? chipSelectedStyle : {})
                  }}
                >
                  {style}
                </button>
              ))}
            </div>
          </div>

          {/* Couleurs préférées */}
          <div style={sectionStyle}>
            <h3 style={subtitleStyle}>🌈 Couleurs Préférées *</h3>
            <p style={helpTextStyle}>Choisissez les couleurs que vous aimeriez voir dans votre espace</p>
            <div style={chipContainerStyle}>
              {couleursDisponibles.map(couleur => (
                <button
                  key={couleur}
                  type="button"
                  onClick={() => toggleSelection(couleur, couleursPreferes, setCouleursPreferes)}
                  style={{
                    ...chipStyle,
                    ...(couleursPreferes.includes(couleur) ? chipSelectedStyle : {})
                  }}
                >
                  {couleur}
                </button>
              ))}
            </div>
          </div>

          {/* Budget */}
          <div style={sectionStyle}>
            <h3 style={subtitleStyle}>💰 Budget *</h3>
            <p style={helpTextStyle}>Indiquez votre fourchette budgétaire en dollars canadiens</p>
            <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
              <div style={{ flex: 1 }}>
                <label style={labelStyle}>Minimum ($)</label>
                <input
                  type="number"
                  value={budgetMin || ''}
                  onChange={(e) => setBudgetMin(parseFloat(e.target.value) || 0)}
                  min="0"
                  step="100"
                  style={inputStyle}
                  placeholder="Ex: 5000"
                  required
                />
              </div>
              <span style={{ marginTop: '28px' }}>—</span>
              <div style={{ flex: 1 }}>
                <label style={labelStyle}>Maximum ($)</label>
                <input
                  type="number"
                  value={budgetMax || ''}
                  onChange={(e) => setBudgetMax(parseFloat(e.target.value) || 0)}
                  min="0"
                  step="100"
                  style={inputStyle}
                  placeholder="Ex: 15000"
                  required
                />
              </div>
            </div>
          </div>

          {/* Pièces concernées */}
          <div style={sectionStyle}>
            <h3 style={subtitleStyle}>🏠 Pièces Concernées *</h3>
            <p style={helpTextStyle}>Sélectionnez les pièces que vous souhaitez aménager ou rénover</p>
            <div style={chipContainerStyle}>
              {piecesDisponibles.map(piece => (
                <button
                  key={piece}
                  type="button"
                  onClick={() => toggleSelection(piece, piecesConcernees, setPiecesConcernees)}
                  style={{
                    ...chipStyle,
                    ...(piecesConcernees.includes(piece) ? chipSelectedStyle : {})
                  }}
                >
                  {piece}
                </button>
              ))}
            </div>
          </div>

          {/* Description du projet */}
          <div style={sectionStyle}>
            <h3 style={subtitleStyle}>📝 Description du Projet *</h3>
            <p style={helpTextStyle}>Décrivez en détail ce que vous souhaitez réaliser</p>
            <textarea
              value={descriptionProjet}
              onChange={(e) => setDescriptionProjet(e.target.value)}
              style={textareaStyle}
              rows={6}
              placeholder="Exemple: Je souhaite réaménager mon salon pour créer un espace plus lumineux et moderne. J'aimerais optimiser l'espace de rangement et créer un coin bureau..."
              required
            />
          </div>

          {/* Inspirations */}
          <div style={sectionStyle}>
            <h3 style={subtitleStyle}>💡 Inspirations</h3>
            <p style={helpTextStyle}>Partagez des liens, références ou descriptions de ce qui vous inspire</p>
            <textarea
              value={inspirations}
              onChange={(e) => setInspirations(e.target.value)}
              style={textareaStyle}
              rows={4}
              placeholder="Exemple: J'aime le style scandinave des designs Pinterest, les intérieurs de maisons japonaises pour leur simplicité..."
            />
          </div>

          {/* Contraintes */}
          <div style={sectionStyle}>
            <h3 style={subtitleStyle}>⚠️ Contraintes Particulières</h3>
            <p style={helpTextStyle}>Indiquez les contraintes techniques, budgétaires ou temporelles</p>
            <textarea
              value={contraintes}
              onChange={(e) => setContraintes(e.target.value)}
              style={textareaStyle}
              rows={4}
              placeholder="Exemple: Plafond bas (2,40m), présence d'animaux domestiques, délai de 3 mois maximum..."
            />
          </div>

          {/* Priorités */}
          <div style={sectionStyle}>
            <h3 style={subtitleStyle}>⭐ Vos Priorités</h3>
            <p style={helpTextStyle}>Classez par ordre d'importance ce qui compte le plus pour vous</p>
            <textarea
              value={priorites}
              onChange={(e) => setPriorites(e.target.value)}
              style={textareaStyle}
              rows={4}
              placeholder="Exemple: 1. Optimiser le rangement 2. Améliorer la luminosité 3. Créer un coin bureau fonctionnel..."
            />
          </div>

          {/* Boutons */}
          <div style={{ display: 'flex', gap: '15px', marginTop: '30px' }}>
            <button
              type="button"
              onClick={() => navigate('/client')}
              style={cancelButtonStyle}
              disabled={loading}
            >
              Annuler
            </button>
            <button
              type="submit"
              style={submitButtonStyle}
              disabled={loading}
            >
              {loading ? 'Génération en cours...' : 'Soumettre le formulaire'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Styles
const containerStyle: React.CSSProperties = {
  minHeight: '100vh',
  background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
  padding: '40px 20px',
};

const formContainerStyle: React.CSSProperties = {
  maxWidth: '900px',
  margin: '0 auto',
  backgroundColor: 'white',
  borderRadius: '20px',
  padding: '40px',
  boxShadow: '0 10px 40px rgba(0,0,0,0.1)',
};

const titleStyle: React.CSSProperties = {
  fontSize: '2rem',
  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
  marginBottom: '10px',
  textAlign: 'center',
};

const rdvInfoStyle: React.CSSProperties = {
  backgroundColor: '#f0f9ff',
  padding: '15px',
  borderRadius: '10px',
  marginBottom: '30px',
  textAlign: 'center',
  border: '2px solid #bae6fd',
};

const errorStyle: React.CSSProperties = {
  backgroundColor: '#fee2e2',
  color: '#dc2626',
  padding: '14px 16px',
  borderRadius: '10px',
  marginBottom: '20px',
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
  border: '2px solid #fca5a5',
  animation: 'shake 0.5s',
};

const successStyle: React.CSSProperties = {
  backgroundColor: '#d1fae5',
  color: '#047857',
  padding: '14px 16px',
  borderRadius: '10px',
  marginBottom: '20px',
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
  border: '2px solid #6ee7b7',
  fontWeight: '600',
};

const formStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '30px',
};

const sectionStyle: React.CSSProperties = {
  padding: '25px',
  backgroundColor: '#fafafa',
  borderRadius: '15px',
  border: '1px solid #e5e7eb',
};

const subtitleStyle: React.CSSProperties = {
  fontSize: '1.3rem',
  color: '#1a1a2e',
  marginBottom: '8px',
};

const helpTextStyle: React.CSSProperties = {
  color: '#6b7280',
  fontSize: '0.9rem',
  marginBottom: '15px',
};

const chipContainerStyle: React.CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: '10px',
};

const chipStyle: React.CSSProperties = {
  padding: '10px 20px',
  border: '2px solid #e5e7eb',
  borderRadius: '25px',
  backgroundColor: 'white',
  cursor: 'pointer',
  fontSize: '0.95rem',
  transition: 'all 0.2s',
  fontWeight: '500',
};

const chipSelectedStyle: React.CSSProperties = {
  backgroundColor: '#667eea',
  color: 'white',
  borderColor: '#667eea',
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontWeight: '500',
  marginBottom: '8px',
  color: '#374151',
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '12px',
  border: '2px solid #e5e7eb',
  borderRadius: '10px',
  fontSize: '1rem',
  transition: 'border-color 0.2s',
};

const textareaStyle: React.CSSProperties = {
  width: '100%',
  padding: '12px',
  border: '2px solid #e5e7eb',
  borderRadius: '10px',
  fontSize: '1rem',
  fontFamily: 'inherit',
  resize: 'vertical',
  transition: 'border-color 0.2s',
};

const submitButtonStyle: React.CSSProperties = {
  flex: 1,
  padding: '14px',
  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  color: 'white',
  border: 'none',
  borderRadius: '10px',
  fontSize: '1.1rem',
  fontWeight: '600',
  cursor: 'pointer',
  boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)',
  transition: 'transform 0.2s',
};

const cancelButtonStyle: React.CSSProperties = {
  flex: 1,
  padding: '14px',
  backgroundColor: '#f3f4f6',
  color: '#374151',
  border: '2px solid #e5e7eb',
  borderRadius: '10px',
  fontSize: '1.1rem',
  fontWeight: '600',
  cursor: 'pointer',
  transition: 'all 0.2s',
};

export default FormulaireConsultationPage;
