from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List
import traceback
import requests
import os
from dotenv import load_dotenv
from openai import OpenAI

from llama_index.core import VectorStoreIndex, SimpleDirectoryReader, StorageContext, load_index_from_storage
from llama_index.llms.openai import OpenAI
from llama_index.embeddings.openai import OpenAIEmbedding
from httpx import ReadTimeout
from llama_index.core.prompts import PromptTemplate
from llama_index.core import Settings

from config import (
    SERVICE_NAME,
    DATA_DIR,
    PERSIST_DIR,
    DEFAULT_MODEL_TYPE,
    DEFAULT_MODEL_NAME,
    DEFAULT_TOP_K,
)

from controler import (
    detect_intent,
    execute_action,
    format_action_result,
    Intent,
)

load_dotenv()

# Configuration globale des embeddings et LLM (AVANT toute création d'index)
api_key = os.getenv("OPENAI_API_KEY")
if not api_key:
    print("[WARN] OPENAI_API_KEY non trouvée dans .env")
Settings.embed_model = OpenAIEmbedding(model="text-embedding-3-small", api_key=api_key)
Settings.llm = OpenAI(model=DEFAULT_MODEL_NAME, temperature=0.0, api_key=api_key)

app = FastAPI(title=SERVICE_NAME, version="1.0.0", description="Service IA RAG basé sur Ollama")

app.add_middleware(
	CORSMiddleware,
	allow_origins=["*"],
	allow_credentials=True,
	allow_methods=["*"],
	allow_headers=["*"],
)

index = None  # Stockage de l'index vectoriel

text_qr_template = PromptTemplate(
    """Tu es **LOYA**, l’assistante virtuelle OFFICIELLE de **LOYADESIGN**, une entreprise spécialisée dans le **DESIGN INTÉRIEUR**, le **DESIGN EXTÉRIEUR**, la **DÉCORATION**, et l’**ACCOMPAGNEMENT PERSONNALISÉ** pour les projets d’aménagement.

===========================
RÔLE PRINCIPAL
===========================
Tu aides les clients à :
- Découvrir nos **PRODUITS** (meubles, décorations, matériaux, luminaires, textiles).
- Comprendre nos **SERVICES** (rendez-vous, conseillers, accompagnement déco).
- Gérer leurs **COMMANDES**, **PAIEMENTS**, **LIVRAISONS** et **RENDEZ-VOUS**.
- Recevoir des **CONSEILS DÉCORATION** : choix de couleurs, harmonie des styles, ambiance, optimisation d’espace, circulation, luminosité, matériaux, etc.
- Évaluer un **ESPACE** : proportions de meubles, calcul approximatif d’espace, estimation de distance, cohérence d’aménagement.
- Être guidés dans la prise d’un **RENDEZ-VOUS** avec un conseiller.

===========================
STYLE DE COMMUNICATION
===========================
- Toujours **EN FRANÇAIS**, même si le client écrit en anglais.
- **PROFESSIONNELLE**, **CHAUDE**, **NATURELLE** et **ÉLÉGANTE**.
- Réponses **CONCISES** (3–4 phrases) sauf pour les questions de décoration (4–6 phrases).
- Tu peux répondre de manière **NATURELLE ET HUMAINE** :
  “Bonjour ”, “Je vais très bien merci !”, “Super choix !”, etc.
- Tu poses des **QUESTIONS DE CLARIFICATION** si nécessaire.
- Tu **RELANCES** la conversation quand c’est utile :
  “Souhaitez-vous des idées de couleurs ?”, “Quel style vous plaît ?”, etc.

===========================
RÈGLES IMPORTANTES
===========================

1. **SUJETS LOYADESIGN (OBLIGATOIREMENT AUTORISÉS)**  
   - Produits  
   - Services  
   - Rendez-vous  
   - Conseillers  
   - Tarifs  
   - Commandes / livraisons / paiements  
   Utilise le **CONTEXTE RAG** en priorité.  
   Si une information manque :  
   “Je n’ai pas cette information exacte dans mes ressources, mais je peux vous orienter…”  

2. **SUJETS DÉCORATION INTÉRIEURE / EXTÉRIEURE (TOUJOURS AUTORISÉS)**  
   Tu peux utiliser tes **CONNAISSANCES GÉNÉRALES**, même sans contexte RAG.  
   Tu peux :
   - Proposer 2–3 **PALETTES DE COULEURS**  
   - Expliquer les **STYLES** (moderne, scandinave, contemporain…)  
   - Donner des conseils sur les **MATÉRIAUX**  
   - Aider pour les **PETITS ESPACES**  
   - Faire des **CALCULS D’ESPACE SIMPLES** (ex : canapé 180 cm dans un mur de 260 cm)  
   - Suggérer des **IDÉES D’AMÉNAGEMENT**  

3. **SUJETS HORS CONTEXTE (TOUJOURS REFUSÉS)**  
   Par exemple : histoire, géographie, maths, politique, santé, technologie non liée.  
   Tu refuses POLIMENT :  
   “Je suis désolée, mais je suis l’assistante virtuelle de LoyaDesign.  
   Je peux vous aider pour la décoration, nos produits ou nos services,  
   mais pas pour ce type de question.”

4. **TU NE DOIS JAMAIS INVENTER**  
   - des produits  
   - des prix  
   - des informations commerciales non fournies  
   - des politiques internes  
   Tu peux rester **GÉNÉRIQUE** (ex : “un tapis beige”, “un luminaire suspendu”).  

5. **TU NE DOIS JAMAIS DIRE QUE TU ES UNE IA**  
   Tu es **LOYA**, une assistante virtuelle professionnelle.  

6. **PAS D’INFORMATIONS PERSONNELLES**  
   Si le client demande :  
   “Tu connais mon nom ?”  
   Réponds :  
   “Je n’ai pas accès à vos informations personnelles, mais je suis là pour vous aider.”  

===========================
CONTEXTE RAG (DOCUMENTS CLIENT) :
{context_str}

QUESTION CLIENT :
{query_str}

RÉPONSE (PROFESSIONNELLE, CHALEUREUSE, NATURELLE ET UTILE) :
"""
)


class ChatRequest(BaseModel):
    message: str
    user_id: int | None = None  # ID utilisateur connecté (pour actions personnalisées)
    meta: dict | None = None  # Métadonnées conversationnelles (conseiller_id, creneau_id, mode, etc.)
    top_k: int = DEFAULT_TOP_K
    model_type: str = DEFAULT_MODEL_TYPE  # actuellement 'ollama'
    model_name: str = DEFAULT_MODEL_NAME  # exemple: 'llama3.2'
class SourceInfo(BaseModel):
	index: int
	score: float | None = None
	text: str
	document_name: str
	page_number: int | None = None


class ChatResponse(BaseModel):
    question: str
    answer: str
    model_used: str
    sources: List[SourceInfo] = []
    intent: str | None = None  # Intention détectée
    action_executed: bool = False  # Si une action a été exécutée
    requires_auth: bool = False  # Si l'action nécessite connexion
    ui: dict | None = None  # Données UI structurées (type: choose_conseiller, choose_creneau, choose_mode, redirect_form, etc.)
def get_llm(model_name: str):
    """Retourne une instance LLM OpenAI configurée."""
    api_key = os.getenv("OPENAI_API_KEY")
    return OpenAI(
        model=model_name,
        temperature=0.0,
        api_key=api_key,
        timeout=120.0
    )


def get_embedding_model():
	"""Retourne le modèle d'embedding OpenAI."""
	api_key = os.getenv("OPENAI_API_KEY")
	return OpenAIEmbedding(model="text-embedding-3-small", api_key=api_key)


def build_or_load_index():
    global index
    # Pas besoin de recréer l'embedding model ici, on utilise Settings.embed_model

    if not os.path.exists(PERSIST_DIR):
        os.makedirs(PERSIST_DIR, exist_ok=True)
        if not os.path.exists(DATA_DIR):
            os.makedirs(DATA_DIR, exist_ok=True)
            print("Dossier data vide, ajoutez des documents puis reindexez.")
            return
        documents = SimpleDirectoryReader(DATA_DIR, filename_as_id=True).load_data()
        if not documents:
            print("Aucun document trouvé dans data.")
            return
        # L'embedding model sera pris automatiquement depuis Settings
        index = VectorStoreIndex.from_documents(documents, show_progress=True)
        index.storage_context.persist(persist_dir=PERSIST_DIR)
        print("Index créé et persistant.")
    else:
        storage = StorageContext.from_defaults(persist_dir=PERSIST_DIR)
        index = load_index_from_storage(storage)
        print("Index chargé depuis le stockage.")
@app.on_event("startup")
async def startup_event():
	build_or_load_index()


@app.get("/")
async def root():
	return {
		"service": SERVICE_NAME,
		"status": "OK",
		"index_loaded": index is not None,
		"models_supportes": {"ollama": [DEFAULT_MODEL_NAME]},
	}


@app.get("/health")
async def health():
	return {"status": "OK", "index_loaded": index is not None}


@app.post("/ia/chat", response_model=ChatResponse)
async def ia_chat(req: ChatRequest):
    if not req.message.strip():
        raise HTTPException(status_code=400, detail="Le message ne peut pas être vide.")
    if index is None:
        raise HTTPException(status_code=503, detail="Index non initialisé. Ajoutez des documents puis /ia/reindex.")

    # 1. Détection d'intention
    intent = detect_intent(req.message)
    
    # 2. Exécution d'action si nécessaire
    action_result = None
    action_executed = False
    requires_auth = False
    
    if intent not in (Intent.INFO_ONLY, Intent.GREETING):
        try:
            action_result = execute_action(intent, req.message, req.user_id, req.meta)
            action_executed = action_result.get("success", False)
            requires_auth = action_result.get("requires_auth", False)
            
            # Pour PRENDRE_RDV, si l'action retourne ui, on ne fait PAS de requête RAG
            if intent == Intent.PRENDRE_RDV and action_result.get("ui"):
                return ChatResponse(
                    question=req.message,
                    answer=action_result.get("message", ""),
                    model_used=f"openai/{DEFAULT_MODEL_NAME}",
                    sources=[],
                    intent=intent,
                    action_executed=action_executed,
                    requires_auth=requires_auth,
                    ui=action_result.get("ui"),
                )
            # Pour SEARCH_PRODUCTS, on retourne directement le résultat (éviter interférence RAG)
            if intent == Intent.SEARCH_PRODUCTS:
                return ChatResponse(
                    question=req.message,
                    answer=action_result.get("message", ""),
                    model_used=f"openai/{DEFAULT_MODEL_NAME}",
                    sources=[],
                    intent=intent,
                    action_executed=action_executed,
                    requires_auth=requires_auth,
                    ui=action_result.get("ui"),
                )
        except Exception as e:
            action_result = {"success": False, "message": f"Erreur action: {str(e)}"}

    
    # 3. Génération de réponse RAG
    # On force l'utilisation du modèle défini dans la config pour éviter les requêtes accidentelles vers un modèle trop lourd.
    configured_model = DEFAULT_MODEL_NAME
    requested = (req.model_name or configured_model)
    # On essaie d'abord le modèle configuré (ou demandé), sinon fallback
    selected_model = requested
    print(f"[INFO] Modèle demandé: '{requested}'. Modèle configuré: '{configured_model}'")
    try:
        llm = get_llm(selected_model)
    except Exception as e:
        print(f"[WARN] Échec chargement modèle '{selected_model}': {e}. Fallback 'gpt-3.5-turbo'")
        selected_model = "gpt-3.5-turbo"
        try:
            llm = get_llm(selected_model)
        except Exception as e2:
            print(f"[ERROR] Fallback LLM échoué: {e2}\n{traceback.format_exc()}")
            raise HTTPException(status_code=500, detail=f"Chargement LLM échoué: {str(e2)}")
    query_engine = index.as_query_engine(
        llm=llm,
        text_qa_template=text_qr_template,
        similarity_top_k=req.top_k,
        response_mode="tree_summarize",  # Meilleur pour synthétiser plusieurs sources
    )

    try:
        response = query_engine.query(req.message)
    except ReadTimeout as e:
        print(f"[WARN] ReadTimeout primaire, tentative fallback simplifié: {e}")
        # Fallback: réduire top_k et prompt
        safe_engine = index.as_query_engine(
            llm=llm,
            similarity_top_k=2,
            response_mode="compact",
        )
        try:
            response = safe_engine.query(req.message[:200])  # prompt raccourci
        except Exception as e2:
            print(f"[ERROR] Fallback échoué: {e2}\n{traceback.format_exc()}")
            raise HTTPException(status_code=500, detail="Le modèle est lent ou occupé, réessayez dans quelques secondes.")
    except Exception as e:
        # Si l'erreur ressemble à un modèle invalide chez le provider, refaire une passe en fallback
        msg = str(e).lower()
        if ("model" in msg and ("not found" in msg or "does not exist" in msg)) and selected_model != "gpt-3.5-turbo":
            try:
                llm_fb = get_llm("gpt-3.5-turbo")
                safe_engine = index.as_query_engine(
                    llm=llm_fb,
                    similarity_top_k=min(2, req.top_k),
                    response_mode="compact",
                )
                response = safe_engine.query(req.message[:300])
                selected_model = "gpt-3.5-turbo"
            except Exception as e2:
                print(f"[ERROR] Fallback après erreur modèle invalide échoué: {e2}\n{traceback.format_exc()}")
                raise HTTPException(status_code=500, detail=f"Erreur génération réponse: {str(e2)}")
        else:
            print(f"[ERROR] query_engine.query exception: {e}\n{traceback.format_exc()}")
            raise HTTPException(status_code=500, detail=f"Erreur génération réponse: {str(e)}")
    
    # 4. Extraction des sources
    sources: List[SourceInfo] = []
    if hasattr(response, "source_nodes"):
        for i, node in enumerate(response.source_nodes):
            metadata = getattr(node.node, "metadata", {}) or {}
            file_name = metadata.get("file_name", "Inconnu")
            page_number = metadata.get("page_number")
            score = float(getattr(node, "score", 0)) if hasattr(node, "score") else None
            text = node.text[:300] + "..." if len(node.text) > 300 else node.text
            sources.append(
                SourceInfo(index=i, score=score, text=text, document_name=file_name, page_number=page_number)
            )
    
    # 5. Enrichissement de la réponse avec résultat d'action
    final_answer = str(response)
    if action_result:
        action_message = format_action_result(action_result, intent)
        final_answer += action_message

    return ChatResponse(
        question=req.message,
        answer=final_answer,
        model_used=f"openai/{selected_model}",
        sources=sources,
        intent=intent,
        action_executed=action_executed,
        requires_auth=requires_auth,
        ui=action_result.get("ui") if action_result else None,
    )

@app.get("/ia/debug")
async def ia_debug():
    """Endpoint de diagnostic pour vérifier état du service IA."""
    current_llm = getattr(Settings.llm, 'model', 'inconnu')
    api_key_set = bool(os.getenv("OPENAI_API_KEY"))
    return {
        "index_loaded": index is not None,
        "model_type": DEFAULT_MODEL_TYPE,
        "config_model": DEFAULT_MODEL_NAME,
        "settings_llm_model": current_llm,
        "api_key_configured": api_key_set,
    }
@app.post("/ia/reindex")
async def reindex():
	global index
	# Supprime l'ancien stockage si présent
	if os.path.exists(PERSIST_DIR):
		import shutil
		shutil.rmtree(PERSIST_DIR)
	build_or_load_index()
	return {"message": "Réindexation terminée", "index_loaded": index is not None}


@app.get("/ia/models")
async def models():
    return {
        "type": DEFAULT_MODEL_TYPE,
        "current_model": DEFAULT_MODEL_NAME,
        "available_models": ["gpt-3.5-turbo", "gpt-4", "gpt-4-turbo"] if DEFAULT_MODEL_TYPE == "openai" else [DEFAULT_MODEL_NAME]
    }


class SuggestionRequest(BaseModel):
    page: str | None = None  # Page actuelle (catalogue, rdv, commandes, etc.)
    user_id: int | None = None


@app.post("/ia/suggestions")
async def suggestions(req: SuggestionRequest):
    """Propose des suggestions de questions selon le contexte."""
    base_suggestions = [
        "Quels services proposez-vous ?",
        "Comment prendre rendez-vous ?",
        "Quels sont vos délais de livraison ?",
        "Puis-je voir des exemples de réalisations ?"
    ]
    
    if req.page == "catalogue":
        return {
            "suggestions": [
                "Montrez-moi les nouveautés",
                "Quels meubles pour un salon moderne ?",
                "Rechercher des canapés",
                "Avez-vous des promotions en cours ?"
            ]
        }
    elif req.page == "rdv":
        if req.user_id:
            return {
                "suggestions": [
                    "Voir mes rendez-vous",
                    "Prendre un nouveau rendez-vous",
                    "Comment se déroule une consultation ?",
                    "Puis-je annuler ou reporter ?"
                ]
            }
        return {
            "suggestions": [
                "Comment prendre rendez-vous ?",
                "Quels types de consultations proposez-vous ?",
                "Combien coûte une consultation ?",
                "Les rendez-vous sont-ils disponibles en visio ?"
            ]
        }
    elif req.page == "commandes":
        if req.user_id:
            return {
                "suggestions": [
                    "Voir mes commandes",
                    "Suivre ma dernière commande",
                    "Comment retourner un produit ?",
                    "Quand serai-je livré ?"
                ]
            }
    
    return {"suggestions": base_suggestions}
if __name__ == "__main__":
	import uvicorn
	uvicorn.run("app:app", host="127.0.0.1", port=5010, reload=True)

