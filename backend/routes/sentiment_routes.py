from flask import Blueprint, request, jsonify
from datetime import datetime
from functools import lru_cache
import warnings

warnings.filterwarnings("ignore")

from ai_sentiment_project.sentiment import (
    analyze_single,
    analyze_batch
)

from ai_sentiment_project.summarizer import (
    generate_summary
)

from backend.db import collection
from backend.utils.news_extractor import extract_news
from backend.utils.fake_news_model import predict_fake_news

sentiment_bp = Blueprint(
    "sentiment",
    __name__
)


# -----------------------------
# SERIALIZER
# -----------------------------
def serialize(doc):

    if "_id" in doc:
        doc["_id"] = str(doc["_id"])

    if (
        "timestamp" in doc and
        isinstance(doc["timestamp"], datetime)
    ):
        doc["timestamp"] = (
            doc["timestamp"].isoformat()
        )

    return doc


# -----------------------------
# CACHE FUNCTIONS
# -----------------------------
@lru_cache(maxsize=100)
def cached_summary(text):

    return generate_summary(text)


@lru_cache(maxsize=100)
def cached_sentiment(text):

    return analyze_single(text)


# -----------------------------
# ANALYZE ROUTE
# -----------------------------
@sentiment_bp.route(
    "/analyze",
    methods=["POST"]
)
def analyze():

    try:

        data = request.get_json()

        if not data:
            return jsonify({
                "error": "No input provided"
            }), 400

        # ====================================
        # SINGLE TEXT / URL ANALYSIS
        # ====================================
        if "text" in data or "url" in data:

            text = data.get("text", "")
            url = data.get("url", "")

            # --------------------------------
            # EXTRACT FULL ARTICLE FROM URL
            # --------------------------------
            if url:

                print("Extracting article from URL...")

                extracted = extract_news(url)

                if (
                    extracted and
                    len(extracted) > 200
                ):

                    print(
                        "Using extracted article text"
                    )

                    text = extracted

                else:

                    print(
                        "Using frontend fallback text"
                    )

            # --------------------------------
            # VALIDATION
            # --------------------------------
            if not text:

                return jsonify({
                    "error": "No valid text found"
                }), 400

            # --------------------------------
            # LIMIT TEXT SIZE
            # --------------------------------
            text = text[:700]

            # --------------------------------
            # SENTIMENT ANALYSIS
            # --------------------------------
            sentiment = cached_sentiment(text)

            # --------------------------------
            # SUMMARY
            # --------------------------------
            summary = cached_summary(text)

            # --------------------------------
            # FAKE NEWS DETECTION
            # --------------------------------
            try:

                fake_result = predict_fake_news(
                    text
                )

            except Exception as e:

                print(
                    "Fake News Model Error:",
                    e
                )

                fake_result = {
                    "label": "UNKNOWN",
                    "confidence": 0
                }

            # --------------------------------
            # FINAL RESULT
            # --------------------------------
            result = {

                "type": "single",

                "text": text[:300],

                "sentiment": {

                    "final_sentiment":
                        sentiment.get(
                            "final_sentiment"
                        ),

                    "bert_confidence":
                        sentiment.get(
                            "bert_confidence"
                        ),

                    "vader_compound_score":
                        sentiment.get(
                            "vader_compound_score"
                        )
                },

                "summary": summary,

                "fake_news": fake_result,

                "timestamp": datetime.now()
            }

            # --------------------------------
            # SAVE TO DATABASE
            # --------------------------------
            inserted = collection.insert_one(
                result
            )

            result["_id"] = (
                inserted.inserted_id
            )

            return jsonify({

                "message":
                    "Saved to DB",

                "data":
                    serialize(result)

            })

        # ====================================
        # BATCH ANALYSIS
        # ====================================
        elif "texts" in data:

            texts = data["texts"][:5]

            sentiments = analyze_batch(
                texts
            )

            results = []

            for i, text in enumerate(texts):

                text = text[:700]

                summary = cached_summary(
                    text
                )

                try:

                    fake_result = (
                        predict_fake_news(text)
                    )

                except Exception:

                    fake_result = {
                        "label": "UNKNOWN",
                        "confidence": 0
                    }

                doc = {

                    "type": "batch",

                    "text": text[:300],

                    "sentiment":
                        sentiments[i],

                    "summary":
                        summary,

                    "fake_news":
                        fake_result,

                    "timestamp":
                        datetime.now()
                }

                inserted = collection.insert_one(
                    doc
                )

                doc["_id"] = (
                    inserted.inserted_id
                )

                results.append(
                    serialize(doc)
                )

            return jsonify({

                "message":
                    "Batch analysis completed",

                "results":
                    results
            })

        # ====================================
        # INVALID INPUT
        # ====================================
        else:

            return jsonify({
                "error":
                    "Invalid input format"
            }), 400

    # ========================================
    # GLOBAL ERROR HANDLER
    # ========================================
    except Exception as e:

        print("Analyze Route Error:", e)

        return jsonify({
            "error": str(e)
        }), 500


# -----------------------------
# HISTORY ROUTE
# -----------------------------
@sentiment_bp.route(
    "/history",
    methods=["GET"]
)
def get_history():

    try:

        data = list(
            collection.find()
            .sort("timestamp", -1)
            .limit(20)
        )

        return jsonify([
            serialize(item)
            for item in data
        ])

    except Exception as e:

        return jsonify({
            "error": str(e)
        }), 500