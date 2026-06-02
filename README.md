# Patient Dashboard

An AI-assisted clinical intake tool that lets providers enter patient information and receive structured clinical analysis from Claude — including case summaries, high-risk flags, differential diagnosis, recommended tests, and follow-up questions.

## What it does

1. A provider fills in a patient intake form: name, age, chief complaint, medical history, and current medications.
2. Clicking **Run AI Analysis** sends the data to a Next.js API route that calls Claude via the Anthropic SDK.
3. Claude returns structured output (via tool use) displayed in a side-by-side results panel:
   - **Urgency level** — Routine, Urgent, or Emergent
   - **Case summary** — 2–3 sentence plain-language overview
   - **High-risk indicators** — red flags in the history or presentation
   - **Possible conditions** — differential diagnosis considerations
   - **Recommended tests** — appropriate diagnostic workup
   - **Follow-up questions** — clarifying questions for the provider to ask

This is a decision-support tool. It assists clinical judgment; it does not replace it.

## Tech stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| Components | shadcn/ui (radix-nova style) |
| AI model | Claude claude-sonnet-4-6 via Anthropic SDK |
| Icons | Lucide React |

## Project structure

```
app/
  api/analyze/route.ts   # POST handler — calls Claude, returns structured JSON
  page.tsx               # Root page
  layout.tsx             # Root layout
components/
  PatientIntakeForm.tsx  # Form + results panel (client component)
  ui/                    # shadcn/ui primitives
```

## Running locally

**1. Clone and install dependencies**

```bash
git clone <repo-url>
cd patient-dashboard
npm install
```

**2. Add your Anthropic API key**

Create a `.env.local` file in the project root:

```
ANTHROPIC_API_KEY=sk-ant-...
```

Get a key at [console.anthropic.com](https://console.anthropic.com).

**3. Start the dev server**

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## How the API route works

`POST /api/analyze` accepts JSON with these fields:

| Field | Required | Description |
|---|---|---|
| `name` | yes | Patient full name |
| `age` | yes | Patient age in years |
| `chiefComplaint` | yes | Primary reason for visit |
| `medicalHistory` | no | Past diagnoses, surgeries, allergies |
| `currentMedications` | no | Medications, dosages, frequencies |

It calls Claude with a cached system prompt (reducing token cost on repeated requests) and forces structured output via tool use — so the response is always valid JSON, never free-form text that needs parsing.

Example response:

```json
{
  "summary": "Jane Smith is a 67-year-old presenting with...",
  "urgencyLevel": "emergent",
  "highRiskIndicators": ["Classic ACS symptom triad: chest pain + left arm radiation + diaphoresis"],
  "possibleConditions": ["STEMI", "NSTEMI", "Aortic Dissection"],
  "recommendedTests": ["12-lead ECG — STAT", "Serial high-sensitivity Troponin"],
  "followUpQuestions": ["Is the pain constant or does it come and go?"]
}
```

## Connecting a different model

Change the `model` field in `app/api/analyze/route.ts`:

```ts
model: "claude-opus-4-8",  // more capable, slower
model: "claude-haiku-4-5-20251001",  // faster, lower cost
```

## Disclaimer

This tool is for informational and demonstration purposes only. It is not a licensed medical device and should not be used as a substitute for professional clinical judgment.
