import pickle

model = pickle.load(open("backend/models/fake_news_model.pkl", "rb"))
vectorizer = pickle.load(open("backend/models/vectorizer.pkl", "rb"))

def predict_fake_news(text):
    transformed = vectorizer.transform([text])
    prediction = model.predict(transformed)[0]
    probability = model.predict_proba(transformed)[0].max()

    label = "FAKE" if prediction == 0 else "REAL"

    return {
        "label": label,
        "confidence": float(probability)
    }