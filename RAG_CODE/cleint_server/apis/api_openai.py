#import de fastapi pour les erreurs
from fastapi import HTTPException, FastAPI #fastapi pour definir les routes et HTTPException pour la gestion des erreurs
#reponse JSON propre
from fastapi.responses import JSONResponse # utilitaire de reonse JSON
#Middleware CORS ( autorisera notre future fronten react)
from fastapi.middleware.cors import CORSMiddleware # gestion des politiques cross-origin
# charger .env
from dotenv import load_dotenv # charger les variables d'environnement depuis un fichier .env
#Client HTTP asynchrone pour parler au serveur openai
import httpx  # client HTTP asynchrone
from icecream import ic  # outil de debug
import os  # pour acceder aux variables d'environnement

# 1. Charger les variables d'environnement
load_dotenv()

#2 . definifir la cle api openai
openai_api_key = os.getenv("OPENAI_APIA_KEY")
# 3. Initialiser l'application FastAPI
OPENAI_API_BASE = os.getenv("OPENAI_API_BASE_URL", "https://api.openai.com/v1")

# 4. definir le modele openai a utiliser
OPENAI_MODEL = os.getenv("OPENAI_MODEL", "gpt-3.5-turbo")

#5. definir un prompt de base ( le client n'a aucun controle sur le system )
SYSTEM_PROMPT = """You are a helpful assistant
 that helps people find information."""

# 6. creer l'application fastapi
app = FastAPI(title="API OpenAI", version="1.0.0")

#7. activer le CORS ( autoriser le frontend react a parler avec cette api)
app.add_middleware(
    CORSMiddleware, #activer le middleware CORS
    allow_origins=["*"],  # P(dev) autoriser toutes les origines
    allow_credentials=True, #autorise les cookies
    allow_methods=["*"], # autoriser toutes les methodes HTTP
    allow_headers=["*"], # autoriser tous les headers
)

#8. definir la route de sante simple
@app.get("/healthz") # route GET /healthz
async def health(): # fonction asynchrone health():

    return {"status": "ok"} # indique que le service est en ligne


#9. definir la route de chat avec openai 
@app.post("/ask ") # route POST /ask
async def ask(dict):
    ic(OPENAI_API_BASE, openai_api_key, OPENAI_MODEL)
    if not OPENAI_API_BASE:
        raise HTTPException(status_code=500, detail="OpenAI API base key or api is not configured.")

    #9.1 recuperer le message du client
    query = (dict.get("query") or "" ).strip() # recuperer le message du client
    if not query:
        raise HTTPException(status_code=400, detail="Query est manquqnt ou vide.")
    
    #9.2 on utilise l'endpoint api/chat/completions de l'api openai
    # structure attendue par openai
    messages = [
        {"role": "system", "content": SYSTEM_PROMPT}, # prompt systeme defini plus haut
        {"role": "user", "content": query} # question du client
    ]   # pas dhistoire - volontairement minimal
    payload = {
        "model": OPENAI_MODEL, # modele openai a utiliser
        "messages": messages, # messages a envoyer
        "stream": True, # activer le streaming
        "temperature": 0.2, # parametre de creativite
    }
     
    # preparer les headers avec la cle api
    headers = {
        "Authorization": f"Bearer {openai_api_key}",
        "Content-Type": "application/json" # corps du format JSON
    }


    #9.3 appeler l'api openai et gerer les erreurs
    try:
        async with httpx.AsyncClient(timeout=120.0) as client: # creer un client http asynchrone
            r = await client.post(
                 OPENAI_API_BASE + "/chat/completions",
                   json=payload, 
                   headers=headers)
                  
    
    except Exception as e:
                raise HTTPException(status_code=500, detail=f"Erreur lors de l'appel à l'API OpenAI: {str(e)}")
    
    #9.4 verifier la reponse de l'api openai
    if r.status_code != 200:
        ic(r.text)
        raise HTTPException(status_code=r.status_code, detail=r.text)
    
    #9.5 extraire le texte de reponse 
    data = r.json()
    ic(data)
    content = data["choices"][0]["message"]["content"]

    #9.6 retourner la reponse au client
    return JSONResponse(content={"answer": content})