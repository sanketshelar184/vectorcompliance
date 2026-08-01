import json
from typing import Any
from urllib import error, parse, request

from app.core.config import (
    AI_PROVIDER,
    GEMINI_API_KEY,
    GEMINI_MODEL,
    GROQ_API_KEY,
    GROQ_MODEL,
)


groq_client = None


def generate_text(
    prompt: str,
    *,
    json_mode: bool = False,
) -> str:
    """
    Central provider-independent AI function.

    AI_PROVIDER=groq:
        Groq is used first.

    AI_PROVIDER=gemini:
        Gemini is used first.

    If the selected provider fails,
    the other provider is attempted.
    """

    providers = get_provider_order()

    errors: list[str] = []

    for provider in providers:
        try:
            if provider == "groq":
                return generate_with_groq(
                    prompt=prompt,
                    json_mode=json_mode,
                )

            if provider == "gemini":
                return generate_with_gemini(
                    prompt=prompt,
                )

        except Exception as error:
            message = (
                f"{provider} failed: {error}"
            )

            errors.append(message)

            print(message)

    raise RuntimeError(
        "All AI providers failed. "
        + " | ".join(errors)
    )


def get_provider_order() -> list[str]:
    if AI_PROVIDER == "gemini":
        return ["gemini", "groq"]

    return ["groq", "gemini"]


def generate_with_groq(
    prompt: str,
    json_mode: bool = False,
) -> str:
    global groq_client

    if groq_client is None:
        from groq import Groq

        if GROQ_API_KEY:
            groq_client = Groq(
                api_key=GROQ_API_KEY
            )

    if groq_client is None:
        raise RuntimeError(
            "GROQ_API_KEY is not configured."
        )

    request_options: dict[str, Any] = {
        "model": GROQ_MODEL,
        "messages": [
            {
                "role": "system",
                "content": (
                    "You are VectorCompliance AI, "
                    "an enterprise compliance assistant."
                ),
            },
            {
                "role": "user",
                "content": prompt,
            },
        ],
        "temperature": 0.1,
    }

    if json_mode:
        request_options["response_format"] = {
            "type": "json_object"
        }

    response = (
        groq_client.chat.completions.create(
            **request_options
        )
    )

    content = (
        response.choices[0]
        .message.content
    )

    if not content:
        raise RuntimeError(
            "Groq returned an empty response."
        )

    return content.strip()


def generate_with_gemini(
    prompt: str,
) -> str:
    if not GEMINI_API_KEY:
        raise RuntimeError(
            "GEMINI_API_KEY is not configured."
        )

    model = parse.quote(GEMINI_MODEL, safe="")
    url = (
        "https://generativelanguage.googleapis.com/"
        f"v1beta/models/{model}:generateContent"
    )
    payload = {
        "contents": [
            {
                "role": "user",
                "parts": [
                    {
                        "text": prompt,
                    }
                ],
            }
        ],
        "generationConfig": {
            "temperature": 0.1,
        },
    }
    api_request = request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "x-goog-api-key": GEMINI_API_KEY,
        },
        method="POST",
    )

    try:
        with request.urlopen(api_request, timeout=60) as response:
            data = json.loads(response.read().decode("utf-8"))
    except error.HTTPError as exc:
        detail = exc.read().decode("utf-8", errors="ignore")
        raise RuntimeError(
            f"Gemini request failed ({exc.code}): {detail}"
        ) from exc
    except error.URLError as exc:
        raise RuntimeError(
            f"Gemini request failed: {exc.reason}"
        ) from exc

    candidates = data.get("candidates")

    if not isinstance(candidates, list) or not candidates:
        raise RuntimeError(
            "Gemini returned no response candidates."
        )

    parts = (
        candidates[0]
        .get("content", {})
        .get("parts", [])
    )
    content = "".join(
        str(part.get("text", ""))
        for part in parts
        if isinstance(part, dict)
    ).strip()

    if not content:
        raise RuntimeError(
            "Gemini returned an empty response."
        )

    return content


def parse_json_response(
    text: str,
) -> Any:
    cleaned = text.strip()

    cleaned = cleaned.replace(
        "```json",
        "",
    )

    cleaned = cleaned.replace(
        "```",
        "",
    )

    cleaned = cleaned.strip()

    return json.loads(cleaned)


def analyze_document(
    document_text: str,
):
    prompt = f"""
You are VectorCompliance AI.

You are an Enterprise Compliance Auditor
and Legal Document Analyst.

Analyze the entire supplied document.

Return ONLY valid JSON.
Do not use markdown.
Do not wrap the JSON inside code fences.

Return exactly this JSON structure:

{{
  "document_type": "",
  "summary": [
    "",
    "",
    "",
    "",
    ""
  ],
  "keywords": [
    "",
    "",
    "",
    ""
  ],
  "compliance": {{
    "score": 0,
    "risk_level": "Low",
    "passed_controls": [
      ""
    ],
    "missing_controls": [
      ""
    ],
    "recommendations": [
      ""
    ]
  }}
}}

Scoring rules:

100 = Enterprise Grade
80 = Good
60 = Average
40 = Weak
20 = Poor

Evaluate these controls:

- Password Policy
- Access Control
- Confidentiality
- Data Privacy
- Leave Policy
- Remote Work
- Incident Response
- Security Awareness
- Backup Policy
- Disaster Recovery
- Business Continuity
- Acceptable Use
- Legal Compliance
- Anti Harassment
- Whistleblower Policy

The summary must contain exactly
five concise points.

Document:

{document_text}
"""

    try:
        response_text = generate_text(
            prompt,
            json_mode=True,
        )

        data = parse_json_response(
            response_text
        )

        return normalize_analysis(data)

    except Exception as error:
        print(
            "Document analysis failed:",
            error,
        )

        return default_analysis()


def ask_llm(
    context: str,
    question: str,
):
    prompt = f"""
You are VectorCompliance AI.

You are an expert Legal Compliance
Assistant.

Answer only using the supplied
document context.

Rules:

1. Never invent information.
2. If the answer is missing, say:
   "I could not find this information
   in the uploaded documents."
3. Quote relevant text when useful.
4. Be concise.
5. Use bullet points when appropriate.

DOCUMENT CONTEXT:

{context}

QUESTION:

{question}

ANSWER:
"""

    return generate_text(prompt)


def generate_tasks_from_analysis(
    analysis: str,
):
    prompt = f"""
You are a compliance remediation expert.

From the compliance analysis below,
generate remediation tasks.

Return ONLY valid JSON.

The root object must contain a "tasks"
array.

Format:

{{
  "tasks": [
    {{
      "title": "Review Password Policy",
      "description": "Update the password policy.",
      "priority": "HIGH"
    }}
  ]
}}

Priority must be one of:

- LOW
- MEDIUM
- HIGH
- CRITICAL

Compliance analysis:

{analysis}
"""

    try:
        response_text = generate_text(
            prompt,
            json_mode=True,
        )

        data = parse_json_response(
            response_text
        )

        if isinstance(data, dict):
            tasks = data.get(
                "tasks",
                [],
            )

            return (
                tasks
                if isinstance(tasks, list)
                else []
            )

        if isinstance(data, list):
            return data

        return []

    except Exception as error:
        print(
            "Task generation failed:",
            error,
        )

        return []


def verify_evidence_with_ai(
    control_title: str,
    control_description: str,
    evidence_title: str,
    evidence_description: str,
    document_text: str,
):
    prompt = f"""
You are VectorCompliance AI.

You are an ISO 27001, SOC 2 and GDPR
Compliance Auditor.

Evaluate whether the supplied evidence
satisfies the compliance control.

Return ONLY valid JSON.

Return exactly:

{{
  "status": "VERIFIED",
  "confidence": 95,
  "summary": "",
  "recommendations": [
    "",
    ""
  ]
}}

Status must be one of:

- VERIFIED
- PARTIALLY_VERIFIED
- REJECTED

Confidence must be from 0 to 100.

CONTROL TITLE:

{control_title}

CONTROL DESCRIPTION:

{control_description}

EVIDENCE TITLE:

{evidence_title}

EVIDENCE DESCRIPTION:

{evidence_description}

DOCUMENT CONTENT:

{document_text}
"""

    try:
        response_text = generate_text(
            prompt,
            json_mode=True,
        )

        data = parse_json_response(
            response_text
        )

        return {
            "status": data.get(
                "status",
                "REJECTED",
            ),
            "confidence": normalize_score(
                data.get(
                    "confidence",
                    0,
                )
            ),
            "summary": str(
                data.get(
                    "summary",
                    "",
                )
            ),
            "recommendations": (
                normalize_string_list(
                    data.get(
                        "recommendations"
                    )
                )
            ),
        }

    except Exception as error:
        print(
            "Evidence verification failed:",
            error,
        )

        return {
            "status": "REJECTED",
            "confidence": 0,
            "summary": (
                "Unable to verify evidence."
            ),
            "recommendations": [
                "Retry AI verification."
            ],
        }


def verify_evidence(
    control_name: str,
    document_text: str,
):
    prompt = f"""
You are a Senior Compliance Auditor.

Evaluate whether the supplied evidence
satisfies this control.

Return ONLY valid JSON.

Format:

{{
  "verified": true,
  "confidence": 95,
  "summary": "",
  "recommendations": [
    ""
  ]
}}

Rules:

- confidence must be from 0 to 100
- verified must be true or false
- summary must be concise
- recommendations should improve
  the evidence when necessary

CONTROL:

{control_name}

DOCUMENT:

{document_text}
"""

    try:
        response_text = generate_text(
            prompt,
            json_mode=True,
        )

        data = parse_json_response(
            response_text
        )

        return {
            "verified": bool(
                data.get(
                    "verified",
                    False,
                )
            ),
            "confidence": normalize_score(
                data.get(
                    "confidence",
                    0,
                )
            ),
            "summary": str(
                data.get(
                    "summary",
                    "",
                )
            ),
            "recommendations": (
                normalize_string_list(
                    data.get(
                        "recommendations"
                    )
                )
            ),
        }

    except Exception as error:
        print(
            "Evidence verification failed:",
            error,
        )

        return {
            "verified": False,
            "confidence": 0,
            "summary": "",
            "recommendations": [],
        }


def generate_executive_summary(
    company_name: str,
    overall_score: int,
    total_documents: int,
    verified_evidence: int,
    pending_evidence: int,
    high_risk: int,
    medium_risk: int,
    low_risk: int,
):
    prompt = f"""
You are a Chief Compliance Officer.

Write a professional executive summary.

Company: {company_name}

Overall Compliance Score:
{overall_score}

Documents:
{total_documents}

Verified Evidence:
{verified_evidence}

Pending Evidence:
{pending_evidence}

High Risks:
{high_risk}

Medium Risks:
{medium_risk}

Low Risks:
{low_risk}

Write:

1. Executive Summary
2. Overall Compliance Status
3. Key Observations

Limit the response to approximately
200 words.
"""

    return generate_text(prompt)


def normalize_analysis(
    data: Any,
) -> dict[str, Any]:
    if not isinstance(data, dict):
        return default_analysis()

    compliance = data.get(
        "compliance",
        {},
    )

    if not isinstance(
        compliance,
        dict,
    ):
        compliance = {}

    summary = normalize_string_list(
        data.get("summary")
    )

    while len(summary) < 5:
        summary.append(
            "No additional finding available."
        )

    return {
        "document_type": str(
            data.get(
                "document_type",
                "Unknown",
            )
            or "Unknown"
        ),
        "summary": summary[:5],
        "keywords": (
            normalize_string_list(
                data.get("keywords")
            )
        ),
        "compliance": {
            "score": normalize_score(
                compliance.get(
                    "score",
                    0,
                )
            ),
            "risk_level": str(
                compliance.get(
                    "risk_level",
                    "Unknown",
                )
            ),
            "passed_controls": (
                normalize_string_list(
                    compliance.get(
                        "passed_controls"
                    )
                )
            ),
            "missing_controls": (
                normalize_string_list(
                    compliance.get(
                        "missing_controls"
                    )
                )
            ),
            "recommendations": (
                normalize_string_list(
                    compliance.get(
                        "recommendations"
                    )
                )
            ),
        },
    }


def default_analysis() -> dict[str, Any]:
    return {
        "document_type": "Unknown",
        "summary": [],
        "keywords": [],
        "compliance": {
            "score": 0,
            "risk_level": "Unknown",
            "passed_controls": [],
            "missing_controls": [],
            "recommendations": [],
        },
    }


def normalize_string_list(
    value: Any,
) -> list[str]:
    if value is None:
        return []

    if isinstance(value, list):
        return [
            str(item).strip()
            for item in value
            if str(item).strip()
        ]

    if isinstance(value, str):
        return [
            item.strip()
            for item in value.splitlines()
            if item.strip()
        ]

    return [str(value).strip()]


def normalize_score(
    value: Any,
) -> int:
    try:
        score = int(float(value))
    except (TypeError, ValueError):
        score = 0

    return max(
        0,
        min(
            100,
            score,
        ),
    )
