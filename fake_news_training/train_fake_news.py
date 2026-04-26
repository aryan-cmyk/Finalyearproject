import pandas as pd
import pickle

from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score

# Load datasets
fake_df = pd.read_csv("fake_news_training/Fake.csv")
true_df = pd.read_csv("fake_news_training/True.csv")

# Add labels
fake_df["label"] = 0   # fake
true_df["label"] = 1   # real

# Combine
df = pd.concat([fake_df, true_df], ignore_index=True)

# Use text column
X = df["text"]
y = df["label"]

# Vectorization
vectorizer = TfidfVectorizer(max_features=5000)
X_vectorized = vectorizer.fit_transform(X)

# Train test split
X_train, X_test, y_train, y_test = train_test_split(
    X_vectorized,
    y,
    test_size=0.2,
    random_state=42
)

# Train model
model = LogisticRegression()
model.fit(X_train, y_train)

# Accuracy
predictions = model.predict(X_test)
print("Accuracy:", accuracy_score(y_test, predictions))

# Save model
pickle.dump(model, open("backend/models/fake_news_model.pkl", "wb"))
pickle.dump(vectorizer, open("backend/models/vectorizer.pkl", "wb"))

print("Fake news model trained successfully!")