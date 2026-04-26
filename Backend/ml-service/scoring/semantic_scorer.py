from sentence_transformers import SentenceTransformer, util

model = SentenceTransformer('all-MiniLM-L6-v2')


def calculate_semantic_score(resume_text: str, jd_text: str) -> dict:
    resume_emb = model.encode(resume_text, convert_to_tensor=True)
    jd_emb = model.encode(jd_text, convert_to_tensor=True)
    similarity = util.cos_sim(resume_emb, jd_emb).item()
    score = round(max(0, min(100, similarity * 100)), 2)
    return {
        "score": score,
        "interpretation": (
            "Strong semantic match" if score > 75 else
            "Moderate semantic match" if score > 50 else
            "Weak semantic match"
        )
    }


def find_most_relevant_bullets(bullets: list, jd_text: str) -> list:
    if not bullets:
        return []
    jd_emb = model.encode(jd_text, convert_to_tensor=True)
    bullet_embs = model.encode(bullets, convert_to_tensor=True)
    scores = util.cos_sim(bullet_embs, jd_emb)
    return sorted([
        {"bullet": bullets[i],
         "relevance_score": round(scores[i][0].item() * 100, 2)}
        for i in range(len(bullets))
    ], key=lambda x: x["relevance_score"], reverse=True)[:5]
