'use client';

import { useEffect, useState } from 'react';
import { analyzeProjectRequest } from '../src/lib/parser';
import { BriefAnalysis, RequirementStatus } from '../src/types/brief';

const SAMPLE_PROMPTS = [
  {
    label: 'Vague Website',
    text: 'Hi! We need a modern website quickly for our local bakery. Keep it simple and professional. Let me know what it will cost.',
  },
  {
    label: 'Partial Scope (Mixed)',
    text: 'Looking for a 5-page portfolio website with a contact form and WhatsApp button. I will provide the text and images. Need it live in 3 weeks, budget is around ₹15,000.',
  },
  {
    label: 'E-commerce ASAP',
    text: 'Build an affordable online store ASAP with login, payment, and admin panel. Make it clean and fast.',
  },
];

const STORAGE_KEY = 'briefready_last_analysis';

function statusBadge(status: RequirementStatus) {
  if (status === 'confirmed') {
    return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  }
  if (status === 'unclear') {
    return 'bg-amber-50 text-amber-700 border-amber-200';
  }
  return 'bg-rose-50 text-rose-700 border-rose-200';
}

function priorityBadge(priority: 'High' | 'Medium' | 'Low') {
  if (priority === 'High') {
    return 'bg-rose-50 text-rose-700 border-rose-200';
  }
  if (priority === 'Medium') {
    return 'bg-amber-50 text-amber-700 border-amber-200';
  }
  return 'bg-slate-100 text-slate-600 border-slate-200';
}

export default function Home() {
  const [input, setInput] = useState(SAMPLE_PROMPTS[0].text);
  const [analysis, setAnalysis] = useState<BriefAnalysis | null>(null);
  const [editableBrief, setEditableBrief] = useState('');
  const [copiedTarget, setCopiedTarget] = useState<'brief' | 'questions' | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed: BriefAnalysis = JSON.parse(saved);
        setInput(parsed.originalRequest);
        setAnalysis(parsed);
        setEditableBrief(parsed.editableBrief);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleAnalyze = (customText?: string) => {
    const textToAnalyze = (customText ?? input).trim();
    if (!textToAnalyze) return;
    const result = analyzeProjectRequest(textToAnalyze);
    setAnalysis(result);
    setEditableBrief(result.editableBrief);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(result));
    } catch {
      // Ignore storage errors
    }
  };

  const handleToggleChecklist = (id: string) => {
    if (!analysis) return;
    const updated: BriefAnalysis = {
      ...analysis,
      checklist: analysis.checklist.map((item) =>
        item.id === id ? { ...item, checked: !item.checked } : item
      ),
    };
    setAnalysis(updated);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage errors
    }
  };

  const handleBriefChange = (value: string) => {
    setEditableBrief(value);
    if (!analysis) return;
    const updated = { ...analysis, editableBrief: value };
    setAnalysis(updated);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage errors
    }
  };

  const handleCopy = async (text: string, target: 'brief' | 'questions') => {
    await navigator.clipboard.writeText(text);
    setCopiedTarget(target);
    setTimeout(() => setCopiedTarget(null), 1800);
  };

  const confirmedCount =
    analysis?.requirements.filter((r) => r.status === 'confirmed').length ?? 0;
  const unclearCount =
    analysis?.requirements.filter((r) => r.status === 'unclear').length ?? 0;
  const missingCount =
    analysis?.requirements.filter((r) => r.status === 'missing').length ?? 0;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-slate-900">
              BriefReady
            </h1>
            <p className="text-xs text-slate-500">
              Turn messy client messages into clear, quote-backed project briefs.
            </p>
          </div>
          <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600">
            Client-side • No login needed
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-12">
          {/* LEFT PANEL: Original Request */}
          <section className="space-y-4 lg:col-span-5">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-900">
                  1. Paste Client Project Request
                </h2>
                <span className="text-xs text-slate-400">{input.length} chars</span>
              </div>

              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                rows={7}
                placeholder="Paste a WhatsApp message, email, or DM from a client..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm leading-relaxed text-slate-800 outline-none transition focus:border-slate-400 focus:bg-white"
              />

              <div className="mt-3 flex flex-wrap gap-2">
                {SAMPLE_PROMPTS.map((sample) => (
                  <button
                    key={sample.label}
                    type="button"
                    onClick={() => {
                      setInput(sample.text);
                      handleAnalyze(sample.text);
                    }}
                    className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-100"
                  >
                    Try: {sample.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => handleAnalyze()}
                disabled={!input.trim()}
                className="mt-4 w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                Analyze Request &amp; Generate Brief
              </button>
            </div>

            {/* Quoted Original Wording Card */}
            {analysis && (
              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="mb-2 text-sm font-semibold text-slate-900">
                  Original Request (Quoted)
                </h3>
                <blockquote className="rounded-lg border-l-4 border-slate-300 bg-slate-50 p-3 text-sm leading-relaxed text-slate-700 italic">
                  &ldquo;{analysis.originalRequest}&rdquo;
                </blockquote>
                <p className="mt-2 text-xs text-slate-400">
                  Analyzed at {analysis.analyzedAt} • Nothing is auto-invented.
                </p>
              </div>
            )}

            {/* Flagged Vague Terms */}
            {analysis && (
              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="mb-3 text-sm font-semibold text-slate-900">
                  Flagged Vague Terms ({analysis.vagueTerms.length})
                </h3>
                {analysis.vagueTerms.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    No common vague terms detected in this request.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {analysis.vagueTerms.map((flag, i) => (
                      <div
                        key={i}
                        className="rounded-lg border border-amber-200 bg-amber-50/60 p-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">
                            &ldquo;{flag.term}&rdquo;
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs text-slate-700">{flag.risk}</p>
                        <p className="mt-1 text-xs text-slate-500 italic">
                          Source: &ldquo;{flag.quote}&rdquo;
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>

          {/* RIGHT PANEL: Structured Review, Brief, Checklist & Questions */}
          <section className="space-y-4 lg:col-span-7">
            {!analysis ? (
              <div className="flex h-full min-h-[360px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
                <h2 className="text-base font-semibold text-slate-800">
                  No request analyzed yet
                </h2>
                <p className="mt-1 max-w-md text-sm text-slate-500">
                  Paste a client message on the left or click one of the sample
                  prompts to see Confirmed, Unclear, and Missing requirements
                  side-by-side.
                </p>
              </div>
            ) : (
              <>
                {/* Summary Strip */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-xl border border-emerald-200 bg-white p-3.5 shadow-sm">
                    <p className="text-xs font-medium text-emerald-700">Confirmed</p>
                    <p className="mt-1 text-2xl font-semibold text-slate-900">
                      {confirmedCount}
                    </p>
                  </div>
                  <div className="rounded-xl border border-amber-200 bg-white p-3.5 shadow-sm">
                    <p className="text-xs font-medium text-amber-700">Unclear</p>
                    <p className="mt-1 text-2xl font-semibold text-slate-900">
                      {unclearCount}
                    </p>
                  </div>
                  <div className="rounded-xl border border-rose-200 bg-white p-3.5 shadow-sm">
                    <p className="text-xs font-medium text-rose-700">Missing</p>
                    <p className="mt-1 text-2xl font-semibold text-slate-900">
                      {missingCount}
                    </p>
                  </div>
                </div>

                {/* Requirements Breakdown */}
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <h2 className="mb-3 text-sm font-semibold text-slate-900">
                    2. Requirement Breakdown ({analysis.summaryTitle})
                  </h2>
                  <div className="space-y-3">
                    {analysis.requirements.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-lg border border-slate-200 bg-slate-50/50 p-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-medium text-slate-500">
                              {item.category}
                            </span>
                            <span className="text-sm font-medium text-slate-900">
                              {item.title}
                            </span>
                          </div>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${statusBadge(
                              item.status
                            )}`}
                          >
                            {item.status}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs text-slate-600">{item.note}</p>
                        {item.quote && (
                          <p className="mt-1.5 rounded border border-slate-100 bg-white px-2.5 py-1.5 text-xs text-slate-700 italic">
                            Quote: &ldquo;{item.quote}&rdquo;
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Deliverables Checklist */}
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <h2 className="mb-3 text-sm font-semibold text-slate-900">
                    3. Deliverables Checklist
                  </h2>
                  <ul className="space-y-2">
                    {analysis.checklist.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-start gap-2.5 rounded-lg border border-slate-100 bg-slate-50/60 px-3 py-2"
                      >
                        <input
                          type="checkbox"
                          checked={item.checked}
                          onChange={() => handleToggleChecklist(item.id)}
                          className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-slate-900"
                        />
                        <span
                          className={`flex-1 text-sm ${
                            item.checked
                              ? 'text-slate-400 line-through'
                              : 'text-slate-800'
                          }`}
                        >
                          {item.label}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                            item.status === 'confirmed'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {item.status === 'confirmed' ? 'Confirmed' : 'TBC'}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Prioritised Client Questions */}
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <h2 className="text-sm font-semibold text-slate-900">
                      4. Questions for the Client ({analysis.questions.length})
                    </h2>
                    {analysis.questions.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          const text = analysis.questions
                            .map((q, idx) => `${idx + 1}. [${q.priority}] ${q.question}`)
                            .join('\n');
                          handleCopy(text, 'questions');
                        }}
                        className="rounded-md border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-100"
                      >
                        {copiedTarget === 'questions' ? 'Copied!' : 'Copy Questions'}
                      </button>
                    )}
                  </div>

                  {analysis.questions.length === 0 ? (
                    <p className="text-sm text-slate-500">
                      No critical follow-up questions generated.
                    </p>
                  ) : (
                    <ol className="space-y-2.5">
                      {analysis.questions.map((q, idx) => (
                        <li
                          key={q.id}
                          className="rounded-lg border border-slate-200 bg-slate-50/50 p-3"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-sm font-medium text-slate-900">
                              {idx + 1}. {q.question}
                            </p>
                            <span
                              className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-medium ${priorityBadge(
                                q.priority
                              )}`}
                            >
                              {q.priority}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-slate-500">{q.reason}</p>
                        </li>
                      ))}
                    </ol>
                  )}
                </div>

                {/* Editable Brief */}
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <h2 className="text-sm font-semibold text-slate-900">
                      5. Editable Project Brief
                    </h2>
                    <button
                      type="button"
                      onClick={() => handleCopy(editableBrief, 'brief')}
                      className="rounded-md border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-100"
                    >
                      {copiedTarget === 'brief' ? 'Copied!' : 'Copy Brief'}
                    </button>
                  </div>
                  <textarea
                    value={editableBrief}
                    onChange={(e) => handleBriefChange(e.target.value)}
                    rows={10}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs leading-relaxed text-slate-800 outline-none focus:border-slate-400 focus:bg-white"
                  />
                </div>
              </>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
