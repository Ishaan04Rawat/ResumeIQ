from scoring.tfidf_scorer import calculate_tfidf_score
from scoring.semantic_scorer import (
    calculate_semantic_score,
    find_most_relevant_bullets
)
from scoring.skill_scorer import calculate_skill_score
from scoring.bullet_scorer import score_all_bullets

WEIGHTS = {
    "semantic_similarity": 0.30,
    "skill_match": 0.25,
    "tfidf_similarity": 0.20,
    "bullet_quality": 0.15,
    "section_completeness": 0.10
}


def check_completeness(sections: list) -> dict:
    required = ["experience", "education", "skills"]
    recommended = ["projects", "summary"]
    found = [s.get("type") for s in sections]
    missing_required = [s for s in required if s not in found]
    missing_recommended = [s for s in recommended if s not in found]
    score = 100 - (len(missing_required) * 25) - (len(missing_recommended) * 10)
    return {
        "score": max(0, score),
        "missing_required": missing_required,
        "missing_recommended": missing_recommended
    }


def generate_deep_score(
    resume_text: str,
    jd_text: str,
    parsed_resume: dict
) -> dict:
    tfidf = calculate_tfidf_score(resume_text, jd_text)
    semantic = calculate_semantic_score(resume_text, jd_text)
    skills = calculate_skill_score(resume_text, jd_text)

    all_bullets = []
    for section in parsed_resume.get("sections", []):
        for item in section.get("items", []):
            for bullet in item.get("bullets", []):
                if isinstance(bullet, dict):
                    all_bullets.append(bullet.get("text", ""))
                elif isinstance(bullet, str):
                    all_bullets.append(bullet)

    # If no structured bullets found, extract bullet-like lines from resume text
    if not all_bullets:
        for line in resume_text.split('\n'):
            line = line.strip()
            if line.startswith(('•', '-', '–', '*', '▪')) or (len(line) > 20 and line[0].isupper()):
                cleaned = line.lstrip('•-–*▪ ')
                if len(cleaned) > 15:
                    all_bullets.append(cleaned)

    bullets = score_all_bullets(all_bullets)
    completeness = check_completeness(parsed_resume.get("sections", []))

    final_score = (
        semantic["score"] * WEIGHTS["semantic_similarity"] +
        skills["score"] * WEIGHTS["skill_match"] +
        tfidf["score"] * WEIGHTS["tfidf_similarity"] +
        bullets["average_score"] * WEIGHTS["bullet_quality"] +
        completeness["score"] * WEIGHTS["section_completeness"]
    )

    insights = []
    if skills["missing_skills"]:
        insights.append({
            "type": "missing_skills",
            "priority": "high",
            "message": f"Add these skills to your resume: "
                       f"{', '.join(skills['missing_skills'][:5])}"
        })
    if bullets["weak_count"] > bullets["strong_count"]:
        insights.append({
            "type": "weak_bullets",
            "priority": "high",
            "message": f"{bullets['weak_count']} bullet points "
                       f"need quantification and stronger verbs"
        })
    if tfidf["missing_terms"]:
        insights.append({
            "type": "missing_keywords",
            "priority": "medium",
            "message": f"Include these keywords: "
                       f"{', '.join(tfidf['missing_terms'][:5])}"
        })
    if completeness["missing_required"]:
        insights.append({
            "type": "missing_sections",
            "priority": "high",
            "message": f"Add missing sections: "
                       f"{', '.join(completeness['missing_required'])}"
        })

    return {
        "final_score": round(final_score, 2),
        "grade": (
            "Excellent" if final_score >= 80 else
            "Good" if final_score >= 65 else
            "Average" if final_score >= 50 else
            "Needs Work"
        ),
        "breakdown": {
            "semantic_similarity": {
                "score": semantic["score"],
                "weight": "30%",
                "interpretation": semantic["interpretation"]
            },
            "skill_match": {
                "score": skills["score"],
                "weight": "25%",
                "matched": skills["matched_count"],
                "total_required": skills["total_required"]
            },
            "keyword_relevance": {
                "score": tfidf["score"],
                "weight": "20%",
                "missing_terms": tfidf["missing_terms"]
            },
            "bullet_quality": {
                "score": bullets["average_score"],
                "weight": "15%",
                "strong": bullets["strong_count"],
                "weak": bullets["weak_count"]
            },
            "completeness": {
                "score": completeness["score"],
                "weight": "10%",
                "missing": completeness["missing_required"]
            }
        },
        "insights": insights,
        "skill_details": skills,
        "bullet_details": bullets["bullets"]
    }
