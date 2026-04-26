import React from "react"

const slides = [
    {
        title: "AI-Based Resume Analysis",
        text: "The system uses AI and NLP techniques to analyze resumes and extract key information such as skills, experience, and keywords. It evaluates overall content quality and provides structured feedback.",
        icon: "🧠",
    },
    {
        title: "Resume-to-Job Matching",
        text: "The platform compares resumes with specific job descriptions to determine job-fit relevance. It ensures better alignment with industry requirements and improves chances of selection.",
        icon: "🎯",
    },
    {
        title: "Skill Gap Identification",
        text: "The system identifies missing skills, keywords, and weaknesses in the resume. It highlights areas that need improvement for better ATS compatibility and job readiness.",
        icon: "📉",
    },
    {
        title: "Interview Question Generation",
        text: "The platform provides expected technical and non-technical interview questions based on the job role. It helps candidates prepare more effectively for interviews.",
        icon: "💬",
    },
    {
        title: "Personalized Preparation Roadmap",
        text: "The system generates a structured roadmap for candidates, guiding them on skills, topics, and improvements needed. This ensures focused and efficient preparation.",
        icon: "🗺️",
    },
]

const FeatureCarousel = () => {
    const circularSlides = [ ...slides, ...slides ]

    return (
        <section className="feature-carousel card">
            <div className="carousel-track">
                {circularSlides.map((slide, index) => (
                    <article key={`${slide.title}-${index}`} className={`carousel-slide tone-${(index % 5) + 1}`}>
                        <div className="slide-icon">{slide.icon}</div>
                        <h3>{slide.title}</h3>
                        <p>{slide.text}</p>
                    </article>
                ))}
            </div>
        </section>
    )
}

export default FeatureCarousel
