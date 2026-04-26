import React from "react";

const getColor = (sentiment) => {
  if (sentiment === "POSITIVE") return "green";
  if (sentiment === "NEGATIVE") return "red";
  return "gray";
};

const ResultCard = ({ result }) => {
  if (!result) return null;

  return (
    <div style={{ border: "1px solid #ccc", padding: "20px" }}>
      <h2 style={{ color: getColor(result.final_sentiment) }}>
        {result.final_sentiment}
      </h2>

      <p><b>BERT:</b> {result.bert_prediction}</p>
      <p><b>Confidence:</b> {result.bert_confidence}</p>
      <p><b>VADER:</b> {result.vader_prediction}</p>

      <h3>Summary:</h3>
      <p>{result.summary}</p>
    </div>
  );
};

export default ResultCard;