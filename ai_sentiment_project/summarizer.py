from transformers import pipeline

# ✅ Lightweight model (FAST + SMALL)
summarizer = pipeline("summarization", model="sshleifer/distilbart-cnn-12-6")

def generate_summary(text):
    try:
        if len(text) < 100:
            return text

        result = summarizer(
            text[:1000],
            max_length=100,
            min_length=25,
            do_sample=False
        )

        return result[0]['summary_text']

    except Exception:
        return "Summary not available"