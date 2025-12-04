from fastapi import FastAPI
from route import router

def create_app():
    app = FastAPI(title="Service RDV - LoyaDesign")
    app.include_router(router, prefix="/rdv")
    return app

app = create_app()

if __name__ == "__main__":
    import uvicorn
    print("Service RDV prêt !")
    uvicorn.run("app:app", host="0.0.0.0", port=5004, reload=True)
