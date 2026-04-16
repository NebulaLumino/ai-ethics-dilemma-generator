import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const apiKey = process.env.OPENAI_API_KEY || process.env.DEEPSEEK_API_KEY;
  
  if (!apiKey) {
    return NextResponse.json(
      { error: "API key not configured. Please set OPENAI_API_KEY or DEEPSEEK_API_KEY environment variable." },
      { status: 500 }
    );
  }

  try {
    const { scenario, perspective } = await request.json();

    if (!scenario || !perspective) {
      return NextResponse.json(
        { error: "Scenario and perspective are required" },
        { status: 400 }
      );
    }

    const isDeepSeek = !!process.env.DEEPSEEK_API_KEY;
    const baseURL = isDeepSeek ? "https://api.deepseek.com/v1" : "https://api.openai.com/v1";
    const model = isDeepSeek ? "deepseek-chat" : "gpt-4o-mini";

    const prompt = `You are an expert ethics analyst. Analyze the following ethical scenario from the perspective of "${perspective}".

SCENARIO: ${scenario}

Provide a structured analysis with the following JSON format (no markdown code blocks, just pure JSON):

{
  "summary": "A 2-3 sentence executive summary of the ethical dilemma",
  "frameworks": [
    {
      "name": "Utilitarianism",
      "description": "The greatest good for the greatest number",
      "analysis": "How this framework analyzes the scenario (2-3 sentences)"
    },
    {
      "name": "Deontology",
      "description": "Duty-based ethics and moral rules",
      "analysis": "How this framework analyzes the scenario (2-3 sentences)"
    },
    {
      "name": "Virtue Ethics",
      "description": "Character and moral virtues",
      "analysis": "How this framework analyzes the scenario (2-3 sentences)"
    }
  ],
  "recommendations": "Practical recommendations based on the analysis (3-4 sentences)"
}`;

    const response = await fetch(`${baseURL}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`API error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    
    if (!content) {
      return NextResponse.json({ error: "Failed to generate analysis" }, { status: 500 });
    }

    const parsed = JSON.parse(content);
    return NextResponse.json(parsed);
  } catch (error) {
    console.error("Generation error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Generation failed" },
      { status: 500 }
    );
  }
}