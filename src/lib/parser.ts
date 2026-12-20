import {
  BriefAnalysis,
  ChecklistItem,
  ClientQuestion,
  RequirementItem,
  VagueTermFlag,
} from '@/types/brief';

const VAGUE_TERM_RULES: {
  pattern: RegExp;
  term: string;
  getRisk: (matched: string) => string;
  question: string;
}[] = [
  {
    pattern: /\b(modern|sleek|trendy|fresh|cool)\b/i,
    term: 'modern / sleek',
    getRisk: (matched) =>
      `"${matched}" is a subjective visual style — client and builder may imagine completely different designs.`,
    question: 'Do you have 2–3 reference websites or brand guidelines showing the style you like?',
  },
  {
    pattern: /\b(simple|minimal|basic|clean|easy)\b/i,
    term: 'simple / basic',
    getRisk: (matched) =>
      `Unclear scope — "${matched}" could mean 1 static page or a full multi-page CMS site.`,
    question: 'Exactly which pages and core actions must be included in this first version?',
  },
  {
    pattern: /\b(quickly|asap|urgent|soon|fast|immediately|at the earliest)\b/i,
    term: 'quickly / ASAP',
    getRisk: () => 'No concrete launch date or milestone schedule defined.',
    question: 'What is your exact target launch date, and are there any hard deadlines?',
  },
  {
    pattern: /\b(affordable|cheap|reasonable|low budget|budget-friendly)\b/i,
    term: 'affordable / low budget',
    getRisk: () => 'No clear budget range to align scope and technology choices.',
    question: 'What is your estimated budget range for this project?',
  },
  {
    pattern: /\b(professional|high-quality|best|world-class)\b/i,
    term: 'professional / high-quality',
    getRisk: (matched) =>
      `Vague definition of done — "${matched}" has no measurable acceptance criteria.`,
    question: 'What specific criteria will define this project as complete and ready for sign-off?',
  },
];

function extractSentenceContaining(text: string, matchIndex: number): string {
  const sentences = text.split(/(?<=[.!?])\s+|\n+/);
  let cursor = 0;
  for (const s of sentences) {
    const end = cursor + s.length;
    if (matchIndex >= cursor && matchIndex <= end + 1) {
      return s.trim();
    }
    cursor = end + 1;
  }
  return text.slice(Math.max(0, matchIndex - 20), matchIndex + 40).trim();
}

export function analyzeProjectRequest(rawInput: string): BriefAnalysis {
  const text = rawInput.trim();
  const requirements: RequirementItem[] = [];
  const vagueTerms: VagueTermFlag[] = [];
  const questions: ClientQuestion[] = [];
  const checklist: ChecklistItem[] = [];

  // 1. Flag Vague Terms
  for (const rule of VAGUE_TERM_RULES) {
    const match = text.match(rule.pattern);
    if (match && match.index !== undefined) {
      const exactQuote = extractSentenceContaining(text, match.index);
      vagueTerms.push({
        term: match[0],
        quote: exactQuote,
        risk: rule.getRisk(match[0]),
        question: rule.question,
      });
    }
  }

  // 2. Deliverables & Pages (supports hyphenated counts like "5-page" or "3-page")
  const pageMatch = text.match(/\b(\d+)[\s-]*(pages?|screens?|sections?)\b/i);
  const projectTypeMatch = text.match(/\b(website|web app|app|landing page|portfolio|dashboard|store|e-?commerce|portal)\b/i);

  if (pageMatch && pageMatch.index !== undefined) {
    const deliverableLabel = projectTypeMatch
      ? `${pageMatch[0]} ${projectTypeMatch[0]}`
      : pageMatch[0];

    requirements.push({
      id: 'del-pages',
      category: 'Deliverable',
      title: `Page/Screen Count: ${pageMatch[0]}`,
      status: 'confirmed',
      quote: extractSentenceContaining(text, pageMatch.index),
      note: 'Explicit page/screen count stated by the client.',
    });
    checklist.push({
      id: 'chk-pages',
      label: `Design & build ${deliverableLabel}`,
      status: 'confirmed',
      checked: false,
    });
  } else if (projectTypeMatch && projectTypeMatch.index !== undefined) {
    requirements.push({
      id: 'del-type',
      category: 'Deliverable',
      title: `Project Type: ${projectTypeMatch[0]}`,
      status: 'unclear',
      quote: extractSentenceContaining(text, projectTypeMatch.index),
      note: `Project type ("${projectTypeMatch[0]}") is mentioned, but exact page/screen count is not specified.`,
    });
    checklist.push({
      id: 'chk-pages',
      label: `Confirm exact pages/screens for the ${projectTypeMatch[0]} (To be confirmed)`,
      status: 'tbc',
      checked: false,
    });
    questions.push({
      id: 'q-pages',
      priority: 'High',
      category: 'Deliverable',
      question: `How many pages/screens do you need for the ${projectTypeMatch[0]}, and what are their names (e.g., Home, About, Contact)?`,
      reason: 'Prevents scope creep and defines the core deliverables.',
    });
  } else {
    requirements.push({
      id: 'del-missing',
      category: 'Deliverable',
      title: 'Core Deliverable & Scope',
      status: 'missing',
      note: 'No specific deliverable, page count, or platform is clearly stated.',
    });
    checklist.push({
      id: 'chk-pages',
      label: 'Define core deliverable and page count (To be confirmed)',
      status: 'tbc',
      checked: false,
    });
    questions.push({
      id: 'q-deliverable',
      priority: 'High',
      category: 'Deliverable',
      question: 'What exact product (website, mobile app, landing page, etc.) and pages/screens should be delivered?',
      reason: 'Core scope is completely missing.',
    });
  }

  // 3. Features
  const featureMatch = text.match(/\b(contact form|login|signup|payment|checkout|cart|shopping cart|wishlist|filters|inventory|order tracking|blog|admin panel|search|booking|whatsapp|gallery|analytics|chat)\b/gi);
  if (featureMatch && featureMatch.length > 0) {
    const uniqueFeatures = Array.from(new Set(featureMatch.map((f) => f.toLowerCase())));
    requirements.push({
      id: 'feat-confirmed',
      category: 'Feature',
      title: `Requested Features: ${uniqueFeatures.join(', ')}`,
      status: 'confirmed',
      quote: uniqueFeatures.join(', '),
      note: 'Explicit features detected in the client message.',
    });
    uniqueFeatures.forEach((feat, idx) => {
      checklist.push({
        id: `chk-feat-${idx}`,
        label: `Implement ${feat} functionality`,
        status: 'confirmed',
        checked: false,
      });
    });
  } else {
    requirements.push({
      id: 'feat-missing',
      category: 'Feature',
      title: 'Functional Features',
      status: 'missing',
      note: 'No specific interactive features or integrations are listed.',
    });
    checklist.push({
      id: 'chk-feat-tbc',
      label: 'Finalize list of required features (To be confirmed)',
      status: 'tbc',
      checked: false,
    });
    questions.push({
      id: 'q-features',
      priority: 'High',
      category: 'Feature',
      question: 'What key features must the product have (e.g., contact form, login, payments, booking, admin panel)?',
      reason: 'No functional requirements were mentioned in the request.',
    });
  }

  // 4. Timeline / Deadline
  const dateMatch = text.match(/\b(\d{1,2}\s*(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*|\d+\s*(days?|weeks?|months?)|(by\s+)?(monday|tuesday|wednesday|thursday|friday|saturday|sunday|tomorrow|next\s+week))\b/i);
  const vagueTimeMatch = text.match(/\b(quickly|asap|urgent|soon|fast)\b/i);

  if (dateMatch && dateMatch.index !== undefined) {
    requirements.push({
      id: 'time-confirmed',
      category: 'Timeline',
      title: `Target Timeline: ${dateMatch[0]}`,
      status: 'confirmed',
      quote: extractSentenceContaining(text, dateMatch.index),
      note: 'Specific deadline or duration stated.',
    });
    checklist.push({
      id: 'chk-time',
      label: `Deliver within target timeline: ${dateMatch[0]}`,
      status: 'confirmed',
      checked: false,
    });
  } else if (vagueTimeMatch && vagueTimeMatch.index !== undefined) {
    requirements.push({
      id: 'time-unclear',
      category: 'Timeline',
      title: `Unclear Deadline ("${vagueTimeMatch[0]}")`,
      status: 'unclear',
      quote: extractSentenceContaining(text, vagueTimeMatch.index),
      note: 'Urgency is expressed without a concrete date or duration.',
    });
    checklist.push({
      id: 'chk-time',
      label: 'Confirm target launch date (To be confirmed)',
      status: 'tbc',
      checked: false,
    });
    questions.push({
      id: 'q-time',
      priority: 'High',
      category: 'Timeline',
      question: `You mentioned "${vagueTimeMatch[0]}" — what exact launch date or timeframe are you aiming for?`,
      reason: 'Schedule cannot be planned without a firm date.',
    });
  } else {
    requirements.push({
      id: 'time-missing',
      category: 'Timeline',
      title: 'Deadline / Launch Date',
      status: 'missing',
      note: 'No timeline, duration, or deadline mentioned.',
    });
    checklist.push({
      id: 'chk-time',
      label: 'Agree on milestone dates and launch deadline (To be confirmed)',
      status: 'tbc',
      checked: false,
    });
    questions.push({
      id: 'q-time',
      priority: 'High',
      category: 'Timeline',
      question: 'When do you need this completed and launched?',
      reason: 'Timeline is missing from the initial request.',
    });
  }

  // 5. Content & Assets Responsibility
  const contentMatch = text.match(
    /\b(i will provide|we will provide|we'll provide|provided by us|will be provided|we have (the )?content|content ready|logo ready|assets ready|write copy|need content|copywriting)\b/i
  );
  if (contentMatch && contentMatch.index !== undefined) {
    requirements.push({
      id: 'content-info',
      category: 'Content',
      title: 'Content & Assets Ownership',
      status: 'confirmed',
      quote: extractSentenceContaining(text, contentMatch.index),
      note: 'Content responsibility was explicitly addressed.',
    });
  } else {
    requirements.push({
      id: 'content-missing',
      category: 'Content',
      title: 'Content, Copy & Brand Assets',
      status: 'missing',
      note: 'It is unclear who will provide text copy, images, and logo.',
    });
    checklist.push({
      id: 'chk-content',
      label: 'Receive final text, images, and logo (To be confirmed)',
      status: 'tbc',
      checked: false,
    });
    questions.push({
      id: 'q-content',
      priority: 'Medium',
      category: 'Content',
      question: 'Will you provide the final text, images, and logo, or should content creation be included?',
      reason: 'Waiting for content is one of the most common causes of project delays.',
    });
  }

  // 6. Budget (supports ranges like "$400–$500" or "$400-$500")
  const budgetMatch = text.match(
  /(\$|₹|rs\.?|inr|usd)\s*[\d,]+k?(?:\s*[–-]\s*(\$|₹|rs\.?|inr|usd)?\s*[\d,]+k?)?|\b\d+k(?:\s*[–-]\s*\d+k)?\s*(budget|rupees|dollars)?\b/i
);

  if (budgetMatch && budgetMatch.index !== undefined) {
    requirements.push({
      id: 'budget-confirmed',
      category: 'Budget',
      title: `Budget Mentioned: ${budgetMatch[0]}`,
      status: 'confirmed',
      quote: extractSentenceContaining(text, budgetMatch.index),
      note: 'Explicit budget figure found in request.',
    });
  } else {
    requirements.push({
      id: 'budget-missing',
      category: 'Budget',
      title: 'Budget Range',
      status: 'missing',
      note: 'No budget or price range was specified.',
    });
    questions.push({
      id: 'q-budget',
      priority: 'Medium',
      category: 'Budget',
      question: 'What is your target budget range for this project?',
      reason: 'Helps align scope and feature priority.',
    });
  }

  // 7. Definition of Done / Hosting
  const doneMatch = text.match(/\b(deploy|hosting|domain|seo|mobile responsive|launch|handover|source code)\b/i);
  if (doneMatch && doneMatch.index !== undefined) {
    requirements.push({
      id: 'done-confirmed',
      category: 'Definition of Done',
      title: `Handover / Constraint: ${doneMatch[0]}`,
      status: 'confirmed',
      quote: extractSentenceContaining(text, doneMatch.index),
      note: 'Explicit handover or technical constraint stated.',
    });
  } else {
    requirements.push({
      id: 'done-missing',
      category: 'Definition of Done',
      title: 'Definition of Done & Hosting',
      status: 'missing',
      note: 'No mention of deployment, domain/hosting setup, or final sign-off criteria.',
    });
    questions.push({
      id: 'q-done',
      priority: 'Low',
      category: 'Definition of Done',
      question: 'Do you need help with domain/hosting setup and deployment, or only the finished code/design?',
      reason: 'Clarifies where the builder’s responsibility ends.',
    });
  }

  // Build Editable Brief (STRICTLY confirmed facts, unresolved marked "To be confirmed")
  const confirmedLines = requirements
    .filter((r) => r.status === 'confirmed')
    .map((r) => `- ${r.title} (Quote: "${r.quote}")`);

  const tbcLines = requirements
    .filter((r) => r.status !== 'confirmed')
    .map((r) => `- ${r.title}: To be confirmed`);

  const editableBrief = [
    `PROJECT BRIEF (DRAFT)`,
    `Original Request: "${text}"`,
    ``,
    `1. CONFIRMED REQUIREMENTS`,
    confirmedLines.length > 0 ? confirmedLines.join('\n') : `- None explicitly confirmed yet.`,
    ``,
    `2. UNRESOLVED / TO BE CONFIRMED`,
    tbcLines.length > 0 ? tbcLines.join('\n') : `- All core items confirmed.`,
    ``,
    `3. NEXT STEP`,
    `Send the client questions below to lock down scope before quoting or starting work.`,
  ].join('\n');

  const summaryTitle = projectTypeMatch
    ? `${projectTypeMatch[0].charAt(0).toUpperCase() + projectTypeMatch[0].slice(1)} Project Brief`
    : 'Client Project Brief';

  return {
    originalRequest: text,
    summaryTitle,
    requirements,
    vagueTerms,
    checklist,
    questions,
    editableBrief,
    analyzedAt: new Date().toLocaleTimeString(),
  };
}
