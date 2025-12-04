from fastapi import FastAPI
from route import router
import uvicorn

def create_app():
    app = FastAPI(title="Service Catalogue - LoyaDesign")

    # Ajouter les routes du catalogue
    app.include_router(router, prefix="/catalogue")

    return app

app = create_app()

if __name__ == "__main__":
    import uvicorn
    print("Service Catalogue prêt !")
    uvicorn.run(app, host="0.0.0.0", port=5002, reload=False)
