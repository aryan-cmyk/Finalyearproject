from flask import Blueprint, request, jsonify

bookmark_bp = Blueprint("bookmark", __name__)

bookmarked_articles = []

@bookmark_bp.route("/bookmark", methods=["POST"])
def save_article():
    data = request.json

    article = {
        "title": data.get("title"),
        "link": data.get("link")
    }

    bookmarked_articles.append(article)

    return jsonify({
        "message": "Article bookmarked successfully"
    })


@bookmark_bp.route("/bookmarks", methods=["GET"])
def get_bookmarks():
    return jsonify(bookmarked_articles)