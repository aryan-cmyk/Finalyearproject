from flask import Blueprint, request, jsonify
from datetime import datetime

from ai_sentiment_project.sentiment import analyze_single, analyze_batch
from ai_sentiment_project.summarizer import generate_summary

from backend.db import collection
from backend.utils.news_extractor import extract_news
from backend.utils.fake_news_model import predict_fake_news

sentiment_bp = Blueprint("sentiment", __name__)


# -----------------------------
# SERIALIZER
# -----------------------------
def serialize(doc):
    if "_id" in doc:
        doc["_id"] = str(doc["_id"])

    if "timestamp" in doc and isinstance(doc["timestamp"], datetime):
        doc["timestamp"] = doc["timestamp"].isoformat()

    return doc


# -----------------------------
# ANALYZE ROUTE
# -----------------------------
@sentiment_bp.route("/analyze", methods=["POST"])
def analyze():
    try:
        data = request.get_json()

        if not data:
            return jsonify({"error": "No input provided"}), 400

        # =========================
        # HANDLE SINGLE TEXT / URL
        # =========================
        if "text" in data or "url" in data:

            text = data.get("text")
            url = data.get("url")

            # Extract article if URL provided
            if url and not text:
                extracted = extract_news(url)

                if not extracted:
                    return jsonify({
                        "error": "Failed to extract article"
                    }), 400

                text = extracted

            if not text:
                return jsonify({
                    "error": "No valid text found"
                }), 400

            # Prevent BERT token overflow
            print("Original Length:", len(text))
            text = text[:1500]
            print("Truncated Length:", len(text))

            # Sentiment Analysis
            sentiment = analyze_single(text)

            # Summary
            summary = generate_summary(text)

            # Fake News Detection
            try:
                fake_result = predict_fake_news(text)
            except Exception as e:
                print("Fake news model error:", e)
                fake_result = {
                    "label": "UNKNOWN",
                    "confidence": 0
                }

            result = {
                "type": "single",
                "text": text[:500],
                "sentiment": {
                    "final_sentiment": sentiment.get("final_sentiment"),
                    "bert_confidence": sentiment.get("bert_confidence"),
                    "vader_compound_score": sentiment.get("vader_compound_score")
                },
                "summary": summary,
                "fake_news": fake_result,
                "timestamp": datetime.now()
            }

            inserted = collection.insert_one(result)
            result["_id"] = inserted.inserted_id

            return jsonify({
                "message": "Saved to DB",
                "data": serialize(result)
            })

        # =========================
        # HANDLE BATCH TEXT INPUT
        # =========================
        elif "texts" in data:
            texts = data["texts"]

            if not texts:
                return jsonify({
                    "error": "Empty batch input"
                }), 400

            sentiments = analyze_batch(texts)
            results = []

            for i, text in enumerate(texts):
                text = text[:1500]

                summary = generate_summary(text)

                try:
                    fake_result = predict_fake_news(text)
                except:
                    fake_result = {
                        "label": "UNKNOWN",
                        "confidence": 0
                    }

                doc = {
                    "type": "batch",
                    "text": text[:500],
                    "sentiment": sentiments[i],
                    "summary": summary,
                    "fake_news": fake_result,
                    "timestamp": datetime.now()
                }

                inserted = collection.insert_one(doc)
                doc["_id"] = inserted.inserted_id
                results.append(serialize(doc))

            return jsonify({
                "message": "Batch analysis completed",
                "results": results
            })

        else:
            return jsonify({
                "error": "Invalid input format"
            }), 400

    except Exception as e:
        print("Analyze route error:", e)
        return jsonify({
            "error": str(e)
        }), 500


# -----------------------------
# HISTORY ROUTE
# -----------------------------
@sentiment_bp.route("/history", methods=["GET"])
def get_history():
    try:
        data = list(
            collection.find()
            .sort("timestamp", -1)
            .limit(20)
        )

        return jsonify([serialize(item) for item in data])

    except Exception as e:
        return jsonify({
            "error": str(e)
        }), 500