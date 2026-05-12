import pandas as pd
import pickle
import re

from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score

# CLEANING
def clean_text(text):
    text = str(text).lower()

    text = re.sub(r"http\S+", "", text)
    text = re.sub(r"<.*?>", "", text)
    text = re.sub(r"[^a-zA-Z\s]", "", text)
    text = re.sub(r"\s+", " ", text)

    return text.strip()

# LOAD
fake_df = pd.read_csv("Fake.csv")
true_df = pd.read_csv("True.csv")

# LABELS
fake_df["label"] = 0
true_df["label"] = 1

# COMBINE
df = pd.concat([fake_df, true_df], ignore_index=True)

# SHUFFLE
df = df.sample(frac=1, random_state=42).reset_index(drop=True)

# CONTENT
df["content"] = (
    df["title"].fillna("") + " " +
    df["text"].fillna("")
)

# CLEAN
df["content"] = df["content"].apply(clean_text)

X = df["content"]
y = df["label"]

# TFIDF
vectorizer = TfidfVectorizer(
    max_features=15000,
    stop_words="english"
)

X_vectorized = vectorizer.fit_transform(X)

# SPLIT
X_train, X_test, y_train, y_test = train_test_split(
    X_vectorized,
    y,
    test_size=0.2,
    random_state=42,
    stratify=y
)

# MODEL
model = LogisticRegression(
    max_iter=2000,
    C=1.5,
    solver="liblinear"
)

model.fit(X_train, y_train)

# EVALUATE
predictions = model.predict(X_test)

accuracy = accuracy_score(y_test, predictions)

print("Accuracy:", round(accuracy * 100, 2), "%")

# SAVE
pickle.dump(
    model,
    open("../backend/models/fake_news_model.pkl", "wb")
)

pickle.dump(
    vectorizer,
    open("../backend/models/vectorizer.pkl", "wb")
)

print("Model trained successfully!")