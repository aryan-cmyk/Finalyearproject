import nltk
import re
from nltk.sentiment import SentimentIntensityAnalyzer
from transformers import pipeline

nltk.download("vader_lexicon")

sia = SentimentIntensityAnalyzer()

bert_pipeline = pipeline(
    "sentiment-analysis",
    model="distilbert-base-uncased-finetuned-sst-2-english"
)


def clean_text(text):
    text = re.sub(r"http\S+", "", text)
    text = re.sub(r"[^A-Za-z0-9.,!? ]+", "", text)
    return text.strip()


def analyze_single(text):
    cleaned_text = clean_text(text)[:1500]

    # BERT
    bert_result = bert_pipeline(
        cleaned_text,
        truncation=True,
        max_length=512
    )[0]

    bert_label = bert_result["label"]
    bert_score = bert_result["score"]

    # VADER
    vader_result = sia.polarity_scores(cleaned_text)
    vader_score = vader_result["compound"]

    # FINAL DECISION LOGIC
    if bert_label == "POSITIVE" and vader_score > 0.05:
        final_sentiment = "POSITIVE"

    elif bert_label == "NEGATIVE" and vader_score < -0.05:
        final_sentiment = "NEGATIVE"

    else:
        final_sentiment = "NEUTRAL"

    return {
        "final_sentiment": final_sentiment,
        "bert_label": bert_label,
        "bert_confidence": bert_score,
        "vader_compound_score": vader_score
    }


def analyze_batch(texts):
    return [analyze_single(text) for text in texts]