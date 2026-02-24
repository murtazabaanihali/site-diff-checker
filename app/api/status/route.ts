import { NextResponse } from "next/server";
import { db } from "@/db";
import { urls } from "@/db/schema";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY,
  baseURL: "https://openrouter.ai/api/v1",
});

export async function GET() {
  const checks = {
    database: { status: "unknown", message: "" },
    llm: { status: "unknown", message: "" },
    environment: { status: "unknown", message: "" },
  };

  // Check database connection
  try {
    await db.select().from(urls).limit(1);
    checks.database = {
      status: "healthy",
      message: "Database connection successful",
    };
  } catch (error) {
    checks.database = {
      status: "error",
      message:
        error instanceof Error ? error.message : "Database connection failed",
    };
  }

  // Check LLM connection
  try {
    const response = await openai.chat.completions.create({
      model: "openrouter/auto",
      messages: [{ role: "user", content: "Hello" }],
      max_tokens: 10,
    });

    if (response.choices[0]?.message?.content) {
      checks.llm = { status: "healthy", message: "LLM connection successful" };
    } else {
      checks.llm = { status: "error", message: "LLM response invalid" };
    }
  } catch (error) {
    checks.llm = {
      status: "error",
      message: error instanceof Error ? error.message : "LLM connection failed",
    };
  }

  // Check environment variables
  const requiredEnvVars = ["DATABASE_URL", "OPENROUTER_API_KEY"];
  const missingVars = requiredEnvVars.filter(
    (varName) => !process.env[varName],
  );

  if (missingVars.length === 0) {
    checks.environment = {
      status: "healthy",
      message: "All environment variables set",
    };
  } else {
    checks.environment = {
      status: "error",
      message: `Missing environment variables: ${missingVars.join(", ")}`,
    };
  }

  const overallStatus = Object.values(checks).every(
    (check) => check.status === "healthy",
  )
    ? "healthy"
    : Object.values(checks).some((check) => check.status === "error")
      ? "error"
      : "degraded";

  return NextResponse.json({
    status: overallStatus,
    timestamp: new Date().toISOString(),
    checks,
  });
}
