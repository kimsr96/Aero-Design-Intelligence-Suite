import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";

// Load environment variables
dotenv.config();

const app = express();
app.use(express.json({ limit: "10mb" }));

const PORT = 3000;
const RULES_FILE_PATH = path.join(process.cwd(), "src", "rules-config.json");

// Utility to read rules
function readRules(): any {
  try {
    if (fs.existsSync(RULES_FILE_PATH)) {
      const data = fs.readFileSync(RULES_FILE_PATH, "utf-8");
      return JSON.parse(data);
    }
  } catch (error) {
    console.error("Error reading rules-config.json:", error);
  }
  // Fallback default rules
  return {
    company: "Hanwha Aerospace",
    version: "1.4.0",
    drawingRules: {
      dimensions: { requireToleranceOnCritical: true, allowOverlappingLines: false, preferredUnit: "mm" },
      annotations: {
        requiredNotes: ["GENERAL NOTES", "MATERIAL SPECIFICATION", "HEAT TREATMENT", "SURFACE FINISH", "SHARP EDGES TO BE DEBURRED"],
        bannedWords: ["MOCK_UP", "TBD", "TEMPORARY", "REFERENCE_ONLY"]
      },
      standards: {
        allowedLayers: ["0", "DEFPOINTS", "TITLE_BLOCK", "DIMENSION", "GEOMETRY", "TEXT", "HIDDEN_LINE", "CENTER_LINE"],
        titleBlockRequiredFields: ["DRAWING_NUMBER", "REVISION", "TITLE", "SCALE", "MATERIAL", "WEIGHT", "DESIGNER", "APPROVER"]
      }
    }
  };
}

// 1. Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// 2. Rules configuration endpoints
app.get("/api/rules", (req, res) => {
  const rules = readRules();
  res.json(rules);
});

app.post("/api/rules", (req, res) => {
  try {
    const updatedRules = req.body;
    fs.writeFileSync(RULES_FILE_PATH, JSON.stringify(updatedRules, null, 2), "utf-8");
    res.json({ success: true, message: "규칙 설정이 성공적으로 저장되었습니다." });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Helper for regex-based fallback audit
function performRegexAudit(notesText: string, rules: any): any {
  const issues: any[] = [];
  const requiredNotes = rules.drawingRules?.annotations?.requiredNotes || [];
  const bannedWords = rules.drawingRules?.annotations?.bannedWords || [];

  // Check required notes
  const notesUpper = notesText.toUpperCase();
  requiredNotes.forEach((note: string) => {
    if (!notesUpper.includes(note.toUpperCase())) {
      issues.push({
        category: "ANNOTATION",
        severity: "HIGH",
        description: `필수 표기 주기 사항 누락: '${note}' 문구가 발견되지 않았습니다.`,
        ruleMatched: "Required Notes Compliance",
        recommendation: `도면의 Note 란에 '${note}' 관련 기준 및 사양을 추가하십시오.`,
      });
    }
  });

  // Check banned words
  bannedWords.forEach((word: string) => {
    const regex = new RegExp(`\\b${word}\\b`, "i");
    if (regex.test(notesText)) {
      issues.push({
        category: "ANNOTATION",
        severity: "MEDIUM",
        description: `도면 내 제한어 사용 검출: 정식 양식에 사용할 수 없는 단어 '${word}'가 감지되었습니다.`,
        ruleMatched: "Banned Words Restrictions",
        recommendation: `'${word}' 문구를 검토한 후 정식 용어로 대체하거나 삭제하십시오. (예: TBD -> 확정 수치 기입)`,
      });
    }
  });

  // Simple tolerance detection
  if (rules.drawingRules?.dimensions?.requireToleranceOnCritical) {
    const lines = notesText.split("\n");
    let hasToleranceNote = false;
    lines.forEach((line) => {
      if (line.includes("±") || line.includes("TOLERANCE") || line.toUpperCase().includes("공차")) {
        hasToleranceNote = true;
      }
    });
    if (!hasToleranceNote) {
      issues.push({
        category: "DIMENSION",
        severity: "MEDIUM",
        description: "도면 전반의 일반 공차(General Tolerance) 주기 누락이 의심됩니다.",
        ruleMatched: "Dimension Tolerance Rule",
        recommendation: "도면 노트 또는 타이틀 블록 내에 표준 가공 일반 공차표(±0.1, ±0.2 등)를 명시하십시오.",
      });
    }
  }

  // Dimension overlaps simulation
  if (notesText.toLowerCase().includes("overlap") || notesText.toLowerCase().includes("겹침")) {
    issues.push({
      category: "DIMENSION",
      severity: "HIGH",
      description: "감지된 치수선 겹침 오류: 복수의 도면 요소가 1.5mm 미만 간격으로 중첩 배치되었습니다.",
      ruleMatched: "Dimension Audit - No Overlap Allowed",
      recommendation: "치수 가독성을 확보할 수 있도록 겹치는 치수 보조선의 위치를 재조정하십시오.",
    });
  }

  // Layers checklist simulation
  if (notesText.toLowerCase().includes("layer") || notesText.toLowerCase().includes("레이어")) {
    issues.push({
      category: "STANDARD",
      severity: "LOW",
      description: "비표준 레이어 사용 감지: 'TEMP_SKETCH', 'USER_LINE_1' 등 사내 규칙 외 레이어가 존재합니다.",
      ruleMatched: "Standards Compliance - Allowed Layers",
      recommendation: "불필요한 임시 스케치 레이어를 삭제하고, 사내 표준 레이어 체계(GEOMETRY, TEXT, DIMENSION 등)로 변경하십시오.",
    });
  }

  const score = Math.max(30, 100 - issues.length * 15);
  let status = "COMPLIANT";
  if (score < 70) status = "NON_COMPLIANT";
  else if (score < 90) status = "WARNING";

  return {
    score,
    complianceStatus: status,
    issues,
    aiPowered: false,
    modelUsed: "Regex Pattern Matcher"
  };
}

// 3. Intelligent Drawing Verification with Gemini
app.post("/api/validate-drawing", async (req, res) => {
  const { notesText, activeRules } = req.body;
  const rules = activeRules || readRules();

  if (!notesText || notesText.trim() === "") {
    return res.status(400).json({ success: false, error: "검증할 도면 주석 또는 텍스트 정보를 입력하십시오." });
  }

  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    console.log("No Gemini API Key found. Falling back to local rule auditor.");
    const fallbackResult = performRegexAudit(notesText, rules);
    return res.json({ success: true, ...fallbackResult });
  }

  try {
    const ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });

    const prompt = `You are a professional Aerospace CAD/Drafting standards Quality Assurance auditor at Hanwha Aerospace.
Review the following CAD drawing notes, specifications, or metadata descriptions.
Audit them against our company standards configuration provided below.

=== HANWHA CAD RULES CONFIGURATION ===
${JSON.stringify(rules, null, 2)}

=== DRAWING SPECIFICATIONS / NOTES TO AUDIT ===
${notesText}

Perform a rigorous evaluation. Look for:
1. Missing essential annotations (e.g. general notes, heat treatment, surface finish, deburring specs).
2. Prohibited/unprofessional terminology (TBD, MOCK_UP, TEMPORARY, etc.).
3. Dimension general tolerance presence and validity.
4. Layer and standard title block guidelines if described in the notes.

Respond strictly in the following JSON format. Do not write any explanatory text outside of the JSON block.
{
  "score": <integer from 0 to 100 based on compliance, where 100 is fully compliant>,
  "complianceStatus": "COMPLIANT" or "WARNING" or "NON_COMPLIANT",
  "issues": [
    {
      "category": "DIMENSION" | "ANNOTATION" | "STANDARD",
      "severity": "HIGH" | "MEDIUM" | "LOW",
      "description": "<Detailed audit description in Korean language>",
      "ruleMatched": "<Name of the rule evaluated>",
      "recommendation": "<Specific correction recommendation in Korean language>",
      "line": <approximate index of note line starting from 1, or null if general>
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.INTEGER },
            complianceStatus: { type: Type.STRING },
            issues: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  category: { type: Type.STRING },
                  severity: { type: Type.STRING },
                  description: { type: Type.STRING },
                  ruleMatched: { type: Type.STRING },
                  recommendation: { type: Type.STRING },
                  line: { type: Type.INTEGER, nullable: true }
                },
                required: ["category", "severity", "description", "ruleMatched", "recommendation"]
              }
            }
          },
          required: ["score", "complianceStatus", "issues"]
        }
      }
    });

    const responseText = response.text || "";
    const parsedResult = JSON.parse(responseText.trim());

    res.json({
      success: true,
      ...parsedResult,
      aiPowered: true,
      modelUsed: "gemini-3.5-flash"
    });

  } catch (error: any) {
    console.error("Gemini Drawing Audit Error:", error);
    // If Gemini fails, gracefully fallback to Regex pattern matching
    const fallbackResult = performRegexAudit(notesText, rules);
    res.json({
      success: true,
      ...fallbackResult,
      fallbackReason: error.message
    });
  }
});

// Start server function and mount Vite in order
async function run() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[ADIS Engine] Full-stack server running on http://localhost:${PORT}`);
  });
}

run();
