import { Hono } from "hono";
import { Env } from "../types";
import { requireWorkspace } from "../middleware/auth";
import { generateId, logActivity } from "../utils/helpers";

export const aiRouter = new Hono<{ Bindings: Env }>();
aiRouter.use("/*", requireWorkspace);

aiRouter.post("/analyze", async (c) => {
  const auth = c.get("auth");
  const db = c.env.DB;
  const workspaceId = auth.workspaceId!;
  const body = await c.req.json();

  const { requirement } = body;

  if (!requirement?.trim() || requirement.trim().length < 10) {
    return c.json({ success: false, error: { code: "VALIDATION_ERROR", message: "Please provide a detailed requirement (at least 10 characters)" } }, 400);
  }

  const apiKey = c.env.AI_API_KEY;
  if (!apiKey) {
    return c.json({ success: false, error: { code: "CONFIG_ERROR", message: "AI service not configured. Please add AI_API_KEY to your environment variables." } }, 503);
  }

  const id = generateId();

  // Save analysis request
  await db.prepare(`
    INSERT INTO ai_analyses (id, workspace_id, user_id, requirement_text, status)
    VALUES (?, ?, ?, ?, 'processing')
  `).bind(id, workspaceId, auth.userId, requirement.trim()).run();

  try {
    const baseUrl = c.env.AI_BASE_URL || "https://api.openai.com/v1";

    const systemPrompt = `You are an expert freelance business analyst and project estimator helping freelancers, agencies, and consultants analyze client requirements.

When given a client requirement, analyze it thoroughly and return ONLY a JSON object (no markdown, no explanation) with this exact structure:
{
  "summary": "2-3 sentence summary of the project",
  "businessGoal": "What the client wants to achieve",
  "deliverables": ["List of concrete deliverables"],
  "features": ["List of specific features needed"],
  "technicalRequirements": ["Technical aspects required"],
  "estimatedComplexity": "Low|Medium|High|Very High",
  "potentialRisks": ["List of potential risks"],
  "questionsForClient": ["Questions to ask the client"],
  "suggestedTimeline": "e.g. 4-6 weeks",
  "suggestedMilestones": ["Milestone 1: Description", "Milestone 2: Description"],
  "suggestedPricingMin": 50000,
  "suggestedPricingMax": 80000,
  "recommendedTechnology": ["Tech stack recommendations"],
  "confidence": "High|Medium|Low"
}

Currency is INR (Indian Rupees). Be realistic and professional. Base pricing on Indian market rates.`;

    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Analyze this client requirement:\n\n${requirement.trim()}` }
        ],
        temperature: 0.7,
        max_tokens: 1500,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("AI API error:", response.status, errText);
      throw new Error(`AI API returned ${response.status}`);
    }

    const aiResponse = await response.json() as any;
    const content = aiResponse.choices?.[0]?.message?.content || "";

    // Parse JSON from response
    let analysis;
    try {
      // Remove markdown code blocks if present
      const cleaned = content.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
      analysis = JSON.parse(cleaned);
    } catch (e) {
      throw new Error("Failed to parse AI response");
    }

    // Save result
    await db.prepare(`
      UPDATE ai_analyses SET analysis_result = ?, status = 'completed', created_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).bind(JSON.stringify(analysis), id).run();

    await logActivity(db, {
      workspaceId,
      userId: auth.userId,
      action: "AI analyzed requirement",
      entityType: "ai",
      entityId: id,
      entityName: requirement.trim().slice(0, 50) + "...",
      icon: "ai",
    });

    return c.json({ success: true, data: { id, analysis } });

  } catch (error) {
    console.error("AI analysis error:", error);
    await db.prepare(`UPDATE ai_analyses SET status = 'error' WHERE id = ?`).bind(id).run();
    return c.json({
      success: false,
      error: {
        code: "AI_ERROR",
        message: error instanceof Error ? error.message : "AI analysis failed. Please check your AI_API_KEY configuration."
      }
    }, 500);
  }
});

aiRouter.post("/chat", async (c) => {
  const auth = c.get("auth");
  const body = await c.req.json();

  const { message, context } = body;

  if (!message?.trim()) {
    return c.json({ success: false, error: { code: "VALIDATION_ERROR", message: "Message is required" } }, 400);
  }

  const apiKey = c.env.AI_API_KEY;
  if (!apiKey) {
    return c.json({ success: false, error: { code: "CONFIG_ERROR", message: "AI service not configured. Please add AI_API_KEY to your environment variables." } }, 503);
  }

  try {
    const baseUrl = c.env.AI_BASE_URL || "https://api.openai.com/v1";

    const systemPrompt = `You are an expert AI assistant for REXIPT MAKER, a SaaS platform for freelancers, agencies, and small businesses to manage their client work.

You help with:
1. Client communication drafts (professional replies, follow-ups, payment reminders)
2. Project scope and requirement analysis
3. Pricing and estimation advice (Indian market, INR)
4. Business advice for freelancers and agencies
5. Invoice and quotation best practices

${context ? `Current workspace context:\n${context}` : ""}

Be concise, professional, and practical. Use Indian business context where relevant.`;

    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: message.trim() }
        ],
        temperature: 0.8,
        max_tokens: 800,
      }),
    });

    if (!response.ok) throw new Error(`AI API returned ${response.status}`);

    const aiResponse = await response.json() as any;
    const reply = aiResponse.choices?.[0]?.message?.content || "I couldn't generate a response. Please try again.";

    return c.json({ success: true, data: { reply } });
  } catch (error) {
    return c.json({ success: false, error: { code: "AI_ERROR", message: "AI request failed" } }, 500);
  }
});
