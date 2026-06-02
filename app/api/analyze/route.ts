import Anthropic from "@anthropic-ai/sdk"

const client = new Anthropic()

const SYSTEM_PROMPT = `You are a clinical decision-support assistant helping healthcare providers triage and evaluate patient cases. You will be given structured patient intake data and must produce a concise, accurate clinical analysis.

Guidelines:
- Be factual and conservative. Flag anything that warrants urgent attention.
- High-risk indicators should highlight red flags: symptom combinations, medication interactions, age-related concerns, or history that changes the clinical picture.
- Possible conditions should reflect a reasonable differential, not an exhaustive one.
- Recommended tests should be appropriate for the chief complaint and history.
- Follow-up questions should clarify the diagnosis or rule out serious causes.
- Urgency levels: "routine" (can wait for scheduled appointment), "urgent" (needs evaluation within hours), "emergent" (needs immediate emergency care).
- You are an assistant, not a treating physician. This output supports — it does not replace — clinical judgment.`

const analysisTool: Anthropic.Tool = {
  name: "patient_analysis",
  description: "Structured clinical analysis of patient intake data",
  input_schema: {
    type: "object" as const,
    properties: {
      summary: {
        type: "string",
        description: "2-3 sentence plain-language summary of the case for the provider",
      },
      urgencyLevel: {
        type: "string",
        enum: ["routine", "urgent", "emergent"],
        description: "Clinical urgency level",
      },
      highRiskIndicators: {
        type: "array",
        items: { type: "string" },
        description: "Red flags or high-risk findings from the intake data (empty array if none)",
      },
      possibleConditions: {
        type: "array",
        items: { type: "string" },
        description: "Differential diagnosis considerations given the complaint and history",
      },
      recommendedTests: {
        type: "array",
        items: { type: "string" },
        description: "Diagnostic tests or assessments appropriate for this presentation",
      },
      followUpQuestions: {
        type: "array",
        items: { type: "string" },
        description: "Clarifying questions to ask the patient to refine the assessment",
      },
    },
    required: [
      "summary",
      "urgencyLevel",
      "highRiskIndicators",
      "possibleConditions",
      "recommendedTests",
      "followUpQuestions",
    ],
  },
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, age, chiefComplaint, medicalHistory, currentMedications } = body

    if (!name || !age || !chiefComplaint) {
      return Response.json(
        { error: "name, age, and chiefComplaint are required" },
        { status: 400 }
      )
    }

    const patientSummary = [
      `Patient: ${name}, Age: ${age}`,
      `Chief Complaint: ${chiefComplaint}`,
      medicalHistory ? `Medical History: ${medicalHistory}` : null,
      currentMedications ? `Current Medications: ${currentMedications}` : null,
    ]
      .filter(Boolean)
      .join("\n")

    const response = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1024,
      system: [
        {
          type: "text",
          text: SYSTEM_PROMPT,
          cache_control: { type: "ephemeral" },
        },
      ],
      messages: [
        {
          role: "user",
          content: `Please analyze the following patient intake data and call the patient_analysis tool with your findings:\n\n${patientSummary}`,
        },
      ],
      tools: [analysisTool],
      tool_choice: { type: "any" },
    })

    const toolUse = response.content.find((block) => block.type === "tool_use")
    if (!toolUse || toolUse.type !== "tool_use") {
      return Response.json({ error: "No analysis returned from model" }, { status: 500 })
    }

    const raw = toolUse.input as Record<string, unknown>
    return Response.json({
      summary: raw.summary ?? "",
      urgencyLevel: raw.urgencyLevel ?? "routine",
      highRiskIndicators: Array.isArray(raw.highRiskIndicators) ? raw.highRiskIndicators : [],
      possibleConditions: Array.isArray(raw.possibleConditions) ? raw.possibleConditions : [],
      recommendedTests: Array.isArray(raw.recommendedTests) ? raw.recommendedTests : [],
      followUpQuestions: Array.isArray(raw.followUpQuestions) ? raw.followUpQuestions : [],
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error"
    return Response.json({ error: message }, { status: 500 })
  }
}
