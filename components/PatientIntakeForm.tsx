"use client"

import { useState } from "react"
import { Loader2, Stethoscope, ClipboardList, AlertCircle, ChevronRight, ShieldAlert, MessageCircleQuestion } from "lucide-react"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"

interface PatientData {
  name: string
  age: string
  chiefComplaint: string
  medicalHistory: string
  currentMedications: string
}

interface AnalysisResult {
  summary: string
  urgencyLevel: "routine" | "urgent" | "emergent"
  highRiskIndicators: string[]
  possibleConditions: string[]
  recommendedTests: string[]
  followUpQuestions: string[]
}

const URGENCY_CONFIG = {
  routine: { label: "Routine", className: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400" },
  urgent: { label: "Urgent", className: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400" },
  emergent: { label: "Emergent", className: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400" },
}

async function analyzePatient(data: PatientData): Promise<AnalysisResult> {
  const res = await fetch("/api/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
  if (!res.ok) {
    const { error } = await res.json().catch(() => ({ error: "Request failed" }))
    throw new Error(error ?? "Request failed")
  }
  return res.json()
}

export function PatientIntakeForm() {
  const [form, setForm] = useState<PatientData>({
    name: "",
    age: "",
    chiefComplaint: "",
    medicalHistory: "",
    currentMedications: "",
  })
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function handleChange(field: keyof PatientData) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm((prev) => ({ ...prev, [field]: e.target.value }))
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name || !form.age || !form.chiefComplaint) return
    setLoading(true)
    setError(null)
    setAnalysis(null)
    try {
      const result = await analyzePatient(form)
      setAnalysis(result)
    } catch {
      setError("Analysis failed. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const urgency = analysis ? URGENCY_CONFIG[analysis.urgencyLevel] : null

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Intake Form */}
      <Card className="shadow-sm">
        <CardHeader className="border-b">
          <div className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10">
              <ClipboardList className="size-4 text-primary" />
            </div>
            <div>
              <CardTitle>Patient Intake Form</CardTitle>
              <CardDescription>Complete all required fields before analysis</CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="pt-4">
          <form id="intake-form" onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="name">
                  Patient Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="name"
                  placeholder="Full name"
                  value={form.name}
                  onChange={handleChange("name")}
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="age">
                  Age <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="age"
                  type="number"
                  min="0"
                  max="150"
                  placeholder="Years"
                  value={form.age}
                  onChange={handleChange("age")}
                  required
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="chiefComplaint">
                Chief Complaint <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id="chiefComplaint"
                placeholder="Describe the primary reason for the visit..."
                rows={3}
                value={form.chiefComplaint}
                onChange={handleChange("chiefComplaint")}
                required
                className="resize-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="medicalHistory">Medical History</Label>
              <Textarea
                id="medicalHistory"
                placeholder="Relevant past diagnoses, surgeries, allergies, family history..."
                rows={4}
                value={form.medicalHistory}
                onChange={handleChange("medicalHistory")}
                className="resize-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="currentMedications">Current Medications</Label>
              <Textarea
                id="currentMedications"
                placeholder="List medications, dosages, and frequencies..."
                rows={3}
                value={form.currentMedications}
                onChange={handleChange("currentMedications")}
                className="resize-none"
              />
            </div>
          </form>
        </CardContent>

        <CardFooter className="justify-between gap-3">
          <p className="text-xs text-muted-foreground">
            <span className="text-destructive">*</span> Required fields
          </p>
          <Button
            type="submit"
            form="intake-form"
            disabled={loading || !form.name || !form.age || !form.chiefComplaint}
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                Run AI Analysis
                <ChevronRight />
              </>
            )}
          </Button>
        </CardFooter>
      </Card>

      {/* Analysis Results */}
      <Card className="shadow-sm">
        <CardHeader className="border-b">
          <div className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10">
              <Stethoscope className="size-4 text-primary" />
            </div>
            <div>
              <CardTitle>AI Analysis</CardTitle>
              <CardDescription>Clinical insights generated from intake data</CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="pt-4">
          {/* Empty state */}
          {!loading && !analysis && !error && (
            <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
              <div className="flex size-12 items-center justify-center rounded-full bg-muted">
                <Stethoscope className="size-5 text-muted-foreground" />
              </div>
              <p className="text-sm font-medium text-muted-foreground">No analysis yet</p>
              <p className="max-w-[220px] text-xs text-muted-foreground/70">
                Complete the intake form and click &ldquo;Run AI Analysis&rdquo; to see results here.
              </p>
            </div>
          )}

          {/* Loading state */}
          {loading && (
            <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
              <Loader2 className="size-8 animate-spin text-primary" />
              <p className="text-sm font-medium">Analyzing patient data…</p>
              <p className="text-xs text-muted-foreground">This may take a few moments</p>
            </div>
          )}

          {/* Error state */}
          {error && (
            <div className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4">
              <AlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" />
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}

          {/* Results */}
          {analysis && !loading && (
            <div className="flex flex-col gap-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Urgency</span>
                <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${urgency?.className}`}>
                  {urgency?.label}
                </span>
              </div>

              <Separator />

              <div className="flex flex-col gap-1.5">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Summary</p>
                <p className="text-sm leading-relaxed">{analysis.summary}</p>
              </div>

              {analysis.highRiskIndicators.length > 0 && (
                <>
                  <Separator />
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-1.5">
                      <ShieldAlert className="size-3.5 text-amber-600" />
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">High-Risk Indicators</p>
                    </div>
                    <ul className="flex flex-col gap-1.5">
                      {analysis.highRiskIndicators.map((flag) => (
                        <li key={flag} className="flex items-start gap-2 rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:bg-amber-900/20 dark:text-amber-300">
                          <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-amber-500" />
                          {flag}
                        </li>
                      ))}
                    </ul>
                  </div>
                </>
              )}

              <Separator />

              <div className="flex flex-col gap-2">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Possible Conditions</p>
                <div className="flex flex-wrap gap-1.5">
                  {analysis.possibleConditions.map((c) => (
                    <Badge key={c} variant="secondary" className="text-xs font-normal">
                      {c}
                    </Badge>
                  ))}
                </div>
              </div>

              <Separator />

              <div className="flex flex-col gap-2">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Recommended Tests</p>
                <ul className="flex flex-col gap-1">
                  {analysis.recommendedTests.map((t) => (
                    <li key={t} className="flex items-center gap-2 text-sm">
                      <span className="size-1.5 shrink-0 rounded-full bg-primary" />
                      {t}
                    </li>
                  ))}
                </ul>
              </div>

              {analysis.followUpQuestions.length > 0 && (
                <>
                  <Separator />
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-1.5">
                      <MessageCircleQuestion className="size-3.5 text-muted-foreground" />
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Follow-Up Questions</p>
                    </div>
                    <ol className="flex flex-col gap-1.5 pl-1">
                      {analysis.followUpQuestions.map((q, i) => (
                        <li key={q} className="flex items-start gap-2 text-sm">
                          <span className="mt-0.5 shrink-0 text-xs font-semibold tabular-nums text-muted-foreground">{i + 1}.</span>
                          {q}
                        </li>
                      ))}
                    </ol>
                  </div>
                </>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
