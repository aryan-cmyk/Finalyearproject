import joblib
import os
import re

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

model_path = os.path.join(
    BASE_DIR,
    "../models/fake_news_model.pkl"
)

vectorizer_path = os.path.join(
    BASE_DIR,
    "../models/vectorizer.pkl"
)

fake_model = joblib.load(model_path)
vectorizer = joblib.load(vectorizer_path)


def clean_text(text):

    text = str(text).lower()

    # remove urls
    text = re.sub(r"http\S+", "", text)

    # remove html
    text = re.sub(r"<.*?>", "", text)

    # remove special chars
    text = re.sub(r"[^a-zA-Z\s]", "", text)

    # remove extra spaces
    text = re.sub(r"\s+", " ", text)

    return text.strip()


def predict_fake_news(text):

    if not text:
        return {
            "label": "Unknown",
            "confidence": 0
        }

    text = clean_text(text)

    # avoid unreliable predictions
    if len(text.split()) < 8:
        return {
            "label": "UNCERTAIN",
            "confidence": 0
        }

    # limit length safely
    text = " ".join(text.split()[:150])

    vec = vectorizer.transform([text])

    probs = fake_model.predict_proba(vec)[0]

    fake_prob = float(probs[0])
    real_prob = float(probs[1])

    confidence = max(fake_prob, real_prob)

    if confidence < 0.65:

        label = "UNCERTAIN"

    elif fake_prob > real_prob:

        label = "Likely Fake"

    else:

        label = "Likely Real"

    return {
        "label": label,
        "confidence": round(confidence * 100, 2)
    }