# BriefReady

Turn messy client messages into clear, quote-backed project briefs.

**Live Demo:** https://briefready-3qtg.vercel.app/

---

## Features

- **Split-Screen Analysis UI:** Paste a raw client request on the left and view structured requirements side-by-side on the right.
- **Requirement Breakdown:** Categorizes deliverables, features, timelines, content ownership, budget, and definition of done into **Confirmed**, **Unclear**, or **Missing** — each backed by exact quotes from the client message.
- **Vague Term Detection:** Flags subjective or ambiguous words (e.g., *"modern"*, *"simple"*, *"quickly"*, *"ASAP"*, *"affordable"*, *"professional"*) along with the scope risk and a follow-up question.
- **Deliverables Checklist:** Auto-generated, interactive checklist distinguishing confirmed items from *To be confirmed* tasks.
- **Client Questions & Editable Brief:** Generates prioritized clarification questions and a draft project brief with one-click copy buttons.
- **Sample Prompts:** Built-in examples (*Vague Website*, *Partial Scope (Mixed)*, *E-commerce ASAP*) for quick testing.
- **Client-Side & Login-Free:** Runs entirely in the browser with `localStorage` persistence — no login or backend database required.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4
- **Deployment:** Vercel

---

## Getting Started Locally

1. Clone the repository:
   ```bash
   git clone https://github.com/itzzmuskan9343/briefready.git
   cd briefready

