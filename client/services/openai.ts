export type QuizQuestion = {
  id: string;
  type: "MCQ" | "SAQ" | "LAQ";
  question: string;
  options?: string[]; // for MCQ
  answer: string; // correct answer or ideal answer
  explanation?: string;
};

export type QuizRequest = {
  pdfId?: string;
  contextText?: string;
  numMcq?: number;
  numSaq?: number;
  numLaq?: number;
};

export type QuizResponse = {
  questions: QuizQuestion[];
  source?: { pdfId?: string };
};

export async function generateQuiz(req: QuizRequest): Promise<QuizResponse> {
  const res = await fetch("/api/quiz", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(req),
  });
  if (!res.ok) throw new Error(await res.text());
  return (await res.json()) as QuizResponse;
}

export type ChatMessage = {
  role: "user" | "assistant" | "system";
  content: string;
};
export type ChatRequest = {
  pdfId?: string;
  contextText?: string;
  messages: ChatMessage[];
};
export type ChatResponse = {
  message: ChatMessage;
  citations?: { page?: number; quote?: string }[];
};

export async function chatWithTutor(req: ChatRequest): Promise<ChatResponse> {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(req),
  });
  if (!res.ok) throw new Error(await res.text());
  return (await res.json()) as ChatResponse;
}
