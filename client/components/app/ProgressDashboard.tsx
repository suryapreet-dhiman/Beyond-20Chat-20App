import { useEffect, useMemo, useState } from "react";
import { AttemptRecord } from "./QuizPanel";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

function loadAttempts(): AttemptRecord[] {
  try {
    return JSON.parse(localStorage.getItem("ncert-attempts") || "[]");
  } catch {
    return [];
  }
}

export default function ProgressDashboard() {
  const [attempts, setAttempts] = useState<AttemptRecord[]>([]);
  useEffect(() => {
    setAttempts(loadAttempts());
  }, []);

  const accuracy = useMemo(() => {
    if (attempts.length === 0) return 0;
    const sum = attempts.reduce((acc, a) => acc + (a.score || 0), 0);
    return Math.round((sum / attempts.length) * 100);
  }, [attempts]);

  const chartData = attempts
    .map((a) => ({
      ts: a.finishedAt || a.startedAt,
      score: Math.round((a.score || 0) * 100),
    }))
    .reverse();

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border p-4 bg-card">
          <div className="text-sm text-muted-foreground">Overall Accuracy</div>
          <div className="text-3xl font-bold mt-2">{accuracy}%</div>
        </div>
        <div className="rounded-lg border p-4 bg-card">
          <div className="text-sm text-muted-foreground">Total Attempts</div>
          <div className="text-3xl font-bold mt-2">{attempts.length}</div>
        </div>
        <div className="rounded-lg border p-4 bg-card">
          <div className="text-sm text-muted-foreground">Recent Score</div>
          <div className="text-3xl font-bold mt-2">
            {attempts[0] ? Math.round((attempts[0].score || 0) * 100) : 0}%
          </div>
        </div>
      </div>
      <div className="rounded-lg border p-4 bg-card">
        <div className="text-sm text-muted-foreground mb-2">
          Score Over Time
        </div>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ left: 10, right: 10 }}>
              <defs>
                <linearGradient id="score" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.7} />
                  <stop offset="95%" stopColor="#22d3ee" stopOpacity={0.2} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="ts"
                tickFormatter={(v) => new Date(v).toLocaleDateString()}
              />
              <YAxis domain={[0, 100]} />
              <Tooltip
                formatter={(v: any) => `${v}%`}
                labelFormatter={(v) => new Date(v).toLocaleString()}
              />
              <Area
                type="monotone"
                dataKey="score"
                stroke="#6366f1"
                fill="url(#score)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
