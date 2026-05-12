from transformers import pipeline
from nltk.sentiment.vader import SentimentIntensityAnalyzer
import joblib

model = joblib.load("backend/models/fake_news_model.pkl")
vectorizer = joblib.load("backend/models/vectorizer.pkl")




bert_pipeline = pipeline(
    "sentiment-analysis",
    model="distilbert-base-uncased-finetuned-sst-2-english"
)

vader = SentimentIntensityAnalyzer()
