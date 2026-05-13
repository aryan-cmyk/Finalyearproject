import pandas as pd
import pickle
import re
import nltk

from nltk.corpus import stopwords
from nltk.stem import WordNetLemmatizer

from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix
)

# -----------------------------
# DOWNLOAD NLTK DATA
# -----------------------------
nltk.download("stopwords")
nltk.download("wordnet")

# -----------------------------
# NLP TOOLS
# -----------------------------
stop_words = set(stopwords.words("english"))
lemmatizer = WordNetLemmatizer()

# -----------------------------
# TEXT CLEANING
# -----------------------------
def clean_text(text):

    text = str(text).lower()

    # remove urls
    text = re.sub(r"http\S+", " ", text)

    # remove html
    text = re.sub(r"<.*?>", " ", text)

    # remove special chars
    text = re.sub(r"[^a-zA-Z\s]", " ", text)

    # remove extra spaces
    text = re.sub(r"\s+", " ", text).strip()

    # tokenize
    words = text.split()

    # remove stopwords + lemmatize
    cleaned_words = []

    for word in words:

        if word not in stop_words and len(word) > 2:

            lemma = lemmatizer.lemmatize(word)

            cleaned_words.append(lemma)

    return " ".join(cleaned_words)

# -----------------------------
# LOAD DATASETS
# -----------------------------
fake_df = pd.read_csv("Fake.csv")
true_df = pd.read_csv("True.csv")

# -----------------------------
# LABELS
# -----------------------------
fake_df["label"] = 0
true_df["label"] = 1

# -----------------------------
# COMBINE
# -----------------------------
df = pd.concat(
    [fake_df, true_df],
    ignore_index=True
)

# -----------------------------
# SHUFFLE
# -----------------------------
df = df.sample(
    frac=1,
    random_state=42
).reset_index(drop=True)

# -----------------------------
# CREATE CONTENT
# -----------------------------
df["content"] = (
    df["title"].fillna("") + " " +
    df["text"].fillna("")
)

# -----------------------------
# CLEAN CONTENT
# -----------------------------
print("Cleaning dataset...")

df["content"] = df["content"].apply(clean_text)

# remove empty rows
df = df[df["content"].str.strip() != ""]

# -----------------------------
# FEATURES + LABELS
# -----------------------------
X = df["content"]
y = df["label"]

# -----------------------------
# TF-IDF VECTORIZER
# -----------------------------
vectorizer = TfidfVectorizer(
    max_features=30000,
    ngram_range=(1, 2),
    stop_words="english",
    min_df=2,
    max_df=0.8
)

X_vectorized = vectorizer.fit_transform(X)

# -----------------------------
# TRAIN TEST SPLIT
# -----------------------------
X_train, X_test, y_train, y_test = train_test_split(
    X_vectorized,
    y,
    test_size=0.2,
    random_state=42,
    stratify=y
)

# -----------------------------
# MODEL
# -----------------------------
model = LogisticRegression(
    max_iter=5000,
    C=2.0,
    solver="liblinear"
)

print("Training model...")

model.fit(X_train, y_train)

# -----------------------------
# EVALUATION
# -----------------------------
predictions = model.predict(X_test)

accuracy = accuracy_score(
    y_test,
    predictions
)

print("\nAccuracy:", round(accuracy * 100, 2), "%")

print("\nClassification Report:\n")
print(
    classification_report(
        y_test,
        predictions
    )
)

print("\nConfusion Matrix:\n")
print(
    confusion_matrix(
        y_test,
        predictions
    )
)

# -----------------------------
# SAVE MODEL
# -----------------------------
pickle.dump(
    model,
    open(
        "../backend/models/fake_news_model.pkl",
        "wb"
    )
)

pickle.dump(
    vectorizer,
    open(
        "../backend/models/vectorizer.pkl",
        "wb"
    )
)

print("\nModel trained successfully!")
print("Files saved in backend/models/")