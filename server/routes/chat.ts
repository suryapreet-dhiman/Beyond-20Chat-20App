import { RequestHandler } from "express";

export const handleChat: RequestHandler = async (req, res) => {
  try {
    const { messages = [], contextText } = req.body || {};
    const key = process.env.OPENAI_API_KEY;
    if (!key) {
      const last = messages[messages.length - 1]?.content || "";
      return res.json({
        message: {
          role: "assistant",
          content: `I don't have LLM access configured yet. For now: ${last ? "You asked: " + last : "Ask a question about NCERT physics."}`,
        },
      });
    }

    const system = `You are an NCERT tutor. Answer using only the provided context if possible, otherwise say you are unsure. Cite page numbers if provided in context. Be concise.`;
    const ctx = contextText ? `Context:\n${contextText}` : "";

    const resp = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        messages: [
          { role: "system", content: system },
          ctx ? { role: "system", content: ctx } : undefined,
          ...messages,
        ].filter(Boolean),
        temperature: 0.2,
      }),
    });

    if (!resp.ok) {
      const t = await resp.text();
      console.error("OpenAI chat error:", t);
      return res
        .status(200)
        .json({
          message: {
            role: "assistant",
            content: "I'm having trouble reaching the AI right now.",
          },
        });
    }
    const data = await resp.json();
    const content = data.choices?.[0]?.message?.content || "";
    res.json({ message: { role: "assistant", content } });
  } catch (e: any) {
    console.error(e);
    res.status(500).send("Chat failed");
  }
};
