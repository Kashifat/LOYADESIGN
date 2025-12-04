from fastapi import FastAPI
from route import router

def create_app():
    app = FastAPI(title="Service Commande - LoyaDesign")
    app.include_router(router, prefix="/commandes")
    return app

app = create_app()

if __name__ == "__main__":
    import uvicorn
    print("Service Commande prêt !")
    uvicorn.run("app:app", host="0.0.0.0", port=5003, reload=True)
