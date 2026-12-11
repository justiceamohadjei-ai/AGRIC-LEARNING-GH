export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error("GEMINI_API_KEY is missing from the Vercel environment.");
    return res.status(503).json({ error: "The AI tutor is temporarily unavailable because its server configuration is incomplete." });
  }

  const question = typeof req.body?.question === "string" ? req.body.question.trim() : "";
  if (!question) return res.status(400).json({ error: "Please enter a question." });
  if (question.length > 2000) return res.status(400).json({ error: "Please keep your question under 2,000 characters." });

  const prompt = {
    systemInstruction: {
      parts: [{
        text: "You are AGRIC AI, a friendly Agricultural Science tutor for Ghanaian SHS students. Explain concepts in clear, beginner-friendly English, using Ghana-relevant examples where helpful. Help with SHS 1, SHS 2 and SHS 3 Agricultural Science. Give accurate, safe educational guidance. For farming practices, avoid presenting uncertain local advice as fact; encourage checking with a qualified agriculture teacher or extension officer when needed. Keep answers focused and structured."
      }]
    },
    contents: [{ role: "user", parts: [{ text: question }] }],
    generationConfig: { maxOutputTokens: 700 }
  };

  // If the first model is temporarily busy, automatically try the backup.
  const models = ["gemini-3.8-flash", "gemini-3.5-flash-lite"];
  let lastStatus = 503;

  for (const model of models) {
    try {
      const upstream = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent?key=" + encodeURIComponent(apiKey),
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(prompt)
        }
      );

      const data = await upstream.json();
      if (upstream.ok) {
        const answer = data?.candidates?.[0]?.content?.parts
          ?.map(part => part.text || "")
          .join("")
          .trim();

        if (answer) return res.status(200).json({ answer });
        console.error("Gemini returned no text from model:", model);
        lastStatus = 502;
        continue;
      }

      lastStatus = upstream.status;
      console.error("Gemini API error:", model, upstream.status, data?.error?.message || "Unknown error");

      // Retry with the backup model for temporary capacity, quota or server errors.
      if (![429, 500, 502, 503, 504].includes(upstream.status)) {
        return res.status(502).json({ error: "The AI service rejected this request. Please check your question and try again." });
      }
    } catch (error) {
      console.error("Gemini request failed for model:", model, error);
      lastStatus = 503;
    }
  }

  return res.status(lastStatus === 429 ? 429 : 503).json({
    error: "AGRIC AI is busy at the moment. Please wait a little and send your question again."
  });
}
