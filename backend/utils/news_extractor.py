import requests
from bs4 import BeautifulSoup
import trafilatura


def extract_news(url):

    try:
        headers = {
            "User-Agent": "Mozilla/5.0"
        }

        response = requests.get(
            url,
            headers=headers,
            timeout=10
        )

        response.encoding = response.apparent_encoding

        print("STATUS:", response.status_code)

        if response.status_code != 200:
            return None

        html = response.text

        soup = BeautifulSoup(html, "html.parser")

        # METHOD 1 → trafilatura
        extracted = trafilatura.extract(html)

        if extracted and len(extracted) > 100:

            print("Trafilatura extracted:", len(extracted))

            title = soup.title.string if soup.title else ""

            full_text = f"{title} {extracted}"

            return full_text

        # METHOD 2 → BeautifulSoup fallback
        paragraphs = soup.find_all("p")

        article_text = " ".join(
            [p.get_text() for p in paragraphs]
        )

        print("BS4 extracted:", len(article_text))

        if len(article_text) > 100:

            title = soup.title.string if soup.title else ""

            full_text = f"{title} {article_text}"

            return full_text

        return None

    except Exception as e:
        print("Extraction Error:", e)
        return None