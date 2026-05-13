import pickle
import re
import os

# LOAD MODEL
BASE_DIR = os.path.dirname(os.path.dirname(__file__))

model_path = os.path.join(
    BASE_DIR,
    "models",
    "fake_news_model.pkl"
)

vectorizer_path = os.path.join(
    BASE_DIR,
    "models",
    "vectorizer.pkl"
)

model = pickle.load(open(model_path, "rb"))
vectorizer = pickle.load(open(vectorizer_path, "rb"))


# CLEAN TEXT
def clean_text(text):
    text = str(text).lower()

    text = re.sub(r"http\S+", "", text)
    text = re.sub(r"<.*?>", "", text)
    text = re.sub(r"[^a-zA-Z\s]", "", text)
    text = re.sub(r"\s+", " ", text)

    return text.strip()


# PREDICT
def predict_fake_news(text):

    cleaned = clean_text(text)

    vectorized = vectorizer.transform([cleaned])

    prediction = model.predict(vectorized)[0]

    probability = model.predict_proba(vectorized)[0]

    confidence = round(max(probability) * 100, 2)

    # =========================
    # LABEL MAPPING
    # =========================

    if prediction == 1:

        # REAL NEWS

        if confidence >= 90:
            label = "Highly Reliable"

        elif confidence >= 75:
            label = "Likely Real"

        else:
            label = "Possibly Real"

    else:

        # FAKE NEWS

        suspicious_words = [
            "alien",
            "magic",
            "miracle",
            "100%",
            "secret",
            "shocking",
            "conspiracy",
            "gold machine",
            "time travel",
            "ghost",
            "ufo"
        ]

        contains_suspicious = any(
            word in cleaned
            for word in suspicious_words
        )

        if contains_suspicious:

            label = "Likely Fake"

            confidence = max(confidence, 85)

        elif confidence >= 90:
            label = "Fake"

        else:
            label = "Suspicious"

    return {
        "label": label,
        "confidence": confidence
    }