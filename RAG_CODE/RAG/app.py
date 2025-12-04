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

load_dotenv()
# definir un prompt persornalisé

text_qr_template_str = (
    "Les informations contextuelles ci-dessous proviennent des documents.\n"

    "{context_str}\n"
    "En utilisant UNIQUEMENT les informations contextuelles ci-dessous et sans utiliser des connaissances anterieures, repondez a la question suivante :\n"

    "Si vous ne trouvez pas la reponse dans le contexte fourni, repondez 'Je ne trouve pas cette information dans nos documents'.\n"
    "Ne tentez pas de deviner la reponse.\n"
    "Question: {query_str}\n"
    "Reponse:"
)   

text_qr_template = PromptTemplate(text_qr_template_str)

#definir le repertoire ou les indices seront persistes
PERSIST_DIR = "./storage"

#verifier si le storage existe
if os.path.exists(PERSIST_DIR):

    #si le repertoire n'existe pas, cree les indices pour la premiere fois
    print("Creation des indices a partir des documents...")
    #Charger les documents depuis le dossier data 
    documents = SimpleDirectoryReader("./data").load_data()

    # cree lindex vectoriel a partir des documents
    #cet index tranforme les document en vecteurs numeriques pour la recherche
    index = vectorStoreIndex.from_documents(documents)
    #sauvegarder l'index dans le stockage persistant
    index.storage_context.persist(persist_dir=PERSIST_DIR)
    print(f"Index cree et sauvegarde dans {PERSIST_DIR}")
else:
    #si le repertoire existe, charger l'index depuis le stockage persistant
    print("Chargement de l'index depuis le stockage persistant...")
    storage_context = StorageContext.from_defaults(persist_dir=PERSIST_DIR)
    #challger l'index
    index = load_index_from_storage(storage_context)
    print("Index charge avec succes")


# creation du moteur de recherche avce notre prompt personnalise
query_engine = index.as_query_engine(
    text_qa_template=text_qr_template, # utiliser notre prompt personnalise
    similarity_top_k=5) #recupere les 3 passages les plus similaires

#executer une requete de test


# poser une question au moteur de recherche
reponse = query_engine.query("quest ce que Loya Design ?")

# afficher la reponse
print("QUESTION: quest ce que Loya Design ?")

print("Reponse du systeme:")
print(f"REPONSE : \n {reponse}")

#afficher les sources utilisees
if hasattr(reponse, 'source_nodes'):
    print("\nSources utilisees:")
    for node in enumerate(reponse.source_nodes):
        print(f"/n Source {i}:")
        print(f"Score de similarite: {node.score:.4f}") 
        print(f"Extrait {node.text[: 300]}...")

              
