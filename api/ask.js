export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: "The AI tutor is not configured yet. Please try again later." });
  }

  const question = typeof req.body?.question === "string" ? req.body.question.trim() : "";
  if (!question) return res.status(400).json({ error: "Please enter a question." });
  if (question.length > 2000) return res.status(400).json({ error: "Please keep your question under 2,000 characters." });

  try {
    const upstream = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=" + encodeURIComponent(apiKey),
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{
              text: "You are AGRIC AI, a friendly Agricultural Science tutor for Ghanaian SHS students. Explain concepts in clear, beginner-friendly English, using Ghana-relevant examples where helpful. Help with SHS 1, SHS 2 and SHS 3 Agricultural Science. Give accurate, safe educational guidance. For farming practices, avoid presenting uncertain local advice as fact; encourage checking with a qualified agriculture teacher or extension officer when needed. Keep answers focused and structured."
            }]
          },
          contents: [{ role: "user", parts: [{ text: question }] }],
          generationConfig: { temperature: 0.4, maxOutputTokens: 700 }
        })
      }
    );

    const data = await upstream.json();
    if (!upstream.ok) {
      console.error("Gemini API error:", upstream.status, data?.error?.message || "Unknown error");
      return res.status(502).json({ error: "The AI tutor could not answer just now. Please try again." });
    }

    const answer = data?.candidates?.[0]?.content?.parts
      ?.map(part => part.text || "")
      .join("")
      .trim();

    if (!answer) return res.status(502).json({ error: "No answer was returned. Please try again." });
    return res.status(200).json({ answer });
  } catch (error) {
    console.error("AGRIC AI request failed:", error);
    return res.status(500).json({ error: "Something went wrong. Please try again." });
  }
}
