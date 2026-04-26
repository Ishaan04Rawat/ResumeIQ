from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from nltk.corpus import stopwords
from nltk.stem import WordNetLemmatizer
import re

lemmatizer = WordNetLemmatizer()
stop_words = set(stopwords.words('english'))


def preprocess(text: str) -> str:
    text = text.lower()
    text = re.sub(r'[^a-z\s]', ' ', text)
    tokens = text.split()
    tokens = [
        lemmatizer.lemmatize(t)
        for t in tokens
        if t not in stop_words and len(t) > 2
    ]
    return ' '.join(tokens)


def calculate_tfidf_score(resume_text: str, jd_text: str) -> dict:
    resume_clean = preprocess(resume_text)
    jd_clean = preprocess(jd_text)

    vectorizer = TfidfVectorizer(
        ngram_range=(1, 2),
        max_features=5000,
        sublinear_tf=True
    )

    tfidf_matrix = vectorizer.fit_transform([resume_clean, jd_clean])
    similarity = cosine_similarity(
        tfidf_matrix[0:1],
        tfidf_matrix[1:2]
    )[0][0]

    feature_names = vectorizer.get_feature_names_out()
    jd_vector = tfidf_matrix[1].toarray()[0]
    resume_vector = tfidf_matrix[0].toarray()[0]

    missing = []
    for i, score in enumerate(jd_vector):
        if score > 0.1 and resume_vector[i] == 0:
            missing.append(feature_names[i])

    missing = sorted(
        missing,
        key=lambda x: jd_vector[list(feature_names).index(x)],
        reverse=True
    )[:15]

    return {
        "score": round(similarity * 100, 2),
        "missing_terms": missing
    }
