import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { GoogleGenAI, Type, type Part, type Schema } from "@google/genai";
import {
  cleanStringList,
  ExtractedProfileSchema,
  normalizeProjects,
  sanitizeExtractedUrl,
} from "@/lib/profile-schema";

const MAX_PDF_BYTES = 10 * 1024 * 1024; // 10 MB

const EXTRACTION_RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING },
    school: { type: Type.STRING },
    grade: { type: Type.STRING },
    headline: { type: Type.STRING },
    bio: { type: Type.STRING },
    skills: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    subjects: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    projects: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          type: { type: Type.STRING, enum: ["research", "project"] },
          link: { type: Type.STRING },
          tags: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
        },
        required: ["title", "description", "type", "tags"],
      },
    },
    links: {
      type: Type.OBJECT,
      properties: {
        github: { type: Type.STRING },
        linkedin: { type: Type.STRING },
        portfolio: { type: Type.STRING },
        other: { type: Type.STRING },
      },
    },
  },
  required: [
    "name",
    "school",
    "grade",
    "headline",
    "bio",
    "skills",
    "subjects",
    "projects",
    "links",
  ],
};

interface ManualProjectSeed {
  title?: string;
  link?: string;
  description?: string;
  type?: string;
}

function parseJsonSafely(raw: string): unknown {
  const trimmed = raw.trim();
  if (!trimmed) return {};
  const cleaned = trimmed
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    return {};
  }
}

export async function POST(request: Request) {
  const { isAuthenticated, userId } = await auth();
  if (!isAuthenticated || !userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let pdfBuffer: Buffer | null = null;
  let notes = "";
  let resumeText = "";
  let manualProjects: ManualProjectSeed[] = [];

  const contentType = request.headers.get("content-type") ?? "";
  try {
    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const fileEntry = formData.get("resume") ?? formData.get("file");
      const notesEntry =
        formData.get("notes") ??
        formData.get("projectDescription") ??
        formData.get("description");
      const projectsEntry =
        formData.get("projects") ?? formData.get("projectLinks");
      const resumeTextEntry = formData.get("resumeText");

      if (typeof notesEntry === "string") {
        notes = notesEntry.trim();
      }
      if (typeof resumeTextEntry === "string") {
        resumeText = resumeTextEntry.trim();
      }
      if (typeof projectsEntry === "string" && projectsEntry.trim()) {
        try {
          const parsedProjects = JSON.parse(projectsEntry);
          if (Array.isArray(parsedProjects)) {
            manualProjects = parsedProjects;
          } else {
            notes = [notes, projectsEntry].filter(Boolean).join("\n\n");
          }
        } catch {
          notes = [notes, projectsEntry].filter(Boolean).join("\n\n");
        }
      }

      if (fileEntry && typeof fileEntry !== "string" && fileEntry.size > 0) {
        if (fileEntry.size > MAX_PDF_BYTES) {
          return NextResponse.json(
            { error: "PDF file exceeds the 10 MB size limit." },
            { status: 400 }
          );
        }
        const fileName = "name" in fileEntry ? String(fileEntry.name) : "";
        const isPdf =
          fileEntry.type === "application/pdf" ||
          fileEntry.type === "" ||
          fileName.toLowerCase().endsWith(".pdf");
        if (!isPdf) {
          return NextResponse.json(
            { error: "Please upload a valid .pdf resume file." },
            { status: 400 }
          );
        }
        const arrayBuffer = await fileEntry.arrayBuffer();
        pdfBuffer = Buffer.from(arrayBuffer);
      }
    } else if (contentType.includes("application/json")) {
      const json = (await request.json()) as {
        notes?: string;
        resumeText?: string;
        projectLinks?: string;
        projectDescription?: string;
        projects?: ManualProjectSeed[];
      };
      notes = [json.notes, json.projectDescription, json.projectLinks]
        .filter((v): v is string => typeof v === "string" && v.trim().length > 0)
        .map((v) => v.trim())
        .join("\n\n");
      resumeText =
        typeof json.resumeText === "string" ? json.resumeText.trim() : "";
      manualProjects = Array.isArray(json.projects) ? json.projects : [];
    } else {
      const rawText = (await request.text()).trim();
      if (rawText) {
        notes = rawText;
      }
    }
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : String(err);
    console.error("POST /api/extract payload parse error:", errMsg, err);
    return NextResponse.json({ error: errMsg }, { status: 400 });
  }

  const validManualProjects = manualProjects.filter(
    (p) =>
      (p.title && p.title.trim()) ||
      (p.link && p.link.trim()) ||
      (p.description && p.description.trim())
  );

  if (!pdfBuffer && !notes && !resumeText && validManualProjects.length === 0) {
    return NextResponse.json({
      extracted: ExtractedProfileSchema.parse({}),
      meta: { usedPdfInlineData: false, emptyInput: true },
    });
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    const missingKeyError =
      "GEMINI_API_KEY is not configured in .env.local.";
    console.error("POST /api/extract error:", missingKeyError);
    return NextResponse.json({ error: missingKeyError }, { status: 500 });
  }

  const projectSummaryBlock =
    validManualProjects.length > 0
      ? validManualProjects
          .map(
            (p, idx) =>
              `Project ${idx + 1}: title="${p.title ?? ""}", type="${p.type ?? "project"}", link="${p.link ?? ""}", description="${p.description ?? ""}"`
          )
          .join("\n")
      : "None provided.";

  const prompt = `You are building a structured student researcher profile for the Buildemics Student Public Directory (school students doing real research with PhD mentors or independent STEM/humanities projects).

Extract structured profile information from the provided student resume PDF and/or project inputs.
Rules:
- Never fabricate information that is not supported by the inputs.
- If a field is missing or unclear (even on messy or incomplete resumes), return "" for strings or [] for arrays.
- Format "grade" cleanly ONLY for Grades 6-12 school students (e.g. "Grade 9", "Grade 10", "Grade 11", "Grade 12"). If the resume is from a university/college student (undergraduate, bachelor's, master's, PhD, or post-high-school), return "" for "grade".
- Write a crisp, factual 1-sentence "headline" (max ~140 chars) summarizing what the student researches or builds, if enough info exists.
- Write a concise 2-3 sentence bio from the provided context.
- Categorize each project's "type" as "research" (academic paper, lab research, experiment, literature study) or "project" (software tool, hardware build, hackathon/engineering project).
- Extract concise "skills" (tools, languages, lab methods) and "subjects" (broader research domains like "AI / Machine Learning", "Biotechnology", "Climate Science", "Economics", "Robotics").
- For "links" (github, linkedin, portfolio, other), ONLY include a URL if a complete, valid URL (with domain and full path/handle, e.g. "https://github.com/username") is explicitly present in the document or inputs. Never return truncated handles, bare usernames, or guessed URLs—leave them as "" if absent. Preserve complete project URLs in each project's "link".

--- MANUAL PROJECT INPUTS ---
${projectSummaryBlock}

--- ADDITIONAL NOTES ---
${[notes, resumeText].filter(Boolean).join("\n\n") || "None provided."}`;

  const parts: Part[] = [{ text: prompt }];
  if (pdfBuffer) {
    parts.push({
      inlineData: {
        mimeType: "application/pdf",
        data: pdfBuffer.toString("base64"),
      },
    });
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: [{ role: "user", parts }],
      config: {
        responseMimeType: "application/json",
        responseSchema: EXTRACTION_RESPONSE_SCHEMA,
        temperature: 0.2,
      },
    });

    const rawJson = parseJsonSafely(response.text ?? "");
    const validated = ExtractedProfileSchema.safeParse(rawJson);
    const parsedData = validated.success
      ? validated.data
      : ExtractedProfileSchema.parse({});

    const normalized = {
      name: parsedData.name.trim(),
      school: parsedData.school.trim(),
      grade: parsedData.grade.trim(),
      headline: parsedData.headline.trim(),
      bio: parsedData.bio.trim(),
      skills: cleanStringList(parsedData.skills),
      subjects: cleanStringList(parsedData.subjects),
      projects: normalizeProjects(parsedData.projects).map((project) => ({
        ...project,
        link: sanitizeExtractedUrl(project.link),
      })),
      links: {
        github: sanitizeExtractedUrl(parsedData.links.github),
        linkedin: sanitizeExtractedUrl(parsedData.links.linkedin),
        portfolio: sanitizeExtractedUrl(parsedData.links.portfolio),
        other: sanitizeExtractedUrl(parsedData.links.other),
      },
    };

    return NextResponse.json({
      extracted: normalized,
      meta: {
        usedPdfInlineData: Boolean(pdfBuffer),
      },
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("POST /api/extract error:", errorMessage, error);
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
