import joblib
import os

# Load once (important for performance)
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

model_path = os.path.join(BASE_DIR, "../models/fake_model.pkl")
vectorizer_path = os.path.join(BASE_DIR, "../models/vectorizer.pkl")

fake_model = joblib.load(model_path)
vectorizer = joblib.load(vectorizer_path)


def detect_fake_news(text):
    if not text:
        return {"label": "Unknown", "confidence": 0}

    vec = vectorizer.transform([text])
    pred = fake_model.predict(vec)[0]
    prob = fake_model.predict_proba(vec)[0][pred]

    return {
        "label": "Real" if pred == 1 else "Fake",
        "confidence": float(prob)
    }