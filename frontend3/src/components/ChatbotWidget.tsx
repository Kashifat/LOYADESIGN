import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import catalogueService from '../services/catalogueService';
import iaService from '../services/iaService';
import { useAuth } from '../context/AuthContext';

interface Message {
  id: number;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
  attachments?: Attachment[];
  sources?: SourceInfo[];
  ui?: {
    type: string;
    [key: string]: any;
  };
}

interface Attachment {
  name: string;
  type: 'image' | 'pdf' | 'audio' | 'video' | 'other';
  url: string;
  size?: number;
}

interface SourceInfo {
  index: number;
  score?: number;
  text: string;
  document_name: string;
  page_number?: number;
}

const ChatbotWidget: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      text: "👋 Bonjour ! Je suis Loya, votre assistante virtuelle LoyaDesign. Comment puis-je vous aider aujourd'hui ?",
      sender: 'bot',
      timestamp: new Date(),
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [conversationMeta, setConversationMeta] = useState<Record<string, any>>({});  // État conversationnel
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Charger les suggestions au montage
  useEffect(() => {
    loadSuggestions();
  }, [user]);

  const loadSuggestions = async () => {
    try {
      const page = window.location.pathname.includes('rdv') ? 'rdv' 
        : window.location.pathname.includes('catalogue') ? 'catalogue'
        : window.location.pathname.includes('commandes') ? 'commandes'
        : undefined;
      
      const userId = user ? (user as any).id_client || (user as any).id_conseiller || (user as any).id_admin : undefined;
      const sug = await iaService.getSuggestions(page, userId);
      setSuggestions(sug);
    } catch (error) {
      console.error('Erreur chargement suggestions:', error);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (customMessage?: string, customMeta?: Record<string, any>) => {
    const messageToSend = customMessage || inputValue;
    if (!messageToSend.trim() && selectedFiles.length === 0) return;

    // Préparer les pièces jointes
    const attachments: Attachment[] = selectedFiles.map(file => ({
      name: file.name,
      type: getFileType(file.type),
      url: URL.createObjectURL(file),
      size: file.size,
    }));

    // Ajouter le message de l'utilisateur
    const userMessage: Message = {
      id: messages.length + 1,
      text: messageToSend || '📎 Fichier(s) envoyé(s)',
      sender: 'user',
      timestamp: new Date(),
      attachments: attachments.length > 0 ? attachments : undefined,
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setSelectedFiles([]);
    setIsTyping(true);

    // Fusionner les meta actuelles avec les nouvelles
    const metaToSend = { ...conversationMeta, ...(customMeta || {}) };

    try {
      // Appel réel au SERVICE_IA avec meta
      const userId = user ? (user as any).id_client || (user as any).id_conseiller || (user as any).id_admin : undefined;
      const response = await iaService.sendMessage(messageToSend, userId, metaToSend);

      // Note: Les attachments ne sont pas encore supportés par le backend
      // TODO: Implémenter upload de fichiers côté backend si nécessaire

      const botMessage: Message = {
        id: messages.length + 2,
        text: response.answer,
        sender: 'bot',
        timestamp: new Date(),
        sources: response.sources.length > 0 ? response.sources : undefined,
        ui: response.ui,  // Stocker les données UI
      };

      setMessages(prev => [...prev, botMessage]);

      // Mettre à jour l'état conversationnel si le backend retourne ui
      if (response.ui) {
        handleUIResponse(response.ui);
      }

      // Si l'action nécessite authentification
      if (response.requires_auth) {
        setTimeout(() => {
          const authMessage: Message = {
            id: messages.length + 3,
            text: "🔐 Pour cette action, veuillez vous connecter à votre compte.",
            sender: 'bot',
            timestamp: new Date(),
          };
          setMessages(prev => [...prev, authMessage]);
        }, 500);
      }

    } catch (error: any) {
      const errorMessage: Message = {
        id: messages.length + 2,
        text: error.message || "Désolée, je rencontre un problème technique. Veuillez réessayer dans quelques instants. 🔧",
        sender: 'bot',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  // Gérer la réponse UI du backend
  const handleUIResponse = (ui: any) => {
    if (ui.type === 'choose_conseiller' && ui.conseillers) {
      // Pas besoin de stocker, on affichera les boutons directement
    } else if (ui.type === 'choose_creneau' && ui.creneaux) {
      // Stocker conseiller_id pour l'étape suivante
      if (ui.conseiller) {
        setConversationMeta(prev => ({ ...prev, conseiller_id: ui.conseiller.id, conseiller_nom: ui.conseiller.nom }));
      }
    } else if (ui.type === 'choose_mode') {
      // État conservé via meta
    } else if (ui.type === 'ask_form') {
      // Attendre la réponse oui/non
    } else if (ui.type === 'redirect_form' && ui.url) {
      // Rediriger vers le formulaire après un court délai
      setTimeout(() => {
        window.location.href = ui.url;
      }, 2000);
    }
  };

  const getFileType = (mimeType: string): Attachment['type'] => {
    if (mimeType.startsWith('image/')) return 'image';
    if (mimeType.startsWith('audio/')) return 'audio';
    if (mimeType.startsWith('video/')) return 'video';
    if (mimeType === 'application/pdf') return 'pdf';
    return 'other';
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setSelectedFiles(prev => [...prev, ...files]);
  };

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const getFileIcon = (type: Attachment['type']) => {
    switch (type) {
      case 'image': return '🖼️';
      case 'pdf': return '📄';
      case 'audio': return '🎵';
      case 'video': return '🎥';
      default: return '📎';
    }
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return '';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Gérer le clic sur un conseiller
  const handleConseillerClick = (conseiller: any) => {
    const meta = {
      conseiller_id: conseiller.id_conseiller,
      conseiller_nom: `${conseiller.prenom} ${conseiller.nom}`
    };
    handleSendMessage(`Je choisis ${conseiller.prenom} ${conseiller.nom}`, meta);
  };

  // Gérer le clic sur un créneau
  const handleCreneauClick = (creneau: any) => {
    const meta = {
      ...conversationMeta,
      creneau_id: creneau.id_disponibilite,
      creneau_info: {
        date: creneau.date_jour,
        heure: creneau.heure_debut
      }
    };
    // Mettre à jour l'état conversationnel
    setConversationMeta(meta);
    handleSendMessage(`Je choisis le ${creneau.date_jour} à ${creneau.heure_debut}`, meta);
  };

  // Gérer le clic sur un mode
  const handleModeClick = (mode: string) => {
    const meta = {
      ...conversationMeta,
      mode: mode
    };
    // Mettre à jour l'état conversationnel
    setConversationMeta(meta);
    const label = mode === 'en_ligne' ? 'en ligne' : 'en magasin';
    handleSendMessage(`Je préfère ${label}`, meta);
  };

  // Gérer la réponse au formulaire
  const handleFormResponse = (response: 'oui' | 'non') => {
    const meta = {
      ...conversationMeta,
      form_response: response
    };
    handleSendMessage(response === 'oui' ? 'Oui, je veux remplir le formulaire' : 'Non merci', meta);
  };

  const suggestedQuestions = [
    "Quels sont vos styles de design ?",
    "Comment prendre un rendez-vous ?",
    "Quels sont vos tarifs ?",
    "Voir le catalogue de produits"
  ];

  const handleSuggestionClick = (question: string) => {
    setInputValue(question);
    // Auto-envoyer la question
    setTimeout(() => {
      const textarea = document.querySelector('textarea');
      if (textarea) {
        textarea.focus();
      }
    }, 100);
  };

  return (
    <>
      {/* Bouton flottant */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          style={floatingButtonStyle}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'scale(1.1)';
            e.currentTarget.style.boxShadow = '0 8px 30px rgba(102, 126, 234, 0.5)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'scale(1)';
            e.currentTarget.style.boxShadow = '0 4px 20px rgba(102, 126, 234, 0.4)';
          }}
        >
          <span style={{ fontSize: '1.8rem' }}>💬</span>
        </button>
      )}

      {/* Widget du chatbot */}
      {isOpen && (
        <div style={chatWidgetStyle}>
          {/* Header */}
          <div style={headerStyle}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={avatarStyle}>🤖</div>
              <div>
                <div style={{ fontWeight: '600', fontSize: '1.1rem' }}>Assistant Noya</div>
                <div style={{ fontSize: '0.75rem', opacity: 0.9 }}>
                  <span style={{ 
                    display: 'inline-block', 
                    width: '8px', 
                    height: '8px', 
                    backgroundColor: '#4ade80', 
                    borderRadius: '50%', 
                    marginRight: '6px' 
                  }} />
                  En ligne
                </div>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              style={closeButtonStyle}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.3)'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.2)'}
            >
              ✕
            </button>
          </div>

          {/* Messages */}
          <div style={messagesContainerStyle}>
            {messages.map((message) => (
              <div
                key={message.id}
                style={{
                  ...messageWrapperStyle,
                  justifyContent: message.sender === 'user' ? 'flex-end' : 'flex-start',
                }}
              >
                <div
                  style={{
                    ...(message.sender === 'user' ? userMessageStyle : botMessageStyle),
                  }}
                >
                  <div>{message.text}</div>
                  
                  {/* Afficher les sources si disponibles */}
                  {message.sources && message.sources.length > 0 && (
                    <div style={{ marginTop: '12px', padding: '10px', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: '6px', fontSize: '0.8rem' }}>
                      <div style={{ fontWeight: '600', marginBottom: '6px', opacity: 0.9 }}>📚 Sources :</div>
                      {message.sources.slice(0, 2).map((source, idx) => (
                        <div key={idx} style={{ marginBottom: '4px', opacity: 0.85 }}>
                          • {source.document_name}
                          {source.score && <span style={{ marginLeft: '6px', fontSize: '0.75rem' }}>({(source.score * 100).toFixed(0)}%)</span>}
                        </div>
                      ))}
                    </div>
                  )}
                  
                  {/* Afficher les pièces jointes */}
                  {message.attachments && message.attachments.length > 0 && (
                    <div style={attachmentsContainerStyle}>
                      {message.attachments.map((attachment, idx) => (
                        <div key={idx} style={attachmentItemStyle}>
                          {attachment.type === 'image' ? (
                            <img 
                              src={attachment.url} 
                              alt={attachment.name}
                              style={attachmentImageStyle}
                            />
                          ) : (
                            <div style={attachmentFileStyle}>
                              <span style={{ fontSize: '1.5rem' }}>{getFileIcon(attachment.type)}</span>
                              <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{ fontSize: '0.85rem', fontWeight: '500', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                  {attachment.name}
                                </div>
                                <div style={{ fontSize: '0.75rem', opacity: 0.7 }}>
                                  {formatFileSize(attachment.size)}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                  
                  {/* Composants UI interactifs selon ui.type */}
                  {message.ui && (
                    <div style={{ marginTop: '16px' }}>
                      {/* Choix de conseiller */}
                      {message.ui.type === 'choose_conseiller' && message.ui.conseillers && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                          {message.ui.conseillers.map((conseiller: any, idx: number) => (
                            <button
                              key={idx}
                              onClick={() => handleConseillerClick(conseiller)}
                              style={uiButtonStyle}
                              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#667eea'}
                              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#f0f0f0'}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', width: '100%' }}>
                                <span style={{ fontSize: '1.5rem' }}>👤</span>
                                <div style={{ flex: 1, textAlign: 'left' }}>
                                  <div style={{ fontWeight: '600', fontSize: '0.95rem' }}>
                                    {conseiller.prenom} {conseiller.nom}
                                  </div>
                                  {conseiller.specialite && (
                                    <div style={{ fontSize: '0.8rem', opacity: 0.8 }}>
                                      {conseiller.specialite}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}

                      {/* Choix de créneau */}
                      {message.ui.type === 'choose_creneau' && message.ui.creneaux && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '250px', overflowY: 'auto' }}>
                          {message.ui.creneaux.map((creneau: any, idx: number) => (
                            <button
                              key={idx}
                              onClick={() => handleCreneauClick(creneau)}
                              style={uiButtonStyle}
                              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#667eea'}
                              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#f0f0f0'}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <span style={{ fontSize: '1.3rem' }}>📅</span>
                                <div style={{ textAlign: 'left' }}>
                                  <div style={{ fontWeight: '600', fontSize: '0.9rem' }}>
                                    {creneau.date_jour}
                                  </div>
                                  <div style={{ fontSize: '0.85rem', opacity: 0.8 }}>
                                    {creneau.heure_debut}
                                  </div>
                                </div>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}

                      {/* Choix de mode */}
                      {message.ui.type === 'choose_mode' && message.ui.modes && (
                        <div style={{ display: 'flex', gap: '10px' }}>
                          {message.ui.modes.map((mode: any, idx: number) => (
                            <button
                              key={idx}
                              onClick={() => handleModeClick(mode.value)}
                              style={{ ...uiButtonStyle, flex: 1 }}
                              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#667eea'}
                              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#f0f0f0'}
                            >
                              {mode.label}
                            </button>
                          ))}
                        </div>
                      )}

                      {/* Question formulaire */}
                      {message.ui.type === 'ask_form' && (
                        <div style={{ display: 'flex', gap: '10px' }}>
                          <button
                            onClick={() => handleFormResponse('oui')}
                            style={{ ...uiButtonStyle, flex: 1, backgroundColor: '#10b981' }}
                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#059669'}
                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#10b981'}
                          >
                            ✅ Oui, remplir le formulaire
                          </button>
                          <button
                            onClick={() => handleFormResponse('non')}
                            style={{ ...uiButtonStyle, flex: 1, backgroundColor: '#ef4444' }}
                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#dc2626'}
                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#ef4444'}
                          >
                            ❌ Non merci
                          </button>
                        </div>
                      )}

                      {/* Redirection formulaire */}
                      {message.ui.type === 'redirect_form' && (
                        <div style={{ marginTop: '10px', padding: '12px', backgroundColor: 'rgba(16, 185, 129, 0.1)', borderRadius: '10px', textAlign: 'center' }}>
                          <div style={{ fontSize: '0.9rem', color: '#059669', marginBottom: '8px' }}>
                            🚀 Redirection en cours vers le formulaire...
                          </div>
                          <div style={{ fontSize: '0.75rem', opacity: 0.7 }}>
                            Vous allez être redirigé dans quelques secondes
                          </div>
                        </div>
                      )}

                      {/* Résultats de produits */}
                      {message.ui.type === 'products' && Array.isArray(message.ui.items) && (
                        <div style={productListStyle}>
                          {message.ui.items.slice(0, 6).map((prod: any, idx: number) => (
                            <div key={idx} style={productCardStyle}>
                              {prod.image_url && (
                                <div style={productImageWrapStyle}>
                                  <img src={prod.image_url} alt={prod.nom} style={productImageStyle} />
                                </div>
                              )}
                              <div style={productBodyStyle}>
                                <div style={productTitleStyle}>{prod.nom}</div>
                                <div style={productPriceStyle}>{prod.prix} $ CAD</div>
                                <Link to={`/produits/${prod.id_produit}`} style={productLinkStyle}>
                                  Voir le produit
                                </Link>
                                <button
                                  style={productFavBtnStyle}
                                  onClick={async () => {
                                    try {
                                      const clientId = (user as any)?.id_client;
                                      if (!clientId) {
                                        alert('Veuillez vous connecter pour ajouter un favori.');
                                        return;
                                      }
                                      await catalogueService.ajouterFavori({
                                        id_client: clientId,
                                        id_produit: prod.id_produit,
                                        date_ajout: new Date().toISOString().split('T')[0]
                                      });
                                      // Petit feedback dans le chat
                                      setMessages(prev => ([
                                        ...prev,
                                        {
                                          id: prev.length + 1,
                                          text: `✅ Ajouté aux favoris: ${prod.nom}`,
                                          sender: 'bot',
                                          timestamp: new Date(),
                                        }
                                      ]));
                                    } catch (e: any) {
                                      alert(e?.message || 'Erreur lors de l\'ajout aux favoris');
                                    }
                                  }}
                                >
                                  ❤ Ajouter aux favoris
                                </button>
                              </div>
                            </div>
                          ))}
                          <div style={{ gridColumn: '1 / -1', textAlign: 'center', marginTop: 8 }}>
                            <button
                              style={seeMoreBtnStyle}
                              onClick={() => {
                                const filters = message.ui?.filters || {};
                                navigate('/produits', {
                                  state: {
                                    searchTerm: filters.query || '',
                                    id_categorie: filters.id_categorie || 'tous',
                                    prix_min: filters.prix_min,
                                    prix_max: filters.prix_max
                                  }
                                });
                              }}
                            >
                              Voir plus de résultats
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                  
                  <div style={timestampStyle}>
                    {message.timestamp.toLocaleTimeString('fr-FR', { 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    })}
                  </div>
                </div>
              </div>
            ))}

            {isTyping && (
              <div style={{ ...messageWrapperStyle, justifyContent: 'flex-start' }}>
                <div style={botMessageStyle}>
                  <div style={typingIndicatorStyle}>
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Suggestions */}
          {messages.length <= 2 && suggestions.length > 0 && (
            <div style={suggestionsContainerStyle}>
              <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '8px' }}>
                💡 Suggestions :
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {suggestions.map((question, index) => (
                  <button
                    key={index}
                    onClick={() => handleSuggestionClick(question)}
                    style={suggestionButtonStyle}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#667eea';
                      e.currentTarget.style.color = 'white';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = '#f0f0f0';
                      e.currentTarget.style.color = '#333';
                    }}
                  >
                    {question}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input */}
          <div style={inputContainerStyle}>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileSelect}
              style={{ display: 'none' }}
              multiple
              accept="image/*,video/*,audio/*,.pdf"
            />
            
            <button
              onClick={() => fileInputRef.current?.click()}
              style={attachButtonStyle}
              title="Joindre un fichier"
            >
              📎
            </button>
            
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {/* Fichiers sélectionnés */}
              {selectedFiles.length > 0 && (
                <div style={selectedFilesContainerStyle}>
                  {selectedFiles.map((file, index) => (
                    <div key={index} style={selectedFileItemStyle}>
                      <span style={{ fontSize: '0.9rem' }}>
                        {getFileIcon(getFileType(file.type))} {file.name}
                      </span>
                      <button
                        onClick={() => removeFile(index)}
                        style={removeFileButtonStyle}
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}
              
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Écrivez votre message..."
                style={inputStyle}
              />
            </div>
            
            <button
              onClick={() => handleSendMessage()}
              disabled={!inputValue.trim() && selectedFiles.length === 0}
              style={{
                ...sendButtonStyle,
                opacity: (inputValue.trim() || selectedFiles.length > 0) ? 1 : 0.5,
                cursor: (inputValue.trim() || selectedFiles.length > 0) ? 'pointer' : 'not-allowed',
              }}
            >
              📤
            </button>
          </div>
        </div>
      )}

      {/* Animations CSS */}
      <style>{`
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }

        @keyframes typing {
          0%, 100% { opacity: 0.3; }
          50% { opacity: 1; }
        }
      `}</style>
    </>
  );
};

// ========== STYLES ==========

const floatingButtonStyle: React.CSSProperties = {
  position: 'fixed',
  bottom: '30px',
  right: '30px',
  width: '70px',
  height: '70px',
  borderRadius: '50%',
  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  border: 'none',
  cursor: 'pointer',
  boxShadow: '0 4px 20px rgba(102, 126, 234, 0.4)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  transition: 'all 0.3s ease',
  zIndex: 999,
};

const chatWidgetStyle: React.CSSProperties = {
  position: 'fixed',
  bottom: '30px',
  right: '30px',
  width: '500px',
  height: '700px',
  backgroundColor: 'white',
  borderRadius: '20px',
  boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
  display: 'flex',
  flexDirection: 'column',
  overflow: 'hidden',
  zIndex: 1000,
  animation: 'slideUp 0.3s ease',
};

const headerStyle: React.CSSProperties = {
  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  color: 'white',
  padding: '20px',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
};

const avatarStyle: React.CSSProperties = {
  width: '45px',
  height: '45px',
  borderRadius: '50%',
  backgroundColor: 'rgba(255,255,255,0.2)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '1.5rem',
};

const closeButtonStyle: React.CSSProperties = {
  backgroundColor: 'rgba(255,255,255,0.2)',
  border: 'none',
  color: 'white',
  width: '32px',
  height: '32px',
  borderRadius: '50%',
  cursor: 'pointer',
  fontSize: '1.2rem',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  transition: 'all 0.3s',
};

const messagesContainerStyle: React.CSSProperties = {
  flex: 1,
  overflowY: 'auto',
  padding: '20px',
  backgroundColor: '#f9fafb',
  display: 'flex',
  flexDirection: 'column',
  gap: '12px',
};

const messageWrapperStyle: React.CSSProperties = {
  display: 'flex',
  width: '100%',
};

const userMessageStyle: React.CSSProperties = {
  backgroundColor: '#667eea',
  color: 'white',
  padding: '12px 16px',
  borderRadius: '18px 18px 4px 18px',
  maxWidth: '75%',
  wordWrap: 'break-word',
  boxShadow: '0 2px 8px rgba(102, 126, 234, 0.3)',
};

const botMessageStyle: React.CSSProperties = {
  backgroundColor: 'white',
  color: '#333',
  padding: '12px 16px',
  borderRadius: '18px 18px 18px 4px',
  maxWidth: '75%',
  wordWrap: 'break-word',
  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
};

const timestampStyle: React.CSSProperties = {
  fontSize: '0.7rem',
  opacity: 0.7,
  marginTop: '6px',
  textAlign: 'right',
};

const typingIndicatorStyle: React.CSSProperties = {
  display: 'flex',
  gap: '4px',
  padding: '4px 0',
};

const suggestionsContainerStyle: React.CSSProperties = {
  padding: '15px 20px',
  backgroundColor: 'white',
  borderTop: '1px solid #e5e7eb',
};

const suggestionButtonStyle: React.CSSProperties = {
  padding: '8px 14px',
  borderRadius: '20px',
  border: 'none',
  backgroundColor: '#f0f0f0',
  color: '#333',
  fontSize: '0.85rem',
  cursor: 'pointer',
  transition: 'all 0.3s',
};

const inputContainerStyle: React.CSSProperties = {
  padding: '15px 20px',
  backgroundColor: 'white',
  borderTop: '1px solid #e5e7eb',
  display: 'flex',
  gap: '10px',
  alignItems: 'flex-end',
};

const attachButtonStyle: React.CSSProperties = {
  width: '45px',
  height: '45px',
  borderRadius: '50%',
  border: '1px solid #e5e7eb',
  backgroundColor: 'white',
  color: '#667eea',
  fontSize: '1.3rem',
  cursor: 'pointer',
  transition: 'all 0.3s',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
};

const selectedFilesContainerStyle: React.CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: '6px',
  padding: '8px',
  backgroundColor: '#f9fafb',
  borderRadius: '10px',
  maxHeight: '80px',
  overflowY: 'auto',
};

const selectedFileItemStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '6px',
  padding: '6px 10px',
  backgroundColor: 'white',
  borderRadius: '15px',
  fontSize: '0.8rem',
  border: '1px solid #e5e7eb',
};

const removeFileButtonStyle: React.CSSProperties = {
  backgroundColor: 'transparent',
  border: 'none',
  color: '#ef4444',
  cursor: 'pointer',
  fontSize: '0.9rem',
  padding: '0 4px',
};

const attachmentsContainerStyle: React.CSSProperties = {
  marginTop: '10px',
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
};

const attachmentItemStyle: React.CSSProperties = {
  borderRadius: '8px',
  overflow: 'hidden',
};

const attachmentImageStyle: React.CSSProperties = {
  width: '100%',
  maxHeight: '200px',
  objectFit: 'cover',
  borderRadius: '8px',
};

const attachmentFileStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
  padding: '10px',
  backgroundColor: 'rgba(0,0,0,0.05)',
  borderRadius: '8px',
};

const inputStyle: React.CSSProperties = {
  flex: 1,
  padding: '12px 16px',
  border: '1px solid #e5e7eb',
  borderRadius: '25px',
  fontSize: '0.95rem',
  outline: 'none',
  transition: 'all 0.3s',
};

const sendButtonStyle: React.CSSProperties = {
  width: '45px',
  height: '45px',
  borderRadius: '50%',
  border: 'none',
  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  color: 'white',
  fontSize: '1.2rem',
  cursor: 'pointer',
  transition: 'all 0.3s',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

const uiButtonStyle: React.CSSProperties = {
  padding: '12px 16px',
  borderRadius: '12px',
  border: 'none',
  backgroundColor: '#f0f0f0',
  color: '#333',
  fontSize: '0.9rem',
  cursor: 'pointer',
  transition: 'all 0.3s',
  textAlign: 'left',
  width: '100%',
};

// Styles produits dans le chat
const productListStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
  gap: '12px',
};

const productCardStyle: React.CSSProperties = {
  background: '#fafafa',
  borderRadius: '12px',
  border: '1px solid #eee',
  overflow: 'hidden',
  boxShadow: '0 1px 4px rgba(0,0,0,0.06)'
};

const productImageWrapStyle: React.CSSProperties = {
  width: '100%',
  height: '110px',
  background: '#f3f4f6'
};

const productImageStyle: React.CSSProperties = {
  width: '100%',
  height: '100%',
  objectFit: 'cover'
};

const productBodyStyle: React.CSSProperties = {
  padding: '10px',
  display: 'flex',
  flexDirection: 'column',
  gap: '6px'
};

const productTitleStyle: React.CSSProperties = {
  fontWeight: 600,
  fontSize: '0.9rem',
  lineHeight: 1.2
};

const productPriceStyle: React.CSSProperties = {
  color: '#111827',
  fontWeight: 600,
  fontSize: '0.95rem'
};

const productLinkStyle: React.CSSProperties = {
  display: 'inline-block',
  marginTop: '6px',
  fontSize: '0.85rem',
  color: '#667eea',
  textDecoration: 'none'
};

const productFavBtnStyle: React.CSSProperties = {
  marginTop: 6,
  padding: '8px 10px',
  borderRadius: 8,
  border: '1px solid #eee',
  background: '#fff',
  fontSize: '0.85rem',
  cursor: 'pointer'
};

const seeMoreBtnStyle: React.CSSProperties = {
  padding: '10px 14px',
  borderRadius: 10,
  border: 'none',
  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  color: '#fff',
  cursor: 'pointer',
  fontSize: '0.9rem'
};

export default ChatbotWidget;
