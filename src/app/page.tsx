"use client";

import { useState } from "react";

interface EthicsFramework {
  name: string;
  description: string;
  analysis: string;
}

export default function Home() {
  const [scenario, setScenario] = useState("");
  const [perspective, setPerspective] = useState("AI researcher");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    summary: string;
    frameworks: EthicsFramework[];
    recommendations: string;
  } | null>(null);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scenario.trim()) return;

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scenario, perspective }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Generation failed");
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-950 to-gray-900 text-white">
      <div className="mx-auto max-w-4xl px-6 py-12">
        <header className="mb-12 text-center">
          <h1 className="mb-3 text-4xl font-bold tracking-tight">
            Ethics Dilemma Analyzer
          </h1>
          <p className="text-lg text-gray-400">
            Analyze ethical scenarios through multiple moral frameworks
          </p>
        </header>

        <form onSubmit={handleSubmit} className="mb-10 space-y-6">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-300">
              Ethical Scenario
            </label>
            <textarea
              value={scenario}
              onChange={(e) => setScenario(e.target.value)}
              placeholder="Describe a real-world ethical dilemma... (e.g., 'An autonomous vehicle must decide whether to swerve to avoid a pedestrian, risking its passenger's life')"
              className="h-40 w-full resize-none rounded-xl border border-gray-700 bg-gray-800/50 px-4 py-3 text-white placeholder-gray-500 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-300">
              Stakeholder Perspective
            </label>
            <input
              type="text"
              value={perspective}
              onChange={(e) => setPerspective(e.target.value)}
              placeholder="e.g., AI researcher, corporate executive, policymaker"
              className="w-full rounded-xl border border-gray-700 bg-gray-800/50 px-4 py-3 text-white placeholder-gray-500 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading || !scenario.trim()}
            className="w-full rounded-xl bg-violet-600 py-4 font-semibold text-white transition-colors hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24">
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="none"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                Analyzing...
              </span>
            ) : (
              "Analyze Ethical Frameworks"
            )}
          </button>
        </form>

        {error && (
          <div className="mb-6 rounded-xl border border-red-800 bg-red-900/20 p-4 text-red-400">
            {error}
          </div>
        )}

        {result && (
          <div className="space-y-6 animate-fade-in">
            <div className="rounded-xl border border-gray-700 bg-gray-800/50 p-6">
              <h2 className="mb-3 text-xl font-semibold text-violet-400">
                Summary
              </h2>
              <p className="whitespace-pre-wrap text-gray-300">{result.summary}</p>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {result.frameworks.map((fw, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-gray-700 bg-gray-800/50 p-5"
                >
                  <h3 className="mb-2 text-lg font-semibold text-violet-400">
                    {fw.name}
                  </h3>
                  <p className="mb-3 text-xs uppercase tracking-wide text-gray-500">
                    {fw.description}
                  </p>
                  <p className="text-sm text-gray-300">{fw.analysis}</p>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-gray-700 bg-gray-800/50 p-6">
              <h2 className="mb-3 text-xl font-semibold text-violet-400">
                Recommendations
              </h2>
              <p className="whitespace-pre-wrap text-gray-300">
                {result.recommendations}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}