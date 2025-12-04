import time
from langchain_openai import ChatOpenAI
from dotenv import load_dotenv



load_dotenv()


# creation du model openai

chat = ChatOpenAI(
    model="gpt-3.5-turbo",
    streaming=True)

# Definir un prompte de base
PROMPT = chat.create_prompt_template.from_messages([
    ("system", '''You are a helpful assistant that helps people find information.''')])

#envoi des messages au model openai
reponse = PROMPT.format_messages()
# Affichage des réponses en streaming
for text in reponse:
    print(text.content, end='', flush=True  )
    time.sleep(0.05)  # Simule un délai pour l'effet de streaming   cl