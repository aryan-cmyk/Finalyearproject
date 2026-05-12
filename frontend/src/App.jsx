import { useState, useEffect } from "react";
import axios from "axios";
import { Pie, Line } from "react-chartjs-2";
import {
  Sun,
  Moon,
  Activity,
  Newspaper,
  ExternalLink
} from "lucide-react";
import "chart.js/auto";

export default function App() {
  const BASE_URL =
    import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";

  const [theme, setTheme] = useState("dark");
  const [text, setText] = useState("");
  const [url, setUrl] = useState("");
  const [result, setResult] = useState(null);

  const [news, setNews] = useState([]);
  const [history, setHistory] = useState([]);
  const [selectedNews, setSelectedNews] = useState([]);
  const [comparison, setComparison] = useState([]);
  const [search, setSearch] = useState("");
  const [trend, setTrend] = useState([]);
  const [loading, setLoading] = useState(false);

  const [category, setCategory] = useState("all");
  const [bookmarks, setBookmarks] = useState([]);

  const [stats, setStats] = useState({
    positive: 0,
    negative: 0,
    neutral: 0
  });

  /* ---------------- THEME ---------------- */
  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");

    if (savedTheme) {
      setTheme(savedTheme);
    }
  }, []);

  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }

    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) =>
      prev === "dark" ? "light" : "dark"
    );
  };

  /* ---------------- INITIAL LOAD ---------------- */
  useEffect(() => {
    fetchNews("all");
    fetchHistory();
    fetchBookmarks();
  }, []);

  /* ---------------- FETCH NEWS ---------------- */
  const fetchNews = async (
    selectedCategory = "all"
  ) => {
    try {
      const res = await axios.get(
        `${BASE_URL}/news?category=${selectedCategory}`
      );

      setNews(res.data.articles || []);
    } catch (err) {
      console.error("News fetch failed:", err);
    }
  };

  /* ---------------- FETCH HISTORY ---------------- */
  const fetchHistory = async () => {
    try {
      const res = await axios.get(
        `${BASE_URL}/history`
      );

      setHistory(res.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  /* ---------------- FETCH BOOKMARKS ---------------- */
  const fetchBookmarks = async () => {
    try {
      const res = await axios.get(
        `${BASE_URL}/bookmarks`
      );

      setBookmarks(res.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  /* ---------------- SAVE BOOKMARK ---------------- */
  const saveBookmark = async (article) => {
    try {
      await axios.post(
        `${BASE_URL}/bookmark`,
        {
          title: article.title,
          link: article.link || article.url
        }
      );

      fetchBookmarks();

      alert("Article bookmarked!");
    } catch (err) {
      console.error(err);
    }
  };

  /* ---------------- ANALYZE ---------------- */
  const analyzeSentiment = async () => {
    if (!text && !url) {
      return alert("Enter text or URL");
    }

    setLoading(true);

    try {
      const res = await axios.post(
        `${BASE_URL}/analyze`,
        {
          text,
          url
        }
      );

      const data = res.data.data;

      setResult(data);

      const sentiment =
        data.sentiment.final_sentiment.toLowerCase();

      if (stats[sentiment] !== undefined) {
        setStats((prev) => ({
          ...prev,
          [sentiment]:
            prev[sentiment] + 1
        }));

        setTrend((prev) => [
          ...prev,
          sentiment
        ]);
      }

      fetchHistory();

      setText("");
      setUrl("");
    } catch (err) {
      console.error(err);

      alert("Analysis failed");
    }

    setLoading(false);
  };

  /* ---------------- COMPARE ---------------- */
  const addToCompare = (article) => {
    if (
      !selectedNews.find(
        (item) =>
          item.title === article.title
      )
    ) {
      setSelectedNews((prev) => [
        ...prev,
        article
      ]);
    }
  };

  const compareNews = async () => {

  if (selectedNews.length === 0) {
    return alert(
      "Please select articles to compare"
    );
  }

  setLoading(true);

  try {

    const requests = selectedNews.map(
      (article) => {

        const fullText = `
          ${article.title || ""}
          ${article.description || ""}
          ${article.content || ""}
        `;

        return axios.post(
          `${BASE_URL}/analyze`,
          {
            text: fullText,
            url: article.link || article.url
          }
        );
      }
    );

    const responses =
      await Promise.all(requests);

    const results = responses.map(
      (res, index) => ({
        ...res.data.data,
        title:
          selectedNews[index].title
      })
    );

    setComparison(results);

    window.scrollTo({
      top: document.body.scrollHeight,
      behavior: "smooth"
    });

  } catch (err) {

    console.error(err);

    alert("Comparison failed");
  }

  setLoading(false);
};

  /* ---------------- TRENDING KEYWORDS ---------------- */
  const getTrendingKeywords = () => {
    const words = news
      .flatMap(
        (article) =>
          article.title?.split(" ") || []
      )
      .filter((word) => word.length > 4);

    const frequency = {};

    words.forEach((word) => {
      const cleaned = word
        .toLowerCase()
        .replace(/[^\w]/g, "");

      frequency[cleaned] =
        (frequency[cleaned] || 0) + 1;
    });

    return Object.entries(frequency)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  };

  /* ---------------- FILTER NEWS ---------------- */
  const filteredNews = news.filter((item) =>
    item.title
      ?.toLowerCase()
      .includes(search.toLowerCase())
  );

  /* ---------------- STATUS BADGE ---------------- */
  const StatusBadge = ({ label }) => {
    const styles = {
      positive:
        "bg-green-500 text-white",
      negative:
        "bg-red-500 text-white",
      neutral:
        "bg-yellow-500 text-white",
      real: "bg-blue-500 text-white",
      fake: "bg-red-600 text-white"
    };

    return (
      <span
        className={`px-3 py-1 rounded-full text-xs font-bold ${
          styles[label?.toLowerCase()] ||
          "bg-gray-500 text-white"
        }`}
      >
        {label}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 text-black dark:text-white">

      {/* NAVBAR */}
      <nav className="p-5 flex justify-between items-center bg-white dark:bg-slate-900 shadow-md">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Activity className="text-blue-500" />
          SENTINEWS
        </h1>

        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg bg-gray-200 dark:bg-slate-700"
        >
          {theme === "dark" ? (
            <Sun />
          ) : (
            <Moon />
          )}
        </button>
      </nav>

      <div className="grid lg:grid-cols-3 gap-6 p-6">

        {/* LEFT SECTION */}
        <div className="lg:col-span-2 space-y-6">

          {/* INPUT */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-xl shadow">
            <h2 className="text-xl font-bold mb-4">
              News Analysis
            </h2>

            <textarea
              placeholder="Paste article content..."
              value={text}
              onChange={(e) =>
                setText(e.target.value)
              }
              className="w-full p-3 rounded-lg bg-slate-100 dark:bg-slate-800 mb-4"
            />

            <input
              type="text"
              placeholder="Enter article URL..."
              value={url}
              onChange={(e) =>
                setUrl(e.target.value)
              }
              className="w-full p-3 rounded-lg bg-slate-100 dark:bg-slate-800 mb-4"
            />

            <button
              onClick={analyzeSentiment}
              className="w-full bg-blue-600 text-white py-3 rounded-lg"
            >
              {loading
                ? "Analyzing..."
                : "Run Analysis"}
            </button>
          </div>

          {/* RESULTS */}
          {result && (
            <div className="bg-white dark:bg-slate-900 p-6 rounded-xl shadow">
              <h2 className="text-xl font-bold mb-4">
                Analysis Result
              </h2>

              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <p>Sentiment</p>

                  <StatusBadge
                    label={
                      result.sentiment
                        .final_sentiment
                    }
                  />
                </div>

                <div>
                  <p>Fake News</p>

                  <StatusBadge
                    label={
                      result.fake_news.label
                    }
                  />
                </div>

                <div>
                  <p>Summary</p>

                  <p className="text-sm mt-2">
                    {result.summary}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* CHARTS */}
          <div className="grid md:grid-cols-2 gap-6">

            <div className="bg-white dark:bg-slate-900 p-5 rounded-xl">
              <Pie
                data={{
                  labels: [
                    "Positive",
                    "Negative",
                    "Neutral"
                  ],
                  datasets: [
                    {
                      data: [
                        stats.positive,
                        stats.negative,
                        stats.neutral
                      ],
                      backgroundColor: [
                        "#22c55e",
                        "#ef4444",
                        "#eab308"
                      ]
                    }
                  ]
                }}
              />
            </div>

            <div className="bg-white dark:bg-slate-900 p-5 rounded-xl">
              <Line
                data={{
                  labels: trend.map(
                    (_, i) => i + 1
                  ),
                  datasets: [
                    {
                      label: "Trend",
                      data: trend.map((t) =>
                        t === "positive"
                          ? 1
                          : t === "negative"
                          ? -1
                          : 0
                      ),
                      borderColor:
                        "#3b82f6"
                    }
                  ]
                }}
              />
            </div>

          </div>

          {/* TRENDING */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-xl shadow">
            <h2 className="text-xl font-bold mb-4">
              Trending Keywords
            </h2>

            <div className="flex flex-wrap gap-2">
              {getTrendingKeywords().map(
                ([word, count], index) => (
                  <span
                    key={index}
                    className="bg-purple-600 text-white px-3 py-1 rounded-full"
                  >
                    {word} ({count})
                  </span>
                )
              )}
            </div>
          </div>

          {/* BOOKMARKS */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-xl shadow">
            <h2 className="text-xl font-bold mb-4">
              Saved Articles
            </h2>

            {bookmarks.length > 0 ? (
              bookmarks.map(
                (item, index) => (
                  <div
                    key={index}
                    className="p-3 mb-2 bg-slate-100 dark:bg-slate-800 rounded"
                  >
                    {item.title}
                  </div>
                )
              )
            ) : (
              <p>No bookmarks yet</p>
            )}
          </div>

        </div>

        {/* RIGHT SIDEBAR */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl shadow h-fit">

          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Newspaper />
            Live News Feed
          </h2>

          {/* CATEGORY */}
          <div className="flex gap-2 mb-4 flex-wrap">
            {[
              "all",
              "technology",
              "sports",
              "business"
            ].map((cat) => (
              <button
                key={cat}
                onClick={() => {
                  setCategory(cat);
                  fetchNews(cat);
                }}
                className={`px-3 py-2 rounded ${
                  category === cat
                    ? "bg-blue-600 text-white"
                    : "bg-gray-200 dark:bg-slate-700"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* SEARCH */}
          <input
            type="text"
            placeholder="Search news..."
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
            className="w-full p-3 rounded-lg bg-slate-100 dark:bg-slate-800 mb-4"
          />

          {/* NEWS FEED */}
          <div className="space-y-4 max-h-[500px] overflow-y-auto">
            {filteredNews.map(
              (article, index) => (
                <div
                  key={index}
                  className="p-4 bg-slate-100 dark:bg-slate-800 rounded-lg"
                >
                  <h3 className="font-semibold text-sm mb-3">
                    {article.title}
                  </h3>

                  <div className="flex flex-wrap gap-3">
                  <button
  onClick={() => {

    const fullText = `
      ${article.title || ""}
      ${article.description || ""}
      ${article.content || ""}
    `;

    setText(fullText);

    setUrl(article.link || article.url);

    analyzeSentiment();
  }}
  className="text-purple-500"
>
  Analyze
</button>

                    <button
                      onClick={() =>
                        addToCompare(article)
                      }
                      className="text-blue-500"
                    >
                      Compare
                    </button>

                    <button
                      onClick={() =>
                        saveBookmark(article)
                      }
                      className="text-yellow-500"
                    >
                      Bookmark
                    </button>

                    <a
                      href={
                        article.link ||
                        article.url
                      }
                      target="_blank"
                      rel="noreferrer"
                      className="text-green-500 flex items-center gap-1"
                    >
                      Read
                      <ExternalLink size={14} />
                    </a>

                  </div>
                </div>
              )
            )}
          </div>
        </div>
      </div>

      {/* FLOATING COMPARE */}
      {selectedNews.length > 0 && (
        <div className="fixed bottom-5 right-5 bg-blue-600 text-white p-4 rounded-xl shadow-lg">
          <p>
            {selectedNews.length} selected
          </p>

          <button
            onClick={compareNews}
            className="bg-white text-black px-4 py-2 rounded mt-2"
          >
            Compare News
          </button>
        </div>
      )}

      {/* COMPARISON RESULTS */}
      {comparison.length > 0 && (
        <div className="p-6">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-xl shadow">
            <h2 className="text-2xl font-bold mb-6">
              Comparison Results
            </h2>

            <div className="grid md:grid-cols-2 gap-6">
              {comparison.map(
                (item, index) => (
                  <div
                    key={index}
                    className="p-5 rounded-xl bg-slate-100 dark:bg-slate-800"
                  >
                    <h3 className="font-bold mb-4 text-lg">
                      {item.title}
                    </h3>

                    <div className="space-y-3">

                      <div>
                        <p className="text-sm mb-1">
                          Sentiment
                        </p>

                        <StatusBadge
                          label={
                            item.sentiment
                              .final_sentiment
                          }
                        />
                      </div>

                      <div>
                        <p className="text-sm mb-1">
                          Fake News Detection
                        </p>

                        <StatusBadge
                          label={
                            item.fake_news.label
                          }
                        />
                      </div>

                      <div>
                        <p className="text-sm mb-1">
                          Summary
                        </p>

                        <p className="text-sm opacity-80">
                          {item.summary}
                        </p>
                      </div>

                    </div>
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}