import pickle
import re

model = pickle.load(
    open("backend/models/fake_news_model.pkl", "rb")
)

vectorizer = pickle.load(
    open("backend/models/vectorizer.pkl", "rb")
)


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
            "label": "UNKNOWN",
            "confidence": 0
        }

    # clean text
    text = clean_text(text)

    # avoid unreliable short predictions
    if len(text.split()) < 15:
        return {
            "label": "UNCERTAIN",
            "confidence": 0
        }

    # limit words safely
    text = " ".join(text.split()[:150])

    transformed = vectorizer.transform([text])

    probs = model.predict_proba(transformed)[0]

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