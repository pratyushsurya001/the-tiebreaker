import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK with telemetry header
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in environment variables.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

// API Endpoint to evaluate the decision
app.post("/api/analyze-decision", async (req, res) => {
  try {
    const { title, description, optionA, optionB } = req.body;

    if (!title || title.trim() === "") {
      return res.status(400).json({ error: "Missing title", message: "A decision title/question is required." });
    }

    // Check key
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({
        error: "MISSING_API_KEY",
        message: "Gemini API key is missing. Please add your GEMINI_API_KEY in the Secrets panel inside AI Studio settings.",
      });
    }

    const ai = getGeminiClient();

    const optA = optionA && optionA.trim() !== "" ? optionA.trim() : "Option A";
    const optB = optionB && optionB.trim() !== "" ? optionB.trim() : "Option B";
    const descContent = description && description.trim() !== "" ? `Context / Considerations: ${description.trim()}` : "No initial context provided.";

    const prompt = `Analyze this decision dilemma:
Decision Title: "${title.trim()}"
${descContent}
Compare these two direct alternatives:
Option A: "${optA}"
Option B: "${optB}"

Please generate a high-quality decision intelligence report incorporating:
1. An overview summarizing the central dilemma & trade-offs.
2. An extensive Pros and Cons comparative list. Give Option A and Option B 3-4 detailed pros and cons each, scoring each item from 1 (marginal/small value) to 5 (heavy, crucial impact). Every pro and con must have a unique 'id' ('optA_pro1', 'optA_con2', 'optB_pro1', etc.), a dynamic name 'title', and a comprehensive 'text'.
3. A SWOT Analysis (Strengths, Weaknesses, Opportunities, Threats) that maps out this choice's layout from a risk & strategy standpoint. Give 3 balanced items for Strengths, Weaknesses, Opportunities, and Threats with scores (1 to 5) and IDs.
4. A comparison table with 4-5 critical criteria dimensions (like Financial Impact, Quality of Life, Convenience, Risk, Long-term Potential) showing scores (1-10) and explanations for BOTH Option A and Option B.
5. A smart, wise, definitive "Verdict" that recommends Option A, Option B, or a structured hybrid, complete with a biased ratio (0 to 100, where 100 is fully Option A, 0 is fully Option B, and 50 is a perfect split), logic, a key risk mitigation piece of advice, 3 consecutive action steps, and a psychological "gut-check" question to finalized the decision.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overview: {
              type: Type.STRING,
              description: "A summary highlighting the fundamental dilemma, trade-offs, and critical considerations."
            },
            pros_cons: {
              type: Type.OBJECT,
              properties: {
                optionA: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING, description: "Name of Option A" },
                    pros: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          id: { type: Type.STRING },
                          title: { type: Type.STRING },
                          text: { type: Type.STRING },
                          score: { type: Type.INTEGER, description: "Default weight of this pro from 1 (minor value) to 5 (critical benefit)" }
                        },
                        required: ["id", "title", "text", "score"]
                      }
                    },
                    cons: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          id: { type: Type.STRING },
                          title: { type: Type.STRING },
                          text: { type: Type.STRING },
                          score: { type: Type.INTEGER, description: "Default cost/risk weight from 1 (irritant) to 5 (dealbreaker)" }
                        },
                        required: ["id", "title", "text", "score"]
                      }
                    }
                  },
                  required: ["name", "pros", "cons"]
                },
                optionB: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING, description: "Name of Option B" },
                    pros: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          id: { type: Type.STRING },
                          title: { type: Type.STRING },
                          text: { type: Type.STRING },
                          score: { type: Type.INTEGER, description: "Default weight from 1 to 5" }
                        },
                        required: ["id", "title", "text", "score"]
                      }
                    },
                    cons: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          id: { type: Type.STRING },
                          title: { type: Type.STRING },
                          text: { type: Type.STRING },
                          score: { type: Type.INTEGER, description: "Default weight from 1 to 5" }
                        },
                        required: ["id", "title", "text", "score"]
                      }
                    }
                  },
                  required: ["name", "pros", "cons"]
                }
              },
              required: ["optionA", "optionB"]
            },
            swot: {
              type: Type.OBJECT,
              properties: {
                strengths: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      title: { type: Type.STRING },
                      description: { type: Type.STRING },
                      score: { type: Type.INTEGER, description: "Importance score 1 to 5" }
                    },
                    required: ["id", "title", "description", "score"]
                  }
                },
                weaknesses: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      title: { type: Type.STRING },
                      description: { type: Type.STRING },
                      score: { type: Type.INTEGER, description: "Importance score 1 to 5" }
                    },
                    required: ["id", "title", "description", "score"]
                  }
                },
                opportunities: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      title: { type: Type.STRING },
                      description: { type: Type.STRING },
                      score: { type: Type.INTEGER, description: "Importance score 1 to 5" }
                    },
                    required: ["id", "title", "description", "score"]
                  }
                },
                threats: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      title: { type: Type.STRING },
                      description: { type: Type.STRING },
                      score: { type: Type.INTEGER, description: "Importance score 1 to 5" }
                    },
                    required: ["id", "title", "description", "score"]
                  }
                }
              },
              required: ["strengths", "weaknesses", "opportunities", "threats"]
            },
            comparison: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  criterionName: { type: Type.STRING },
                  description: { type: Type.STRING },
                  optionAScore: { type: Type.INTEGER, description: "Score from 1 to 10" },
                  optionBScore: { type: Type.INTEGER, description: "Score from 1 to 10" },
                  optionAExplanation: { type: Type.STRING },
                  optionBExplanation: { type: Type.STRING }
                },
                required: ["id", "criterionName", "description", "optionAScore", "optionBScore", "optionAExplanation", "optionBExplanation"]
              }
            },
            verdict: {
              type: Type.OBJECT,
              properties: {
                recommendedOption: { type: Type.STRING, description: "The clear winner, Option A, Option B, or custom choice name" },
                ratio: { type: Type.INTEGER, description: "Tiebreaker score representation from 0 (full bias to B) to 100 (full bias to A)" },
                logic: { type: Type.STRING, description: "Deep justification explaining why the recommended option fits best." },
                riskMitigation: { type: Type.STRING, description: "Critical flaw or fallback advice." },
                nextSteps: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "Three consecutive immediate action items"
                },
                gutCheckQuestion: { type: Type.STRING, description: "A simple gut-check question to help bypass decision fatigue." }
              },
              required: ["recommendedOption", "ratio", "logic", "riskMitigation", "nextSteps", "gutCheckQuestion"]
            }
          },
          required: ["overview", "pros_cons", "swot", "comparison", "verdict"]
        },
      },
    });

    const reportText = response.text;
    if (!reportText) {
      throw new Error("Empty response from Gemini GenAI API.");
    }

    const data = JSON.parse(reportText.trim());
    return res.json(data);
  } catch (error: any) {
    console.error("Error analyzing decision:", error);
    return res.status(500).json({
      error: "ANALYSIS_FAILED",
      message: error.message || "An error occurred while communicating with the AI decision engine."
    });
  }
});

// Setup dev server or static static assets build for production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
