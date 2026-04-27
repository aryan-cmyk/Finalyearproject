const BASE_URL = "https://your-backend-name.onrender.com";

export const analyzeNews = async (data) => {
  const response = await fetch(`${BASE_URL}/analyze`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  return response.json();
};