import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { QuizQuestion, generateQuiz } from "@/services/openai";

export type AttemptRecord = {
  id: string;
  pdfId?: string;
  startedAt: number;
  finishedAt?: number;
  score?: number; // 0..1
  total?: number;
};

function persistAttempt(
  attempt: AttemptRecord & { questions?: QuizQuestion[] },
) {
  const key = "ncert-attempts";
  const list: any[] = JSON.parse(localStorage.getItem(key) || "[]");
  const updated = [attempt, ...list].slice(0, 200);
  localStorage.setItem(key, JSON.stringify(updated));
}

export default function QuizPanel({ pdfId }: { pdfId?: string }) {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [score, setScore] = useState<number | null>(null);

  async function loadQuiz() {
    setSubmitting(true);
    try {
      const res = await generateQuiz({
        pdfId,
        numMcq: 5,
        numSaq: 2,
        numLaq: 1,
      });
      setQuestions(res.questions);
      setAnswers({});
      setScore(null);
    } catch (e) {
      console.error(e);
      alert("Failed to generate quiz. Configure LLM API or try again.");
    } finally {
      setSubmitting(false);
    }
  }

  useEffect(() => {
    // auto-load on first mount
    if (questions.length === 0) loadQuiz();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pdfId]);

  function submit() {
    const start = Date.now();
    let correct = 0;
    questions.forEach((q) => {
      const a = (answers[q.id] || "").trim();
      if (q.type === "MCQ") {
        if (a && a.toLowerCase() === q.answer.trim().toLowerCase())
          correct += 1;
      } else {
        // For SAQ/LAQ basic string containment check
        if (
          a &&
          q.answer &&
          a.toLowerCase().includes(q.answer.trim().toLowerCase().slice(0, 10))
        )
          correct += 1;
      }
    });
    const s = questions.length ? correct / questions.length : 0;
    setScore(s);
    persistAttempt({
      id: crypto.randomUUID(),
      pdfId,
      startedAt: start,
      finishedAt: Date.now(),
      score: s,
      total: questions.length,
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">AI-Generated Quiz</h2>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={loadQuiz} disabled={submitting}>
            Generate New Quiz
          </Button>
          <Button onClick={submit} disabled={questions.length === 0}>
            Submit
          </Button>
        </div>
      </div>
      {score !== null && (
        <div className="p-3 rounded-md border bg-card">
          Score: {(score * 100).toFixed(0)}%
        </div>
      )}
      <div className="space-y-6">
        {questions.map((q, idx) => (
          <div key={q.id} className="p-4 rounded-lg border bg-card">
            <div className="text-sm text-muted-foreground mb-1">{q.type}</div>
            <div className="font-medium mb-2">
              Q{idx + 1}. {q.question}
            </div>
            {q.type === "MCQ" && (
              <div className="grid sm:grid-cols-2 gap-2 mt-2">
                {q.options?.map((opt) => (
                  <label
                    key={opt}
                    className="flex items-center gap-2 rounded-md border p-2 cursor-pointer"
                  >
                    <input
                      type="radio"
                      name={q.id}
                      value={opt}
                      checked={answers[q.id] === opt}
                      onChange={(e) =>
                        setAnswers((s) => ({ ...s, [q.id]: e.target.value }))
                      }
                    />
                    <span>{opt}</span>
                  </label>
                ))}
              </div>
            )}
            {(q.type === "SAQ" || q.type === "LAQ") && (
              <textarea
                className="w-full mt-2 rounded-md border p-2"
                rows={q.type === "LAQ" ? 5 : 2}
                value={answers[q.id] || ""}
                onChange={(e) =>
                  setAnswers((s) => ({ ...s, [q.id]: e.target.value }))
                }
              />
            )}
            {score !== null && (
              <div className="mt-3 text-sm text-muted-foreground">
                Correct answer:{" "}
                <span className="font-medium text-foreground">{q.answer}</span>
                {q.explanation ? (
                  <div className="mt-1">Explanation: {q.explanation}</div>
                ) : null}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
