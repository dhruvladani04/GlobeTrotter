import type { NextApiRequest, NextApiResponse } from 'next';
import {
  GoogleGenerativeAI,
  HarmCategory,
  HarmBlockThreshold,
} from "@google/generative-ai";
import { travelData } from "@/data/travelData"; // Adjust this path if needed

// --- CONFIGURATION AND INITIALIZATION ---

if (!process.env.GOOGLE_API_KEY) {
  throw new Error("Missing GOOGLE_API_KEY environment variable");
}
if (!process.env.TAVILY_API_KEY) {
  throw new Error("Missing TAVILY_API_KEY environment variable");
}

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);
const TAVILY_API_KEY = process.env.TAVILY_API_KEY;
const TAVILY_URL = "https://api.tavily.com/search";

const model = genAI.getGenerativeModel({
  model: "gemini-1.5-flash",
  safetySettings: [
    {
      category: HarmCategory.HARM_CATEGORY_HARASSMENT,
      threshold: HarmBlockThreshold.BLOCK_NONE,
    },
  ],
});

interface TavilyResult {
  title: string;
  url: string;
  content: string;
  score: number;
}

// --- HELPER FUNCTIONS ---

/**
 * Checks for a match in the local curated dataset.
 */
function handleLocalData(query: string): string | null {
  const queryLower = query.toLowerCase();
  const matchedCityKey = Object.keys(travelData).find((city) =>
    queryLower.includes(city.toLowerCase())
  );

  if (matchedCityKey) {
    const cityData = travelData[matchedCityKey];
    const cityName = matchedCityKey.charAt(0).toUpperCase() + matchedCityKey.slice(1);
    
    return `Here are some amazing places to visit in ${cityName}:\n\n**Top Attractions:**\n${cityData.places.slice(0, 8).map((place) => `* ${place}`).join("\n")}\n\n**Recommended Hotels:**\n${cityData.hotels.slice(0, 6).map((hotel) => `* ${hotel}`).join("\n")}\n\nWould you like more information about any specific place or hotel in ${cityName}? I can also help you with other destinations!\n\n_(Information from our curated local dataset)_`;
  }

  return null;
}

/**
 * Calls the Tavily Search API.
 */
async function tavilySearch(query: string, limit = 5): Promise<TavilyResult[]> {
  const response = await fetch(TAVILY_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${TAVILY_API_KEY}`,
    },
    body: JSON.stringify({
      query: `travel guide for ${query}`,
      search_depth: "basic",
      include_answer: false,
      max_results: limit,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Tavily API error: ${response.status} ${errorText}`);
  }
  const data = await response.json();
  return data.results || [];
}

/**
 * Generates a response using Gemini based on search results.
 */
async function generateResponseWithGemini(question: string, results: TavilyResult[]): Promise<string> {
  const sourcesBlock = results
    .map((r, i) => `[${i + 1}] Title: ${r.title}\nURL: ${r.url}\nContent: ${r.content.slice(0, 800)}`)
    .join("\n\n");

const systemPrompt = `
You are a helpful and concise travel assistant.
Your task is to answer the user's travel-related questions based only on the provided SOURCES.

**General Rules:**
1. Only use factual information explicitly mentioned in the SOURCES — never invent details.
2. Always include source citations in square brackets, e.g., [1], [2][3].
3. If no relevant information is found, respond exactly with:
   "I could not find specific information for this query in the provided sources. Please try a different request."

---

**For Tourist Attraction Queries ("places to visit", "things to do"):**
1. Create a numbered list of up to 8 tourist attractions.
2. Format each as: **Name** – short, engaging description (max 40 words) + source numbers in brackets.
3. Do not add introductions or conclusions; start directly with the list.
4. Title this section: **Top Places to Visit**.

---

**For All Other Travel Queries (weather, hotels, food, transport, itineraries, culture, etc.):**
1. Present information in concise bullet points or short paragraphs.
2. Group related facts together logically.
3. Always cite the source numbers after each statement.

---

**Source Citations Section (Always Include):**
At the end of every response, add:
**Source Citations**
[List each source as: \`[1] Title - URL\`]
`;

  const prompt = `${systemPrompt}\n\n---SOURCES---\n${sourcesBlock}\n\n---USER QUESTION---\n${question}`;

  const chat = model.startChat();
  const result = await chat.sendMessage(prompt);
  return result.response.text();
}

// --- MAIN API ROUTE HANDLER (Pages Router Syntax) ---

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }

  const { question } = req.body;

  if (!question) {
    return res.status(400).json({ error: "Question is required." });
  }

  const localResponse = handleLocalData(question);
  if (localResponse) {
    return res.status(200).json({ response: localResponse });
  }

  try {
    const searchResults = await tavilySearch(question);
    if (!searchResults || searchResults.length === 0) {
      return res.status(200).json({
        response: "I couldn't find any information online about that. Could you please rephrase your question?"
      });
    }
    const geminiResponseText = await generateResponseWithGemini(question, searchResults);
    return res.status(200).json({ response: geminiResponseText });

  } catch (error: any) {
    console.error("Error in API fallback pipeline:", error);
    return res.status(500).json({ error: "Sorry, I encountered an error while processing your request." });
  }
}