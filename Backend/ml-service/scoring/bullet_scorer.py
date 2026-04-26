import re
import spacy

nlp = spacy.load("en_core_web_sm")

STRONG_VERBS = [
    "developed", "built", "designed", "architected", "engineered",
    "optimized", "reduced", "increased", "improved", "automated",
    "deployed", "launched", "led", "managed", "delivered",
    "implemented", "created", "established", "generated", "scaled"
]

WEAK_PHRASES = [
    "was responsible for", "was involved in", "helped with",
    "assisted in", "worked on", "participated in", "tried to"
]

METRIC_PATTERNS = [
    r'\d+\s*%', r'\d+x\b', r'\$\d+',
    r'\d+\s*(users|requests|ms|seconds|hours|days|kb|mb|gb|commits)'
]


def score_bullet(bullet: str) -> dict:
    bullet_lower = bullet.lower().strip()
    doc = nlp(bullet)
    score = 0
    issues = []

    first_token = doc[0].lemma_.lower() if doc else ""
    if first_token in STRONG_VERBS:
        score += 25
    elif any(p in bullet_lower for p in WEAK_PHRASES):
        issues.append("weak_verb")
    else:
        score += 10

    has_metric = any(
        re.search(p, bullet_lower, re.IGNORECASE)
        for p in METRIC_PATTERNS
    )
    if has_metric:
        score += 30
    else:
        issues.append("no_quantification")

    is_passive = any(p in bullet_lower for p in WEAK_PHRASES)
    if not is_passive:
        score += 20
    else:
        issues.append("passive_language")

    word_count = len(bullet.split())
    if 10 <= word_count <= 25:
        score += 15
    elif word_count < 10:
        issues.append("too_short")
    else:
        issues.append("too_long")

    has_specificity = any(
        t.pos_ == "PROPN" or t.ent_type_ in ["ORG", "PRODUCT"]
        for t in doc
    )
    if has_specificity:
        score += 10

    return {
        "text": bullet,
        "score": score,
        "quality": (
            "strong" if score >= 70 else
            "average" if score >= 40 else
            "weak"
        ),
        "issues": issues,
        "has_metrics": has_metric,
        "is_passive": is_passive,
        "word_count": word_count
    }


def score_all_bullets(bullets: list) -> dict:
    if not bullets:
        return {
            "bullets": [], "average_score": 0,
            "strong_count": 0, "average_count": 0,
            "weak_count": 0, "total": 0
        }
    scored = [score_bullet(b) for b in bullets]
    avg = sum(b["score"] for b in scored) / len(scored)
    return {
        "bullets": scored,
        "average_score": round(avg, 2),
        "strong_count": len([b for b in scored if b["quality"] == "strong"]),
        "average_count": len([b for b in scored if b["quality"] == "average"]),
        "weak_count": len([b for b in scored if b["quality"] == "weak"]),
        "total": len(scored)
    }
