import { NextResponse } from "next/server";
import { getWorkspaceContext } from "@/lib/api/workspace-context";
import { generateGeminiText, GeminiError } from "@/lib/ai/gemini";

type JsonRecord = Record<string, unknown>;
type AiAction =
  | "assistant"
  | "business-analysis"
  | "icp-recommendations"
  | "content-generation";

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readText(value: unknown, maxLength: number) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function boundedRecord(value: unknown) {
  if (!isRecord(value)) return {};
  const result: JsonRecord = {};
  for (const [key, field] of Object.entries(value)) {
    if (typeof field === "string") {
      result[key] = field.slice(0, 1000);
    } else if (Array.isArray(field)) {
      result[key] = field
        .filter((item): item is string => typeof item === "string")
        .slice(0, 10)
        .map((item) => item.slice(0, 120));
    } else if (
      typeof field === "number" ||
      typeof field === "boolean" ||
      field === null
    ) {
      result[key] = field;
    }
  }
  return result;
}

function boundedRows(value: unknown) {
  return Array.isArray(value)
    ? value.slice(0, 10).map((item) => boundedRecord(item))
    : [];
}

function summarizeRecords(value: unknown, keys: string[]) {
  if (!Array.isArray(value)) return [];
  return value.slice(0, 10).map((item) => {
    if (!isRecord(item)) return {};
    return Object.fromEntries(
      keys.flatMap((key) => {
        const field = item[key];
        return typeof field === "string" && field.trim()
          ? [[key, field.trim().slice(0, 300)]]
          : [];
      }),
    );
  });
}

export async function POST(request: Request) {
  const context = await getWorkspaceContext();
  if ("error" in context) return context.error;

  const rawBody = await request.text();
  if (rawBody.length > 20_000) {
    return NextResponse.json(
      { error: "AI request is too large.", code: "REQUEST_TOO_LARGE" },
      { status: 413 },
    );
  }

  let body: unknown;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return NextResponse.json(
      { error: "Request body must be valid JSON.", code: "INVALID_JSON" },
      { status: 400 },
    );
  }

  if (!isRecord(body) || !isRecord(body.input ?? {})) {
    return NextResponse.json(
      { error: "Invalid AI request.", code: "INVALID_REQUEST" },
      { status: 400 },
    );
  }

  const actionValue = body.action;
  if (
    actionValue !== "assistant" &&
    actionValue !== "business-analysis" &&
    actionValue !== "icp-recommendations" &&
    actionValue !== "content-generation"
  ) {
    return NextResponse.json(
      { error: "Unsupported AI action.", code: "UNSUPPORTED_ACTION" },
      { status: 400 },
    );
  }
  const action: AiAction = actionValue;

  const input = isRecord(body.input) ? body.input : {};
  let prompt: string;

  if (action === "business-analysis" || action === "icp-recommendations") {
    const [
      { data: business, error: businessError },
      { data: products, error: productsError },
      { data: services, error: servicesError },
      { data: customerProfiles, error: profilesError },
    ] = await Promise.all([
      context.supabase
        .from("business_profiles")
        .select(
          "name, website_url, industry, location, description, products_services, target_categories",
        )
        .eq("organisation_id", context.organisationId)
        .maybeSingle(),
      context.supabase
        .from("products")
        .select("name, category, description, pricing_range, target_industries")
        .eq("organisation_id", context.organisationId)
        .limit(10),
      context.supabase
        .from("services")
        .select("name, category, description, pricing_range, target_industries")
        .eq("organisation_id", context.organisationId)
        .limit(10),
      context.supabase
        .from("ideal_customer_profiles")
        .select(
          "name, description, industries, countries, company_size, decision_maker_roles, keywords, status",
        )
        .eq("organisation_id", context.organisationId)
        .limit(10),
    ]);

    const dataError =
      businessError || productsError || servicesError || profilesError;
    if (dataError) {
      return NextResponse.json(
        {
          error: `Unable to load business analysis data: ${dataError.message}`,
          code: "BUSINESS_ANALYSIS_DATA_FAILED",
        },
        { status: 500 },
      );
    }

    if (!business) {
      return NextResponse.json(
        {
          error: "Save a business profile before requesting an analysis.",
          code: "BUSINESS_PROFILE_REQUIRED",
        },
        { status: 409 },
      );
    }

    const contextText = [
      `Business profile: ${JSON.stringify(boundedRecord(business))}`,
      `Products: ${JSON.stringify(boundedRows(products))}`,
      `Services: ${JSON.stringify(boundedRows(services))}`,
      `Existing ideal customer profiles: ${JSON.stringify(boundedRows(customerProfiles))}`,
    ].join("\n\n");

    prompt =
      action === "business-analysis"
        ? [
            "Prepare a practical business analysis with these sections: executive summary, positioning, strengths, gaps, offer-to-customer fit, opportunities, risks, and five prioritized next steps.",
            "Use only the supplied information. The website URL is context only; do not claim to have visited or verified it. Label uncertain points as assumptions.",
            contextText,
          ].join("\n\n")
        : [
            "Recommend three potential ideal customer profiles based only on the supplied business information. For each, provide a short name, industries, company size, decision-maker roles, geography, keywords, rationale and any assumptions. Do not invent market statistics or claim the recommendations have been saved.",
            "The website URL is context only; do not claim to have visited or verified it.",
            contextText,
          ].join("\n\n");
  } else if (action === "content-generation") {
    const topic = readText(input.topic, 1200);
    if (!topic) {
      return NextResponse.json(
        { error: "Enter a topic or brief.", code: "CONTENT_TOPIC_REQUIRED" },
        { status: 400 },
      );
    }

    prompt = [
      "Create one original marketing content draft. Return only the draft text, with a concise headline and a clear call to action.",
      `Topic or brief: ${topic}`,
      `Channel: ${readText(input.channel, 80) || "General marketing"}`,
      `Audience: ${readText(input.audience, 500) || "Not specified"}`,
    ].join("\n");
  } else {
    const question = readText(input.question, 1600);
    if (!question) {
      return NextResponse.json(
        { error: "Enter a question for the assistant.", code: "QUESTION_REQUIRED" },
        { status: 400 },
      );
    }

    const { data: workspace, error } = await context.supabase
      .from("workspace_state")
      .select("data")
      .eq("organisation_id", context.organisationId)
      .maybeSingle();
    if (error) {
      return NextResponse.json(
        {
          error: `Unable to load workspace context: ${error.message}`,
          code: "WORKSPACE_CONTEXT_FAILED",
        },
        { status: 500 },
      );
    }

    const data = isRecord(workspace?.data) ? workspace.data : {};
    const summary = {
      businessProfile: summarizeRecords(
        data.businessProfile ? [data.businessProfile] : [],
        ["name", "details"],
      ),
      products: summarizeRecords(data.products, ["name", "details"]),
      services: summarizeRecords(data.services, ["name", "details"]),
      prospects: summarizeRecords(data.prospects, [
        "company",
        "industry",
        "location",
        "stage",
      ]),
      meetings: summarizeRecords(data.meetings, ["name", "details"]),
      campaigns: summarizeRecords(data.campaigns, ["name", "details"]),
      contentDrafts: summarizeRecords(data.content, ["name", "status"]),
    };

    prompt = [
      "Answer the user's question using only this bounded workspace summary. If the summary lacks the answer, say what information is missing. Do not claim to take actions.",
      `Workspace summary: ${JSON.stringify(summary)}`,
      `User question: ${question}`,
    ].join("\n\n");
  }

  try {
    const text = await generateGeminiText(prompt);
    return NextResponse.json({ text });
  } catch (error) {
    if (error instanceof GeminiError) {
      return NextResponse.json(
        { error: error.message, code: "GEMINI_REQUEST_FAILED" },
        { status: error.status },
      );
    }
    console.error("Gemini request failed.", error);
    return NextResponse.json(
      { error: "Unable to reach Gemini. Please try again.", code: "GEMINI_UNAVAILABLE" },
      { status: 502 },
    );
  }
}
