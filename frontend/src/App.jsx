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

  /* ---------------- UPDATE STATS ---------------- */
  const updateStats = (sentimentValue) => {
    const sentiment =
      sentimentValue?.toLowerCase();

    if (
      sentiment &&
      stats[sentiment] !== undefined
    ) {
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
  };

  /* ---------------- ANALYZE ---------------- */
  const analyzeSentiment = async (
    customText = null,
    customUrl = null
  ) => {
    const finalText = customText || text;
    const finalUrl = customUrl || url;

    if (!finalText && !finalUrl) {
      return alert("Enter text or URL");
    }

    setLoading(true);

    try {
      const res = await axios.post(
        `${BASE_URL}/analyze`,
        {
          text: finalText,
          url: finalUrl
        }
      );

      const data = res.data.data;

      setResult(data);

      updateStats(
        data.sentiment.final_sentiment
      );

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
        (res, index) => {

          const data = res.data.data;

          updateStats(
            data.sentiment.final_sentiment
          );

          return {
            ...data,
            title:
              selectedNews[index].title
          };
        }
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

    const normalized =
      label?.toLowerCase();

    let style =
      "bg-gray-500 text-white";

    if (
      normalized?.includes("positive")
    ) {
      style =
        "bg-green-500 text-white";
    }
    else if (
      normalized?.includes("negative")
    ) {
      style =
        "bg-red-500 text-white";
    }
    else if (
      normalized?.includes("neutral")
    ) {
      style =
        "bg-yellow-500 text-white";
    }
    else if (
      normalized?.includes("real")
    ) {
      style =
        "bg-blue-500 text-white";
    }
    else if (
      normalized?.includes("fake") ||
      normalized?.includes("suspicious")
    ) {
      style =
        "bg-red-600 text-white";
    }

    return (
      <span
        className={`px-3 py-1 rounded-full text-xs font-bold ${style}`}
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
              rows={6}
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
              onClick={() =>
                analyzeSentiment()
              }
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg"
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

              <div className="space-y-4">

                <div className="grid md:grid-cols-2 gap-4">

                  <div className="p-4 rounded-lg bg-slate-100 dark:bg-slate-800">
                    <p className="mb-2 font-semibold">
                      Sentiment
                    </p>

                    <StatusBadge
                      label={
                        result.sentiment
                          .final_sentiment
                      }
                    />

                    <p className="mt-3 text-sm">
                      Confidence:
                      {" "}
                      <span className="font-bold">
                        {(
                          result.sentiment
                            .bert_confidence * 100
                        ).toFixed(2)}
                        %
                      </span>
                    </p>

                    <p className="mt-1 text-sm">
                      Vader Score:
                      {" "}
                      <span className="font-bold">
                        {
                          result.sentiment
                            .vader_compound_score
                        }
                      </span>
                    </p>
                  </div>

                  <div className="p-4 rounded-lg bg-slate-100 dark:bg-slate-800">
                    <p className="mb-2 font-semibold">
                      Fake News Detection
                    </p>

                    <StatusBadge
                      label={
                        result.fake_news.label
                      }
                    />

                    <p className="mt-3 text-sm">
                      Confidence:
                      {" "}
                      <span className="font-bold">
                        {
                          result.fake_news
                            .confidence
                        }
                        %
                      </span>
                    </p>
                  </div>

                </div>

                <div className="p-4 rounded-lg bg-slate-100 dark:bg-slate-800">
                  <p className="font-semibold mb-2">
                    AI Summary
                  </p>

                  <p className="text-sm leading-6">
                    {result.summary}
                  </p>
                </div>

              </div>
            </div>
          )}

          {/* CHARTS */}
         {/* CHARTS + ANALYTICS */}
<div className="space-y-6">

  {/* ANALYTICS DASHBOARD */}
  <div className="grid md:grid-cols-4 gap-4">

    <div className="bg-blue-600 text-white p-5 rounded-xl shadow">
      <p className="text-sm opacity-80">
        Total Articles
      </p>

      <h1 className="text-3xl font-bold mt-2">
        {history.length}
      </h1>
    </div>

    <div className="bg-green-600 text-white p-5 rounded-xl shadow">
      <p className="text-sm opacity-80">
        Positive
      </p>

      <h1 className="text-3xl font-bold mt-2">
        {stats.positive}
      </h1>
    </div>

    <div className="bg-red-600 text-white p-5 rounded-xl shadow">
      <p className="text-sm opacity-80">
        Negative
      </p>

      <h1 className="text-3xl font-bold mt-2">
        {stats.negative}
      </h1>
    </div>

    <div className="bg-yellow-500 text-white p-5 rounded-xl shadow">
      <p className="text-sm opacity-80">
        Neutral
      </p>

      <h1 className="text-3xl font-bold mt-2">
        {stats.neutral}
      </h1>
    </div>

  </div>

  {/* CHARTS */}
  <div className="grid md:grid-cols-2 gap-6">

    {/* PIE CHART */}
    <div className="bg-white dark:bg-slate-900 p-5 rounded-xl shadow">

      <h2 className="font-bold text-lg mb-4">
        Sentiment Distribution
      </h2>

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

      {/* PIE DESCRIPTION */}
      <div className="mt-6 space-y-3 text-sm">

        <div className="flex justify-between">
          <span>
            Positive Articles
          </span>

          <span className="font-bold text-green-500">
            {stats.positive}
          </span>
        </div>

        <div className="flex justify-between">
          <span>
            Negative Articles
          </span>

          <span className="font-bold text-red-500">
            {stats.negative}
          </span>
        </div>

        <div className="flex justify-between">
          <span>
            Neutral Articles
          </span>

          <span className="font-bold text-yellow-500">
            {stats.neutral}
          </span>
        </div>

        <div className="pt-3 border-t border-gray-300 dark:border-slate-700">

          <p className="text-blue-500 font-semibold">

            {
              stats.positive >
              stats.negative

              ? "Most analyzed news articles show a positive sentiment trend."

              : stats.negative >
                stats.positive

              ? "Negative news trend is currently dominant."

              : "Overall news sentiment appears balanced."
            }

          </p>

        </div>

      </div>

    </div>

    {/* LINE CHART */}
    <div className="bg-white dark:bg-slate-900 p-5 rounded-xl shadow">

      <h2 className="font-bold text-lg mb-4">
        Sentiment Trend Analysis
      </h2>

      <Line
        data={{
          labels: trend.map(
            (_, i) => `News ${i + 1}`
          ),

          datasets: [
            {
              label: "Sentiment Trend",

              data: trend.map((t) =>
                t === "positive"
                  ? 1
                  : t === "negative"
                  ? -1
                  : 0
              ),

              borderColor: "#3b82f6",
              backgroundColor:
                "rgba(59,130,246,0.2)",

              tension: 0.4,
              fill: true
            }
          ]
        }}

        options={{
          responsive: true,

          scales: {
            y: {
              min: -1,
              max: 1,

              ticks: {
                callback: function (value) {

                  if (value === 1)
                    return "Positive";

                  if (value === 0)
                    return "Neutral";

                  if (value === -1)
                    return "Negative";

                  return value;
                }
              }
            }
          }
        }}
      />

      {/* LINE GRAPH DESCRIPTION */}
      <div className="mt-6 space-y-3 text-sm">

        <div className="flex justify-between">
          <span>
            Total Trend Points
          </span>

          <span className="font-bold">
            {trend.length}
          </span>
        </div>

        <div className="flex justify-between">
          <span>
            Latest Sentiment
          </span>

          <span className="font-bold text-blue-500 capitalize">
            {trend[trend.length - 1] || "N/A"}
          </span>
        </div>

        <div className="pt-3 border-t border-gray-300 dark:border-slate-700">

          <p className="text-purple-500 font-semibold">

            {
              trend.filter(
                (t) => t === "positive"
              ).length >

              trend.filter(
                (t) => t === "negative"
              ).length

              ? "The graph indicates an upward positive sentiment trend over time."

              : trend.filter(
                  (t) => t === "negative"
                ).length >

                trend.filter(
                  (t) => t === "positive"
                ).length

              ? "The graph indicates increasing negative sentiment in analyzed news."

              : "The graph indicates a relatively balanced news sentiment trend."
            }

          </p>

        </div>

        <div className="bg-slate-100 dark:bg-slate-800 p-3 rounded-lg mt-3">

          <p className="text-xs opacity-80 leading-6">

            The line graph visualizes sentiment movement across analyzed articles.
            Upward movement represents positive sentiment,
            downward movement represents negative sentiment,
            and middle-level points indicate neutral sentiment.

          </p>

        </div>

      </div>

    </div>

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

                        analyzeSentiment(
                          fullText,
                          article.link || article.url
                        );
                      }}
                      className="text-purple-500 font-semibold"
                    >
                      Analyze
                    </button>

                    <button
                      onClick={() =>
                        addToCompare(article)
                      }
                      className="text-blue-500 font-semibold"
                    >
                      Compare
                    </button>

                    <button
                      onClick={() =>
                        saveBookmark(article)
                      }
                      className="text-yellow-500 font-semibold"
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
                      className="text-green-500 flex items-center gap-1 font-semibold"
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
        <div className="fixed bottom-5 right-5 bg-blue-600 text-white p-4 rounded-xl shadow-lg z-50">
          <p className="font-bold">
            {selectedNews.length} selected
          </p>

          <button
            onClick={compareNews}
            className="bg-white text-black px-4 py-2 rounded mt-2 font-semibold"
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

                    <div className="space-y-4">

                      <div>
                        <p className="text-sm mb-1 font-semibold">
                          Sentiment
                        </p>

                        <StatusBadge
                          label={
                            item.sentiment
                              .final_sentiment
                          }
                        />

                        <p className="text-sm mt-2">
                          Confidence:
                          {" "}
                          <span className="font-bold">
                            {(
                              item.sentiment
                                .bert_confidence * 100
                            ).toFixed(2)}
                            %
                          </span>
                        </p>
                      </div>

                      <div>
                        <p className="text-sm mb-1 font-semibold">
                          Fake News Detection
                        </p>

                        <StatusBadge
                          label={
                            item.fake_news.label
                          }
                        />

                        <p className="text-sm mt-2">
                          Confidence:
                          {" "}
                          <span className="font-bold">
                            {
                              item.fake_news
                                .confidence
                            }
                            %
                          </span>
                        </p>
                      </div>

                      <div>
                        <p className="text-sm mb-1 font-semibold">
                          Summary
                        </p>

                        <p className="text-sm opacity-80 leading-6">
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