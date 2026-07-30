import json

from app.services.ai_service import model


def analyze_compliance(document_text: str):

    prompt = f"""
    You are an expert Compliance Auditor.

    Your task is to audit the uploaded company policy document.

    Return ONLY valid JSON.

    Do NOT include markdown.
    Do NOT explain anything.
    Do NOT wrap the JSON inside ```.

    Return EXACTLY in this format:

    {{
        "score": 0,
        "risk_level": "Low",

        "passed_controls": [
            "..."
        ],

        "missing_controls": [
            "..."
        ],

        "recommendations": [
            "..."
        ]
    }}

    Scoring Rules

    100 = Enterprise grade

    80 = Good

    60 = Average

    40 = Weak

    20 = Poor

    Evaluate whether these controls exist:

    • Password Policy
    • Access Control
    • Data Privacy
    • Confidentiality
    • Leave Policy
    • Remote Work Policy
    • Incident Response
    • Security Awareness Training
    • Backup Policy
    • Acceptable Use Policy
    • Business Continuity
    • Legal Compliance
    • Anti Harassment Policy
    • Whistleblower Policy
    • Disaster Recovery

    Determine:

    1. Compliance Score

    2. Risk Level
    Choose one of:
    Low
    Medium
    High

    3. passed_controls

    List every control clearly present.

    4. missing_controls

    List every missing control.

    5. recommendations

    Write short actionable recommendations.

    Document:

    {document_text}
    """

    response = model.generate_content(prompt)

    text = response.text.strip()

    # Remove markdown code fences if Gemini adds them
    text = text.replace("```json", "")
    text = text.replace("```", "")
    text = text.strip()

    print("Gemini Compliance Response:")
    print(text)

    try:
        return json.loads(text)

    except Exception as e:

        print("JSON Parse Error:", e)
        print("Gemini returned:")
        print(text)

        return {
            "score": 0,
            "risk_level": "Unknown",
            "passed_controls": [],
            "missing_controls": [],
            "recommendations": [],
        }