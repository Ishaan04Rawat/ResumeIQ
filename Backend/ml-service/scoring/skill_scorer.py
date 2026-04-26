from sentence_transformers import SentenceTransformer, util
import re

model = SentenceTransformer('all-MiniLM-L6-v2')

SKILL_CATEGORIES = {
    "frontend": [
        "react", "vue", "angular", "html", "css", "tailwind", "javascript", "typescript", 
        "nextjs", "svelte", "jquery", "bootstrap", "sass", "scss", "webpack", "babel", 
        "vite", "redux", "mobx", "zustand", "recoil", "material-ui", "chakra ui", "three.js"
    ],
    "backend": [
        "nodejs", "express", "django", "flask", "fastapi", "spring", "graphql", "rest api", 
        "ruby on rails", "laravel", "asp.net", "php", "java", "c#", "go", "golang", "rust", 
        "ruby", "scala", "kotlin", "nestjs", "microservices", "grpc", "apollo", "mvc"
    ],
    "database": [
        "mongodb", "postgresql", "mysql", "redis", "elasticsearch", "firebase", "sqlite", 
        "oracle", "sql server", "cassandra", "dynamodb", "couchdb", "neo4j", "mariadb", 
        "supabase", "prisma", "typeorm", "sqlalchemy", "mongoose", "sql", "nosql"
    ],
    "devops": [
        "docker", "kubernetes", "aws", "gcp", "azure", "ci/cd", "jenkins", "github actions", 
        "terraform", "ansible", "gitlab ci", "circleci", "travis ci", "prometheus", "grafana", 
        "datadog", "linux", "bash", "powershell", "nginx", "apache", "splunk"
    ],
    "ml_ai": [
        "python", "tensorflow", "pytorch", "scikit-learn", "nlp", "bert", "pandas", "numpy", 
        "keras", "opencv", "huggingface", "llm", "generative ai", "xgboost", "lightgbm", 
        "seaborn", "matplotlib", "spacy", "nltk", "scipy", "machine learning", "deep learning"
    ],
    "mobile": [
        "react native", "flutter", "swift", "kotlin", "ios", "android", "xamarin", "dart", 
        "objective-c", "expo", "capacitor", "ionic"
    ],
    "tools": [
        "git", "github", "postman", "figma", "jira", "confluence", "trello", "agile", "scrum", 
        "kanban", "bitbucket", "gitlab", "swagger", "openapi", "docker compose"
    ]
}


def extract_skills(text: str) -> list:
    text_lower = text.lower()
    found = []
    for category, skills in SKILL_CATEGORIES.items():
        for skill in skills:
            if re.search(r'\b' + re.escape(skill) + r'\b', text_lower):
                found.append({"skill": skill, "category": category})
    return found


def calculate_skill_score(resume_text: str, jd_text: str) -> dict:
    resume_skills = [s["skill"] for s in extract_skills(resume_text)]
    jd_skills = [s["skill"] for s in extract_skills(jd_text)]

    exact_matches = [s for s in jd_skills if s in resume_skills]
    unmatched_jd = [s for s in jd_skills if s not in exact_matches]
    unmatched_resume = [s for s in resume_skills if s not in exact_matches]

    semantic_matches = []
    if unmatched_jd and unmatched_resume:
        jd_embs = model.encode(unmatched_jd)
        res_embs = model.encode(unmatched_resume)
        sim_matrix = util.cos_sim(jd_embs, res_embs)
        for i, jd_skill in enumerate(unmatched_jd):
            best_score = sim_matrix[i].max().item()
            best_idx = sim_matrix[i].argmax().item()
            if best_score > 0.75:
                semantic_matches.append({
                    "jd_skill": jd_skill,
                    "resume_skill": unmatched_resume[best_idx],
                    "similarity": round(best_score * 100, 2)
                })

    semantically_matched = [m["jd_skill"] for m in semantic_matches]
    missing_skills = [
        s for s in unmatched_jd if s not in semantically_matched
    ]

    total = len(jd_skills) or 1
    matched = len(exact_matches) + len(semantic_matches)
    score = round(min(100, (matched / total) * 100), 2)

    return {
        "score": score,
        "exact_matches": exact_matches,
        "semantic_matches": semantic_matches,
        "missing_skills": missing_skills,
        "resume_skills": resume_skills,
        "jd_skills": jd_skills,
        "matched_count": matched,
        "total_required": total
    }
