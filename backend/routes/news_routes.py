import requests
from flask import Blueprint, jsonify
from bs4 import BeautifulSoup

news_bp = Blueprint("news", __name__)

NEWS_SOURCES = [
    "https://rss.cnn.com/rss/edition.rss",
    "https://feeds.bbci.co.uk/news/rss.xml",
    "https://feeds.feedburner.com/ndtvnews-top-stories",
    "https://timesofindia.indiatimes.com/rssfeedstopstories.cms",
    "https://www.hindustantimes.com/feeds/rss/india-news/rssfeed.xml"
]

NEWS_CATEGORIES = {
    "technology": [
        "https://feeds.feedburner.com/TechCrunch/",
    ],
    "sports": [
        "https://timesofindia.indiatimes.com/rssfeeds/4719148.cms",
    ],
    "business": [
        "https://feeds.feedburner.com/ndtvprofit-latest",
    ]
}


def parse_rss(url):
    articles = []

    try:
        response = requests.get(url, timeout=5)
        soup = BeautifulSoup(response.content, "xml")

        items = soup.find_all("item")

        for item in items[:10]:
            articles.append({
                "title": item.title.text if item.title else "No title",
                "link": item.link.text if item.link else "#",
                "source": url
            })

    except Exception as e:
        print(f"Error fetching {url}: {e}")

    return articles


@news_bp.route("/news", methods=["GET"])
def get_news():
    all_articles = []

    for source in NEWS_SOURCES:
        all_articles.extend(parse_rss(source))

    # Remove duplicate titles
    unique_articles = []
    seen_titles = set()

    for article in all_articles:
        if article["title"] not in seen_titles:
            seen_titles.add(article["title"])
            unique_articles.append(article)

    return jsonify({
        "articles": unique_articles[:50]
    })