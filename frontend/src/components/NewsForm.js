
import React, { useState } from "react";
import { analyzeNews } from "../api";

const NewsForm = ({ setResult }) => {
  const [text, setText] = useState("");
  const [url, setUrl] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    const data = {
      text: text,
      url: url,
    };

    const result = await analyzeNews(data);
    setResult(result);
  };

  return (
    <form onSubmit={handleSubmit}>
      <textarea
        placeholder="Enter news text..."
        value={text}
        onChange={(e) => setText(e.target.value)}
      />

      <input
        type="text"
        placeholder="Paste news URL (optional)"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
      />

      <button type="submit">Analyze</button>
    </form>
  );
};

export default NewsForm;