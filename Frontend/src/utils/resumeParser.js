export const parseResumeText = (resumeText) => {
  if (!resumeText) return { name: "", contact: "", sections: [] };

  // CRITICAL: Must exactly match the backend's filtering logic so `line.index` perfectly aligns with Gemini's `line_index`
  const rawLines = resumeText.split('\n').filter(l => l.trim() !== '');
  
  const result = {
    name: "",
    contact: "",
    sections: []
  };

  let currentSection = null;
  const sectionKeywords = ['EXPERIENCE', 'EDUCATION', 'SKILLS', 'PROJECTS', 'SUMMARY', 'CERTIFICATIONS', 'LEADERSHIP', 'OBJECTIVE', 'WORK', 'ACHIEVEMENTS'];

  for (let i = 0; i < rawLines.length; i++) {
    const originalText = rawLines[i];
    const text = originalText.trim();
    if (!text) continue;

    if (!result.name) {
      result.name = text;
      continue;
    }
    
    // Group up to the first 3 lines as contact info if we haven't hit a section yet
    if (!currentSection && result.sections.length === 0 && text.length < 100 && i <= 3) {
      if (!result.contact) {
        result.contact = text;
      } else {
        result.contact += " | " + text;
      }
      continue;
    }

    const isHeaderByKeyword = sectionKeywords.some(keyword => text.toUpperCase().includes(keyword) && text.length < 40);
    const isHeaderByUppercase = text === text.toUpperCase() && text.length > 3 && text.length < 35 && !text.includes('•');
    
    if (isHeaderByKeyword || isHeaderByUppercase) {
      currentSection = {
        title: text.toUpperCase(),
        type: text.toLowerCase(),
        items: []
      };
      result.sections.push(currentSection);
      continue;
    }

    if (!currentSection) {
      currentSection = {
        title: "SUMMARY",
        type: 'summary',
        items: []
      };
      result.sections.push(currentSection);
    }

    const isExplicitBullet = text.startsWith('-') || text.startsWith('•') || text.startsWith('▪') || text.startsWith('*');
    const isSkillsSection = currentSection.title.includes('SKILL');
    const isLongSentence = text.length > 55;
    
    // Determine if it's a bullet or a structural header (Job Title / Date)
    const isBullet = isExplicitBullet || isLongSentence || isSkillsSection || text.endsWith('.');

    if (!isBullet) {
       // Treat as an item header
       const lastItem = currentSection.items[currentSection.items.length - 1];
       if (!lastItem || lastItem.bullets.length > 0) {
           currentSection.items.push({
             header: [{ index: i, text: text }],
             bullets: []
           });
       } else {
           // Append to existing header array instead of joining with pipe
           lastItem.header.push({ index: i, text: text });
       }
    } else {
       // Treat as a bullet
       if (currentSection.items.length === 0) {
          currentSection.items.push({ header: [], bullets: [] });
       }
       currentSection.items[currentSection.items.length - 1].bullets.push({
         index: i,
         text: text.replace(/^[-•▪*]\s*/, '')
       });
    }
  }

  return result;
};
