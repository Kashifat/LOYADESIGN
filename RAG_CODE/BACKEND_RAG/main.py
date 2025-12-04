import os
import openai
from dotenv import load_dotenv
from llama_index.core import (
    vectorStoreIndex,
    SimpleDirectoryReader,
    load_index_from_storage,
    StorageContext
)

from llama_index.core.prompts import PromptTemplate
from llama_index.llms.openai import OpenAi
from llama_ollama import ollama
from llama_index.embeddings.huggingface import HuggingFaceEmbeddings


load_dotenv()
#CONFIGIRATION DE L'APPICATION FASAPI
app = FastAPI(
    title="API de requete de documents - LoyaDesign",
    description="API pour interroger les documents avec RAG",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

#MODELES DE DONNEES PYDANTIC
class QueryRequest(BaseModel):
    """Modèle de requête pour poser une question."""
    question: str
    top_k: int = 5  # Nombre de passages similaires à récupérer
    model_type: str = "openai"  # Type de modèle à utiliser: 'openai' ou 'ollama'
    model_name: str = "gpt-3.5-turbo"  # Nom du modèle à utiliser

class SourceInfo(BaseModel):
    """Modèle pour les informations sur les sources utilisées dans la réponse."""
    index: int
    score: float = None
    text: str
    document_name: str
    page_number: int = None

class queryResponse(BaseModel):

    """Modèle de réponse pour la réponse à une question."""
    question: str
    answer: str
    model_used: str
    sources: List[SourceInfo] = []




# definir un prompt persornalisé

text_qr_template_str = (
    "Les informations contextuelles ci-dessous proviennent des documents.\n"

    "{context_str}\n"
    "En utilisant UNIQUEMENT les informations contextuelles ci-dessous et \n"
    "sans utiliser des connaissances anterieures, repondez a la question suivante :\n"

    "Si vous ne trouvez pas la reponse dans le contexte fourni, repondez 'Je ne trouve"
    " pas cette information dans nos documents'.\n"
    "Ne tentez pas de deviner la reponse.\n"
    "Question: {query_str}\n"
    "Reponse:"
)   

text_qr_template = PromptTemplate(text_qr_template_str)


#FONCTION POUR CREER LE LLM SELON LE CHOIX DE L'UTILISATEUR
def get_llm(model_type: str, model_name: str):
 """Cree et retourner le llm selon le type et le nom du modele

 Args:
    model_type (str): Type de modele ('openai' ou 'ollama')
    model_name (str): Nom du modele a utiliser

 Returns:
    instance du LLM configuré

 """
    if model_type == "openai":
        #configuration pour openai
        llm = OpenAi(
            model=model_name,
              temperature=0.1, 
              max_tokens=2000
        )
        print(f"LLM OpenAI {model_name} cree avec succes.")


    elif model_type == "ollama":
        #configuration pour ollama
        llm = Ollama(
            model=model_name,
            base_url="http://localhost:11434",
             temperature=0., 
             request_timeout=120.0
          )
        print(f"LLM Ollama {model_name} cree avec succes.")

    else:

        raise ValueError(f"Type de modele inconnu: {model_type}")
 
    return llm


def get_embedding_model(model_type: str):
    """Cree et retourne le modele d'embedding selon le type choisi

    Args:
        model_type: Type de modele "openai" ou "ollama"

    Returns:
        instance du modele d'embedding configure
    """
    if model_type == "openai":
        #utiliser les embeddings openai
        embedding_model = OpenAIEmbeddings(
            model="text-embedding-3-small",
            embed_batch_size=100
        )
        print("Modele d'embedding OpenAI configuerer avec succes.")


    elif model_type == "ollama":
        #utiliser les embeddings ollama
        embedding_model = HuggingFaceEmbeddings(
            model_name="BAAI/bge-small-en-v1.5" #modele grauit et performant
        )
        print("Modele d'embedding Ollama configuerer avec succes.")

    
    return embedding_model


# INITIALISATION DE L,INDEX AU DEMARRAGE DE L'APPLICATION
PERSIST_DIR = "./storage"
index = None

@app.on_event("startup")
async def startup_event():
    global index

    print(" demarrage de l'application et initialisation de l'index...")

    emdedding_model = get_embedding_model("openai")  # par defaut openai
  

if not os.path.exists(PERSIST_DIR):
    #si le repertoire n'existe pas, cree les indices pour la premiere fois
    print("Creation des indices a partir des documents...")
    if not os.path.exists("./data"):
        os.makedirs("./data")
        print("Le dossier ./data n'existe pas. Veuillez ajouter des documents" \
        " dans ce dossier et redemarrer l'application.")
        return
    
    #Charger les documents depuis le dossier data 

    documents = SimpleDirectoryReader(
        "./data",
         filename_as_id=True # utilise le nom de fichier comme ID de document
           ).load_data()
    
    if len(documents) == 0:
        print("Aucun document trouve dans le dossier ./data.")
        return
    


    # cree lindex vectoriel a partir des documents
    index = vectorStoreIndex.from_documents(
        documents,
        embedding_model=emdedding_model,
        show_progress=True,
        verbose=True
        )
    #sauvegarder l'index dans le stockage persistant
    index.storage_context.persist(persist_dir=PERSIST_DIR)
    print(f"Index cree et sauvegarde dans {PERSIST_DIR}")


else:
    #si le repertoire existe, charger l'index depuis le stockage persistant
    print("Chargement de l'index depuis le stockage persistant...")
    storage_context = StorageContext.from_defaults(
        persist_dir=PERSIST_DIR)

    #challger l'index
    index = load_index_from_storage(
        storage_context,
        embedding_model=emdedding_model # reutiliser le meme modele d'embedding
        )
    
    print("Index charge avec succes")

print("Application demarree avec succes.")

#ENDPOINTS DE L'API FASTAPIÈ

@app.get("/")
async def root():
    """Endpoint racine pour verifier que l'API
      est en ligne."""

    return{
        "message": "API de requete de documents",
        "status": "En ligne",
        "models_supportes": {
            "openai": ["gpt-3.5-turbo", "gpt-4o-mini"],
            "ollama": ["llama2", "llama3.2"]
        }
    }

@app.get("/health")
async def health_check():
    """Endpoint pour verifier la sante de l'API."""
    return {
        "status": "OK",
        "index_loaded": index is not None
        
        }


@app.post("/query", response_model=queryResponse)
async def query_documents(request: QueryRequest):
    """Endpoint pour poser une question et obtenir
      une reponse basee sur les documents.
      
    Args:
        request (QueryRequest): Requete contenant la question,

    returns:
        queryResponse: Reponse contenant la reponse et les sources utilisees.  
      """

    if index is None:
        raise HTTPException(
            status_code=503,
              detail="le moteur de requete" \
              " n'est pas initialise.")

    #creer le llm selon le choix de l'utilisateur
   if not request.question.strip():
        raise HTTPException(
            status_code=400,
            detail="La question ne peut pas etre vide."
        )
    try:
    # cree le llm selon le choix de l'utilisateur
        llm = get_llm(request.model_type, request.model_name)

        #cree le query engine avec le llm et le prompt personnalise
        #ici : configuration directe dans as_query_engine

        query_engine = index.as_query_engine(
            llm=llm,
            text_qa_template=text_qr_template,
            similarity_top_k=request.top_k,
            reponse_mode="compact" # reponse concise
        )

        print(f"Question recue: {request.question}")
        print(f"Utilisation du modele {request.model_type}/{request.model_name}")

        # executer la requete
        response = query_engine.query(request.question)

        #extraire les sources avec meta donnees
        sources = []
        if hasattr(response, 'source_nodes'):
            for i, node in enumerate(response.source_nodes):
                metadata = node.node.metadata 
                if hasattr(node.node, 'metadata') else {}
                
                #obtenir le nom du document 
                file_name = metadata.get("file_name", "Inconnu")
                #obtenir le numero de page si disponible
                page_number = metadata.get("page_number", None)
                #obtenir le score de similarite
                score = float(node.score) if hasattr(node, 'score') else None
                #obtenir le texte extrait
                text = node.text[:300] + "..." if len(node.text) > 300 else node.text

                sources.append(SourceInfo(
                    index=i,
                    score=score,
                    text=text,
                    document_name=file_name,
                    page_number=page_number
                ))


        print(f"Reponse generee avec : {len(sources)} sources utilisees.")
        return queryResponse(
            question=request.question,
            answer=str(response),
            model_used=f"{request.model_type}/{request.model_name}",
            sources=sources
        )
     except Exception as e:
        print(f"Erreur lors du traitement de la requete: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Erreur interne du serveur: {str(e)}"
        
@app.post("/re_index")
async def reindex_documents():
    """Endpoint pour reindexer les documents dans le dossier ./data."""
    global index

    print("Reindexation des documents en cours...")
    #supprimer l'ancien index
    if not os.path.exists(PERSIST_DIR):
        import shutil
        shutil.rmtree(PERSIST_DIR)
        
        #rechargement des metadonnees"):
        documents = SimpleDirectoryReader(
        "./data",
        file_name_as_id=True # utilise le nom de fichier comme ID de document
           ).load_data()
        

     #cree un nouvel index
     eberedding_model = get_embedding_model("openai")  # par defaut openai
     index = vectorStoreIndex.from_documents(
        documents,
        embedding_model=emdedding_model,
        show_progress=True,
        verbose=True,
        )
        index.storage_context.persist(persist_dir=PERSIST_DIR)
        print("Reindexation terminee avec succes.")
        return {
            "message": "Reindexation terminee avec succes.",
            count: len(documents)
            }

    except Exception as e:
        print(f"Erreur lors de la reindexation: {str(e)}")    
        raise HTTPException(status_code=500, detail = str(e))

@app.get("/models")
async def list_models():
    """Endpoint pour lister les modeles supportes."""
    return {
        "openai": {
            "models": ["gpt-3.5-turbo", "gpt-4o-mini"],
            "requires": " OPENAI_API_KEY environment variable"
        },
        "ollama": {
            "models": ["llama2", "llama3.2"],
            "requires": "Ollama installer totalement (ollama.ai)",
            "installation": "curl -fsSL https://ollama.ai/install.sh | sh",
            "pull_models": "ollama pull llama3.2"
            
        }
    }        
