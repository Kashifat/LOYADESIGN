from flask import Flask
from route import bp

def create_app():
    app = Flask(__name__)
    app.register_blueprint(bp)
    return app

if __name__ == "__main__":
    app = create_app()
    print("ça marche !") 
    app.run(port=5001, debug=True)