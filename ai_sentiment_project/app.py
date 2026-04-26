from flask import Flask, request, jsonify
from sentiment import analyze_single, analyze_batch
from config import Config
from logger import logger

app = Flask(__name__)

@app.route("/health", methods=["GET"])
def health_check():
    return jsonify({"status": "AI Sentiment Service Running"})


@app.route("/analyze", methods=["POST"])
def analyze():
    try:
        data = request.get_json()

        if not data or "text" not in data:
            return jsonify({"error": "Text is required"}), 400

        result = analyze_single(data["text"])
        return jsonify(result)

    except Exception as e:
        logger.error(str(e))
        return jsonify({"error": "Internal Server Error"}), 500


@app.route("/analyze-batch", methods=["POST"])
def analyze_batch_route():
    try:
        data = request.get_json()

        if not data or "texts" not in data:
            return jsonify({"error": "Texts list is required"}), 400

        results = analyze_batch(data["texts"])
        return jsonify(results)

    except Exception as e:
        logger.error(str(e))
        return jsonify({"error": "Internal Server Error"}), 500


if __name__ == "__main__":
    app.run(debug=Config.DEBUG, port=Config.PORT)
