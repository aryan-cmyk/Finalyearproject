from models.model_loader import bert_pipeline, vader
from utils.text_preprocessing import clean_text

def analyze_sentiment(text):
    cleaned_text = clean_text(text)

    bert_result = bert_pipeline(cleaned_text)[0]
    vader_result = vader.polarity_scores(cleaned_text)

    if bert_result['score'] >= 0.75:
        final_label = bert_result['label']
    else:
        if vader_result['compound'] >= 0.05:
            final_label = "POSITIVE"
        elif vader_result['compound'] <= -0.05:
            final_label = "NEGATIVE"
        else:
            final_label = "NEUTRAL"

    return {
        "final_sentiment": final_label,
        "bert_score": bert_result,
        "vader_score": vader_result
    }
