import axios from "axios";

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

const GEMINI_API_MODEL =
  import.meta.env.VITE_GEMINI_API_MODEL || "gemini-2.5-flash";

const GEMINI_API_BASE_URL =
  import.meta.env.VITE_GEMINI_API_BASE_URL ||
  "https://generativelanguage.googleapis.com";

const geminiClient = axios.create({
  baseURL: GEMINI_API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
    "x-goog-api-key": GEMINI_API_KEY,
  },
});

function getGeminiErrorMessage(error) {
  const apiMessage = error.response?.data?.error?.message;

  if (apiMessage) {
    return apiMessage;
  }

  if (error.response?.status) {
    return `Gemini request failed with status ${error.response.status}.`;
  }

  return error.message || "Gemini request failed.";
}

export async function summarizeText(text) {
  if (!GEMINI_API_KEY || GEMINI_API_KEY === "your_gemini_api_key_here") {
    throw new Error("Missing Gemini API key. Add VITE_GEMINI_API_KEY to your .env file.");
  }

  try {
    const response = await geminiClient.post(
      `/v1beta/models/${GEMINI_API_MODEL}:generateContent`,
      {
        contents: [
          {
            parts: [
              {
                text: `Summarize this text in 2-3 sentences:\n\n${text}`,
              },
            ],
          },
        ],
      }
    );

    const summary = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!summary) {
      throw new Error("Gemini returned no summary text.");
    }

    return summary;
  } catch (error) {
    const message = getGeminiErrorMessage(error);
    console.error("Error generating summary:", error.response?.data || message);

    throw new Error(message, { cause: error });
  }
}

export async function summarizeYouTubeVideo(videoUrl) {
  if (!GEMINI_API_KEY || GEMINI_API_KEY === "your_gemini_api_key_here") {
    throw new Error("Missing Gemini API key. Add VITE_GEMINI_API_KEY to your .env file.");
  }

  try {
    const response = await geminiClient.post(
      `/v1beta/models/${GEMINI_API_MODEL}:generateContent`,
      {
        contents: [
          {
            parts: [
              {
                fileData: {
                  fileUri: videoUrl,
                },
              },
              {
                text: [
                  "Summarize this YouTube video clearly and accurately.",
                  "Start with a short overview, then list the main points as concise bullets.",
                  "End with the most important takeaway.",
                ].join(" "),
              },
            ],
          },
        ],
      }
    );

    const summary = response.data?.candidates?.[0]?.content?.parts
      ?.map((part) => part.text)
      .filter(Boolean)
      .join("\n");

    if (!summary) {
      throw new Error("Gemini returned no summary for this video.");
    }

    return summary;
  } catch (error) {
    const message = getGeminiErrorMessage(error);
    console.error("Error summarizing YouTube video:", error.response?.data || message);

    throw new Error(message, { cause: error });
  }
}
