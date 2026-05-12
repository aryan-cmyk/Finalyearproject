from flask import Flask
from flask_cors import CORS
from backend.routes.sentiment_routes import sentiment_bp
from backend.routes.news_routes import news_bp
from backend.routes.bookmark_routes import bookmark_bp


def create_app():
    app = Flask(__name__)
    CORS(app, supports_credentials=True)

    app.register_blueprint(sentiment_bp)
    app.register_blueprint(news_bp)
    app.register_blueprint(bookmark_bp)

    @app.route("/health")
    def health():
        return {"status": "Backend + AI running"}

    return app

app = create_app()

if __name__ == "__main__":
    app.run(debug=False)
