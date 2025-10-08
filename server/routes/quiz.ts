import { RequestHandler } from "express";

function fallbackQuiz() {
  const id = () => Math.random().toString(36).slice(2);
  return {
    questions: [
      {
        id: id(),
        type: "MCQ",
        question: "The slope of a velocity-time graph gives?",
        options: ["Displacement", "Acceleration", "Force", "Jerk"],
        answer: "Acceleration",
        explanation: "dv/dt is acceleration.",
      },
      {
        id: id(),
        type: "MCQ",
        question: "SI unit of work is?",
        options: ["Newton", "Joule", "Watt", "Pascal"],
        answer: "Joule",
        explanation: "Work = Force x Displacement = N·m = Joule.",
      },
      {
        id: id(),
        type: "SAQ",
        question: "State Newton's first law.",
        answer:
          "A body remains in its state of rest or uniform motion unless acted upon by an external force.",
      },
      {
        id: id(),
        type: "LAQ",
        question: "Explain conservation of energy with an example.",
        answer:
          "Energy cannot be created or destroyed, only transformed; total energy remains constant in an isolated system.",
      },
    ],
  };
}

export const handleQuiz: RequestHandler = async (req, res) => {
  try {
    const { contextText, numMcq = 5, numSaq = 2, numLaq = 1 } = req.body || {};
    const key = process.env.OPENAI_API_KEY;
    if (!key) {
      return res.status(200).json(fallbackQuiz());
    }

    const system = `You create rigorous quizzes (MCQ/SAQ/LAQ) for NCERT textbooks. Output strict JSON: {"questions":[{"id":"string","type":"MCQ|SAQ|LAQ","question":"...","options":["..."],"answer":"...","explanation":"..."}]}. Keep options only for MCQ.`;
    const user = `Create ${numMcq} MCQs, ${numSaq} SAQs and ${numLaq} LAQs based on this content. Keep questions concise and unambiguous.\nCONTENT:\n${contextText || "Use general Class XI Physics fundamentals if content missing."}`;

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
          { role: "user", content: user },
        ],
        temperature: 0.3,
        response_format: { type: "json_object" },
      }),
    });

    if (!resp.ok) {
      const t = await resp.text();
      console.error("OpenAI error:", t);
      return res.status(200).json(fallbackQuiz());
    }
    const data = await resp.json();
    const content = data.choices?.[0]?.message?.content || "{}";
    const parsed = JSON.parse(content);
    // ensure ids
    parsed.questions = (parsed.questions || []).map((q: any) => ({
      ...q,
      id: q.id || Math.random().toString(36).slice(2),
    }));
    res.json(parsed);
  } catch (e: any) {
    console.error(e);
    res.status(500).send("Failed to generate quiz");
  }
};
