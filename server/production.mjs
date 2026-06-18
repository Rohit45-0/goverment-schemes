import "dotenv/config";
import compression from "compression";
import express from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";

const app = express();
const port = Number(process.env.PORT || 8787);
const host = process.env.HOST || "0.0.0.0";
const model = process.env.OPENAI_MODEL || "gpt-5.5";
const rootDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const distDirectory = path.join(rootDirectory, "dist");
const indexFile = path.join(distDirectory, "index.html");
const hasProductionBuild = existsSync(indexFile);
const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
      timeout: 45_000,
      maxRetries: 2
    })
  : null;

if (process.env.TRUST_PROXY === "1") app.set("trust proxy", 1);
app.disable("x-powered-by");

app.use(
  helmet({
    crossOriginEmbedderPolicy: false,
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"],
        imgSrc: ["'self'", "data:", "https:"],
        connectSrc: ["'self'"],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
        frameAncestors: ["'none'"],
        formAction: ["'self'"]
      }
    }
  })
);
app.use(compression({ threshold: 1024 }));
app.use(express.json({ limit: "16kb", strict: true }));

app.use("/api", (_request, response, next) => {
  response.setHeader("Cache-Control", "no-store");
  next();
});

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 150,
  standardHeaders: "draft-8",
  legacyHeaders: false
});
const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Too many AI requests. Please wait a few minutes and try again." }
});

app.use("/api", apiLimiter);

const nullableBoolean = z.boolean().nullable();
const nullableString = z.string().nullable();
const nullableNumber = z.number().nullable();

const ProfileExtraction = z.object({
  summary: z.string(),
  missingFields: z.array(z.string()),
  profile: z.object({
    age: nullableNumber,
    gender: z.enum(["Female", "Male", "Other"]).nullable(),
    state: nullableString,
    residence: z.enum(["Rural", "Urban"]).nullable(),
    caste: z.enum(["General", "SC", "ST", "OBC", "PVTG", "Minority"]).nullable(),
    familyIncomeAnnual: nullableNumber,
    isBpl: nullableBoolean,
    isStudent: nullableBoolean,
    isFarmer: nullableBoolean,
    isEntrepreneur: nullableBoolean,
    hasDisability: nullableBoolean,
    disabilityPercentage: nullableNumber,
    isWidow: nullableBoolean,
    hasBankAccount: nullableBoolean,
    occupation: z
      .enum([
        "Student",
        "Farmer",
        "Self-employed / entrepreneur",
        "Unorganised worker",
        "Salaried worker",
        "Senior citizen",
        "Homemaker",
        "Unemployed"
      ])
      .nullable(),
    educationLevel: z
      .enum([
        "Below 10th",
        "10th pass",
        "12th pass",
        "Undergraduate",
        "Graduate",
        "Postgraduate"
      ])
      .nullable()
  })
});

const errorMessages = {
  en: {
    missingKey: "OPENAI_API_KEY is not configured on the server.",
    invalidMessage: "Please describe the citizen in 5 to 3000 characters.",
    parseFailed: "The AI response could not be converted into a citizen profile.",
    invalidKey: "The OpenAI API key was rejected. Check OPENAI_API_KEY in .env.",
    requestFailed: "AI profile extraction failed. Please try again."
  },
  hi: {
    missingKey: "सर्वर पर OPENAI_API_KEY कॉन्फ़िगर नहीं है।",
    invalidMessage: "कृपया नागरिक का विवरण 5 से 3000 अक्षरों में दें।",
    parseFailed: "AI प्रतिक्रिया को नागरिक प्रोफ़ाइल में बदला नहीं जा सका।",
    invalidKey: "OpenAI API कुंजी अस्वीकार हुई। .env में OPENAI_API_KEY जांचें।",
    requestFailed: "AI प्रोफ़ाइल विश्लेषण विफल रहा। कृपया पुनः प्रयास करें।"
  },
  mr: {
    missingKey: "सर्व्हरवर OPENAI_API_KEY कॉन्फिगर केलेली नाही.",
    invalidMessage: "कृपया नागरिकाचे वर्णन 5 ते 3000 अक्षरांत द्या.",
    parseFailed: "AI प्रतिसादाचे नागरिक प्रोफाइलमध्ये रूपांतर करता आले नाही.",
    invalidKey: "OpenAI API की नाकारली गेली. .env मधील OPENAI_API_KEY तपासा.",
    requestFailed: "AI प्रोफाइल विश्लेषण अयशस्वी झाले. कृपया पुन्हा प्रयत्न करा."
  }
};

const responseLanguages = {
  en: "English",
  hi: "Hindi",
  mr: "Marathi"
};

function getLanguage(value) {
  return ["en", "hi", "mr"].includes(value) ? value : "en";
}

app.get("/api/health", (_request, response) => {
  response.json({
    ok: true,
    aiConfigured: Boolean(openai),
    model,
    productionBuild: hasProductionBuild
  });
});

app.post("/api/ai/profile", aiLimiter, async (request, response) => {
  const message = String(request.body?.message || "").trim();
  const language = getLanguage(request.body?.language);
  const messages = errorMessages[language];

  if (!openai) {
    return response.status(503).json({ error: messages.missingKey, code: "missing_api_key" });
  }
  if (message.length < 5 || message.length > 3000) {
    return response.status(400).json({ error: messages.invalidMessage, code: "invalid_message" });
  }

  try {
    const aiResponse = await openai.responses.parse({
      model,
      input: [
        {
          role: "system",
          content:
            "Extract an Indian citizen profile for government-scheme discovery. " +
            "Use only facts explicitly stated or clearly implied by the user. " +
            "Never guess sensitive attributes such as caste, disability, widow status, BPL status, income, or bank-account status. " +
            "Return null for unknown values. Convert monthly income to annual income only when clearly labeled monthly. " +
            "Normalize occupations and education to the provided enum values. " +
            `Write the summary in ${responseLanguages[language]}. ` +
            "The summary must say final eligibility is verified by the deterministic rule engine and official scheme authority."
        },
        {
          role: "user",
          content: message
        }
      ],
      text: {
        format: zodTextFormat(ProfileExtraction, "citizen_profile")
      }
    });

    if (!aiResponse.output_parsed) {
      return response.status(502).json({ error: messages.parseFailed, code: "parse_failed" });
    }

    return response.json({
      ...aiResponse.output_parsed,
      model
    });
  } catch (error) {
    const status = Number(error?.status) || 500;
    console.error("OpenAI profile extraction failed:", {
      status,
      type: error?.name,
      message: error?.message
    });
    return response.status(status >= 400 && status < 600 ? status : 500).json({
      error: status === 401 ? messages.invalidKey : messages.requestFailed,
      code: status === 401 ? "invalid_api_key" : "ai_request_failed"
    });
  }
});

if (hasProductionBuild) {
  app.use(
    express.static(distDirectory, {
      index: false,
      etag: true,
      lastModified: true,
      setHeaders(response, filePath) {
        const normalizedPath = filePath.replaceAll("\\", "/");
        if (normalizedPath.endsWith("/schemes.json")) {
          response.setHeader(
            "Cache-Control",
            "public, max-age=86400, stale-while-revalidate=604800"
          );
        } else if (/\/assets\/.+-[A-Za-z0-9_-]+\.(?:js|css)$/.test(normalizedPath)) {
          response.setHeader("Cache-Control", "public, max-age=31536000, immutable");
        } else {
          response.setHeader("Cache-Control", "no-cache");
        }
      }
    })
  );

  app.get("/{*path}", (_request, response) => {
    response.setHeader("Cache-Control", "no-cache");
    response.sendFile(indexFile);
  });
} else {
  console.warn("Production build not found. Run `npm run build` before `npm start`.");
}

app.use((error, _request, response, _next) => {
  console.error("Unhandled server error:", error);
  response.status(500).json({ error: "Internal server error.", code: "internal_error" });
});

const server = app.listen(port, host, () => {
  console.log(`Scheme Finder server listening on http://${host}:${port}`);
  console.log(`OpenAI configured: ${Boolean(openai)}`);
  console.log(`Production build available: ${hasProductionBuild}`);
});

function shutdown(signal) {
  console.log(`${signal} received. Closing server.`);
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
