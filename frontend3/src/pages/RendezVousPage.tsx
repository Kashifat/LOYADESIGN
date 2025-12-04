import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { rdvService } from '../services/rdvService';
import zoomService, { ReunionZoom } from '../services/zoomService';
import pdfService, { FormulaireConsultation } from '../services/pdfService';
import { Conseiller, RendezVous } from '../types';

const RendezVousPage: React.FC = () => {
  const { isAuthenticated, user } = useAuth();
  const [conseillers, setConseillers] = useState<Conseiller[]>([]);
  const [myAppointments, setMyAppointments] = useState<RendezVous[]>([]);
  const [reunionsZoom, setReunionsZoom] = useState<{ [key: number]: ReunionZoom }>({});
  const [selectedConseiller, setSelectedConseiller] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    date: '',
    heure: '',
    duree: 60,
    canal: 'en_ligne' as 'en_ligne' | 'en_magasin',
    commentaire_client: '',
  });
  const [loading, setLoading] = useState(true);
  const [showFormulaire, setShowFormulaire] = useState(false);
  const [selectedRdvId, setSelectedRdvId] = useState<number | null>(null);
  
  // États pour le formulaire de consultation
  const [stylesPreferes, setStylesPreferes] = useState<string[]>([]);
  const [couleursPreferes, setCouleursPreferes] = useState<string[]>([]);
  const [budgetMin, setBudgetMin] = useState<number>(0);
  const [budgetMax, setBudgetMax] = useState<number>(0);
  const [piecesConcernees, setPiecesConcernees] = useState<string[]>([]);
  const [descriptionProjet, setDescriptionProjet] = useState('');
  const [inspirations, setInspirations] = useState('');
  const [contraintes, setContraintes] = useState('');
  const [priorites, setPriorites] = useState('');
  const [loadingPdf, setLoadingPdf] = useState(false);
  const [errorPdf, setErrorPdf] = useState('');
  
  const navigate = useNavigate();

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
    if (!isAuthenticated) {
      navigate('/connexion');
      return;
    }
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  const loadData = async () => {
    try {
      const clientId = (user as any)?.id_client;
      if (!clientId) {
        console.error('ID client non disponible');
        setLoading(false);
        return;
      }

      const [conseillersData, rdvData] = await Promise.all([
        rdvService.getConseillers(),
        rdvService.getRendezVousClient(clientId), // ✅ Filtrer par client connecté
      ]);
      setConseillers(conseillersData);
      setMyAppointments(rdvData);
      
      // Charger les liens Zoom pour les RDV confirmés
      const zoomPromises = rdvData
        .filter(rdv => rdv.statut === 'confirme')
        .map(async (rdv) => {
          const idRdv = rdv.id_rdv || rdv.id_rendez_vous!;
          try {
            const reunion = await zoomService.getReunion(idRdv);
            return { idRdv, reunion };
          } catch {
            return { idRdv, reunion: null };
          }
        });
      
      const zoomResults = await Promise.all(zoomPromises);
      const zoomMap: { [key: number]: ReunionZoom } = {};
      zoomResults.forEach(({ idRdv, reunion }) => {
        if (reunion) zoomMap[idRdv] = reunion;
      });
      setReunionsZoom(zoomMap);
    } catch (err) {
      console.error('Erreur chargement:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedConseiller) {
      alert('Veuillez sélectionner un conseiller');
      return;
    }

    try {
      const clientId = (user as any)?.id_client;
      const dateTime = `${formData.date} ${formData.heure}:00`;
      await rdvService.creerRendezVous({
        id_client: clientId,
        id_conseiller: selectedConseiller,
        date_rdv: dateTime,
        duree: formData.duree,
        canal: formData.canal,
        commentaire_client: formData.commentaire_client
      });
      alert('Rendez-vous créé avec succès !');
      await loadData();
      // Reset form
      setFormData({
        date: '',
        heure: '',
        duree: 60,
        canal: 'en_ligne',
        commentaire_client: '',
      });
      setSelectedConseiller(null);
    } catch (err: any) {
      alert(err.message || 'Erreur lors de la création du rendez-vous');
    }
  };

  const handleCancel = async (idRdv: number) => {
    if (!window.confirm('Voulez-vous vraiment annuler ce rendez-vous ?')) return;
    
    try {
      await rdvService.supprimerRendezVous(idRdv);
      alert('Rendez-vous annulé');
      await loadData();
    } catch (err: any) {
      alert(err.message || 'Erreur lors de l\'annulation');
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

  const openFormulaire = (idRdv: number) => {
    setSelectedRdvId(idRdv);
    setShowFormulaire(true);
    // Reset formulaire
    setStylesPreferes([]);
    setCouleursPreferes([]);
    setBudgetMin(0);
    setBudgetMax(0);
    setPiecesConcernees([]);
    setDescriptionProjet('');
    setInspirations('');
    setContraintes('');
    setPriorites('');
    setErrorPdf('');
  };

  const closeFormulaire = () => {
    setShowFormulaire(false);
    setSelectedRdvId(null);
  };

  const handleSubmitFormulaire = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorPdf('');
    setLoadingPdf(true);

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
        priorites
      };

      // Récupérer les informations du client et du rendez-vous
      const clientData = user as any;
      const rdvData = selectedRdvId === 0 ? null : myAppointments.find(r => (r.id_rdv || r.id_rendez_vous) === selectedRdvId);
      
      // Générer le PDF avec les informations du client et du rendez-vous
      const response = await pdfService.genererPDF(
        selectedRdvId || 0, 
        formulaire,
        {
          nom: clientData?.nom || '',
          prenom: clientData?.prenom || '',
          email: clientData?.email || '',
          telephone: clientData?.telephone || ''
        },
        rdvData ? {
          date_rdv: new Date(rdvData.date_rdv).toLocaleDateString('fr-FR', { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          }),
          heure_rdv: new Date(rdvData.date_rdv).toLocaleTimeString('fr-FR', { 
            hour: '2-digit', 
            minute: '2-digit' 
          }),
          duree: rdvData.duree,
          canal: rdvData.canal
        } : undefined
      );
      
      alert('✓ Formulaire envoyé avec succès ! Votre PDF a été généré.');
      closeFormulaire();
      await loadData();

    } catch (err: any) {
      setErrorPdf(err.message || 'Erreur lors de la soumission du formulaire');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setLoadingPdf(false);
    }
  };

  if (loading) return <div style={centerStyle}>Chargement...</div>;

  // Modal du formulaire de consultation
  if (showFormulaire) {
    return (
      <div style={modalOverlayStyle}>
        <div style={modalContentStyle}>
          <div style={modalHeaderStyle}>
            <h2>📋 Formulaire de Consultation Design</h2>
            <button onClick={closeFormulaire} style={closeButtonStyle}>✕</button>
          </div>

          {errorPdf && (
            <div style={errorStyle}>
              <span>⚠️</span>
              <span>{errorPdf}</span>
            </div>
          )}

          <form onSubmit={handleSubmitFormulaire} style={formulaireFormStyle}>
            {/* Styles préférés */}
            <div style={formSectionStyle}>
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
            <div style={formSectionStyle}>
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
            <div style={formSectionStyle}>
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
            <div style={formSectionStyle}>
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
            <div style={formSectionStyle}>
              <h3 style={subtitleStyle}>📝 Description du Projet *</h3>
              <p style={helpTextStyle}>Décrivez en détail ce que vous souhaitez réaliser</p>
              <textarea
                value={descriptionProjet}
                onChange={(e) => setDescriptionProjet(e.target.value)}
                style={textareaStyle}
                rows={6}
                placeholder="Exemple: Je souhaite réaménager mon salon pour créer un espace plus lumineux et moderne..."
                required
              />
            </div>

            {/* Inspirations */}
            <div style={formSectionStyle}>
              <h3 style={subtitleStyle}>💡 Inspirations</h3>
              <p style={helpTextStyle}>Partagez des liens, références ou descriptions de ce qui vous inspire</p>
              <textarea
                value={inspirations}
                onChange={(e) => setInspirations(e.target.value)}
                style={textareaStyle}
                rows={4}
                placeholder="Exemple: J'aime le style scandinave des designs Pinterest..."
              />
            </div>

            {/* Contraintes */}
            <div style={formSectionStyle}>
              <h3 style={subtitleStyle}>⚠️ Contraintes Particulières</h3>
              <p style={helpTextStyle}>Indiquez les contraintes techniques, budgétaires ou temporelles</p>
              <textarea
                value={contraintes}
                onChange={(e) => setContraintes(e.target.value)}
                style={textareaStyle}
                rows={4}
                placeholder="Exemple: Plafond bas (2,40m), présence d'animaux domestiques..."
              />
            </div>

            {/* Priorités */}
            <div style={formSectionStyle}>
              <h3 style={subtitleStyle}>⭐ Vos Priorités</h3>
              <p style={helpTextStyle}>Classez par ordre d'importance ce qui compte le plus pour vous</p>
              <textarea
                value={priorites}
                onChange={(e) => setPriorites(e.target.value)}
                style={textareaStyle}
                rows={4}
                placeholder="Exemple: 1. Optimiser le rangement 2. Améliorer la luminosité..."
              />
            </div>

            {/* Boutons */}
            <div style={{ display: 'flex', gap: '15px', marginTop: '30px' }}>
              <button
                type="button"
                onClick={closeFormulaire}
                style={cancelButtonFormStyle}
                disabled={loadingPdf}
              >
                Annuler
              </button>
              <button
                type="submit"
                style={submitButtonFormStyle}
                disabled={loadingPdf}
              >
                {loadingPdf ? 'Génération en cours...' : 'Soumettre le formulaire'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div style={containerStyle}>
      <h1>Mes Rendez-vous</h1>

      <div style={contentGridStyle}>
        <div style={formSectionStyle}>
          <h2>Prendre un nouveau rendez-vous</h2>
          <form onSubmit={handleSubmit}>
            <div style={inputGroupStyle}>
              <label>Conseiller</label>
              <select
                value={selectedConseiller || ''}
                onChange={(e) => setSelectedConseiller(parseInt(e.target.value))}
                required
                style={inputStyle}
              >
                <option value="">Sélectionner un conseiller</option>
                {conseillers.map((c) => (
                  <option key={c.id_conseiller} value={c.id_conseiller}>
                    {c.prenom} {c.nom} - {c.specialite}
                  </option>
                ))}
              </select>
            </div>

            <div style={inputGroupStyle}>
              <label>Date</label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                required
                style={inputStyle}
                min={new Date().toISOString().split('T')[0]}
              />
            </div>

            <div style={inputGroupStyle}>
              <label>Heure de début</label>
              <input
                type="time"
                value={formData.heure}
                onChange={(e) => setFormData({ ...formData, heure: e.target.value })}
                required
                style={inputStyle}
              />
            </div>

            <div style={inputGroupStyle}>
              <label>Durée (minutes)</label>
              <input
                type="number"
                value={formData.duree}
                onChange={(e) => setFormData({ ...formData, duree: parseInt(e.target.value) })}
                required
                style={inputStyle}
                min="30"
                step="30"
              />
            </div>

            <div style={inputGroupStyle}>
              <label>Canal</label>
              <select
                value={formData.canal}
                onChange={(e) => setFormData({ ...formData, canal: e.target.value as 'en_ligne' | 'en_magasin' })}
                style={inputStyle}
              >
                <option value="en_ligne">En ligne</option>
                <option value="en_magasin">En magasin</option>
              </select>
            </div>

            <button type="submit" style={submitButtonStyle}>
              Réserver
            </button>

            <div style={{ marginTop: '20px', paddingTop: '20px', borderTop: '1px solid #e5e7eb' }}>
              <label style={{ display: 'block', marginBottom: '10px', fontWeight: '500' }}>
                Formulaire de consultation
              </label>
              <button 
                type="button"
                onClick={() => openFormulaire(0)}
                style={{...formulaireButtonStyle, width: '100%'}}
              >
                📋 Remplir le formulaire de consultation
              </button>
              <p style={{fontSize: '12px', color: '#666', marginTop: '8px', textAlign: 'center'}}>
                Optionnel : Complétez un formulaire détaillé pour nous aider à mieux comprendre votre projet
              </p>
            </div>
          </form>
        </div>

        <div style={appointmentsSectionStyle}>
          <h2>Mes rendez-vous</h2>
          {myAppointments.length === 0 ? (
            <p style={emptyStyle}>Aucun rendez-vous</p>
          ) : (
            <div style={appointmentsListStyle}>
              {myAppointments.map((rdv: RendezVous) => (
                <div key={rdv.id_rdv || rdv.id_rendez_vous} style={appointmentCardStyle}>
                  <div style={rdvHeaderStyle}>
                    <span style={rdvTypeStyle}>Rendez-vous</span>
                    <span style={getStatusStyle(rdv.statut)}>{rdv.statut}</span>
                  </div>
                  <div style={rdvDetailsStyle}>
                    <p><strong>Date:</strong> {new Date(rdv.date_rdv).toLocaleDateString()}</p>
                    <p><strong>Durée:</strong> {rdv.duree} minutes</p>
                    <p><strong>Canal:</strong> {rdv.canal === 'en_ligne' ? '💻 En ligne' : '🏢 En magasin'}</p>
                    {rdv.nom_conseiller && <p><strong>Conseiller:</strong> {rdv.nom_conseiller}</p>}
                    {rdv.commentaire_client && <p><strong>Notes:</strong> {rdv.commentaire_client}</p>}
                    
                    {/* Afficher le lien Zoom si disponible */}
                    {rdv.statut === 'confirme' && reunionsZoom[rdv.id_rdv || rdv.id_rendez_vous!] && (
                      <div style={{ marginTop: '15px', padding: '15px', backgroundColor: '#e3f2fd', borderRadius: '8px', border: '2px solid #2196f3' }}>
                        <p style={{ fontWeight: 'bold', color: '#1976d2', marginBottom: '10px' }}>
                          🎥 Réunion Zoom
                        </p>
                        <a 
                          href={reunionsZoom[rdv.id_rdv || rdv.id_rendez_vous!].lien_rejoindre}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ 
                            display: 'inline-block',
                            padding: '10px 20px',
                            backgroundColor: '#2196f3',
                            color: 'white',
                            borderRadius: '5px',
                            textDecoration: 'none',
                            fontWeight: 'bold',
                            marginBottom: '10px'
                          }}
                        >
                          🚀 Rejoindre la réunion
                        </a>
                        {reunionsZoom[rdv.id_rdv || rdv.id_rendez_vous!].mot_de_passe && (
                          <p style={{ fontSize: '12px', color: '#555', marginTop: '5px' }}>
                            🔑 Mot de passe : <strong>{reunionsZoom[rdv.id_rdv || rdv.id_rendez_vous!].mot_de_passe}</strong>
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                  <div style={{ marginTop: '15px', display: 'flex', gap: '10px' }}>
                    <button 
                      type="button"
                      onClick={() => openFormulaire(rdv.id_rdv || rdv.id_rendez_vous!)}
                      style={formulaireButtonStyle}
                    >
                      📋 Remplir le formulaire
                    </button>
                    {rdv.statut === 'en_attente' && (
                      <button 
                        onClick={() => handleCancel(rdv.id_rdv || rdv.id_rendez_vous!)}
                        style={cancelButtonStyle}
                      >
                        Annuler
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const getStatusStyle = (status: string): React.CSSProperties => {
  const baseStyle: React.CSSProperties = {
    padding: '5px 12px',
    borderRadius: '15px',
    fontSize: '12px',
    fontWeight: 'bold',
  };

  switch (status.toLowerCase()) {
    case 'programmé':
      return { ...baseStyle, backgroundColor: '#ffc107', color: '#000' };
    case 'confirmé':
      return { ...baseStyle, backgroundColor: '#28a745', color: '#fff' };
    case 'terminé':
      return { ...baseStyle, backgroundColor: '#17a2b8', color: '#fff' };
    case 'annulé':
      return { ...baseStyle, backgroundColor: '#dc3545', color: '#fff' };
    default:
      return { ...baseStyle, backgroundColor: '#6c757d', color: '#fff' };
  }
};

const containerStyle: React.CSSProperties = {
  padding: '40px',
  maxWidth: '1200px',
  margin: '0 auto',
};

const centerStyle: React.CSSProperties = {
  textAlign: 'center',
  padding: '100px',
  fontSize: '20px',
};

const contentGridStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: '30px',
  marginTop: '30px',
};

const formSectionStyle: React.CSSProperties = {
  backgroundColor: 'white',
  padding: '30px',
  borderRadius: '8px',
  boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
};

const inputGroupStyle: React.CSSProperties = {
  marginBottom: '20px',
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '12px',
  fontSize: '14px',
  border: '1px solid #ddd',
  borderRadius: '4px',
  marginTop: '5px',
};

const submitButtonStyle: React.CSSProperties = {
  width: '100%',
  padding: '12px',
  backgroundColor: '#007bff',
  color: 'white',
  border: 'none',
  borderRadius: '4px',
  fontSize: '16px',
  fontWeight: 'bold',
  cursor: 'pointer',
};

const appointmentsSectionStyle: React.CSSProperties = {
  backgroundColor: 'white',
  padding: '30px',
  borderRadius: '8px',
  boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
};

const emptyStyle: React.CSSProperties = {
  textAlign: 'center',
  color: '#666',
  padding: '20px',
};

const appointmentsListStyle: React.CSSProperties = {
  marginTop: '20px',
};

const appointmentCardStyle: React.CSSProperties = {
  backgroundColor: '#f8f9fa',
  padding: '20px',
  borderRadius: '8px',
  marginBottom: '15px',
};

const rdvHeaderStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: '15px',
};

const rdvTypeStyle: React.CSSProperties = {
  fontSize: '16px',
  fontWeight: 'bold',
  textTransform: 'capitalize',
};

const rdvDetailsStyle: React.CSSProperties = {
  color: '#666',
  lineHeight: '1.6',
};

const cancelButtonStyle: React.CSSProperties = {
  padding: '8px 20px',
  backgroundColor: '#dc3545',
  color: 'white',
  border: 'none',
  borderRadius: '4px',
  cursor: 'pointer',
};

const formulaireButtonStyle: React.CSSProperties = {
  padding: '8px 20px',
  backgroundColor: '#667eea',
  color: 'white',
  border: 'none',
  borderRadius: '4px',
  cursor: 'pointer',
  fontWeight: '600',
};

// Styles pour le modal
const modalOverlayStyle: React.CSSProperties = {
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: 'rgba(0,0,0,0.7)',
  zIndex: 1000,
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'flex-start',
  overflow: 'auto',
  padding: '20px',
};

const modalContentStyle: React.CSSProperties = {
  backgroundColor: 'white',
  borderRadius: '20px',
  maxWidth: '900px',
  width: '100%',
  maxHeight: '90vh',
  overflow: 'auto',
  boxShadow: '0 10px 40px rgba(0,0,0,0.3)',
  margin: '20px auto',
};

const modalHeaderStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  padding: '30px 40px 20px',
  borderBottom: '2px solid #f0f0f0',
};

const closeButtonStyle: React.CSSProperties = {
  background: 'none',
  border: 'none',
  fontSize: '2rem',
  cursor: 'pointer',
  color: '#666',
  padding: '0',
  width: '40px',
  height: '40px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

const formulaireFormStyle: React.CSSProperties = {
  padding: '30px 40px',
};

const subtitleStyle: React.CSSProperties = {
  fontSize: '1.2rem',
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
  padding: '8px 16px',
  border: '2px solid #e5e7eb',
  borderRadius: '20px',
  backgroundColor: 'white',
  cursor: 'pointer',
  fontSize: '0.9rem',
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

const submitButtonFormStyle: React.CSSProperties = {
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
};

const cancelButtonFormStyle: React.CSSProperties = {
  flex: 1,
  padding: '14px',
  backgroundColor: '#f3f4f6',
  color: '#374151',
  border: '2px solid #e5e7eb',
  borderRadius: '10px',
  fontSize: '1.1rem',
  fontWeight: '600',
  cursor: 'pointer',
};

const errorStyle: React.CSSProperties = {
  backgroundColor: '#fee2e2',
  color: '#dc2626',
  padding: '14px 16px',
  borderRadius: '10px',
  margin: '20px 40px',
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
  border: '2px solid #fca5a5',
  animation: 'shake 0.5s',
};

export default RendezVousPage;
