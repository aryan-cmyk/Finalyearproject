from transformers import pipeline
from nltk.sentiment.vader import SentimentIntensityAnalyzer

bert_pipeline = pipeline(
    "sentiment-analysis",
    model="distilbert-base-uncased-finetuned-sst-2-english"
)

vader = SentimentIntensityAnalyzer()
