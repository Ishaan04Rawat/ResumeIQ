import React, { useState } from 'react';
import '../features/interview/style/resume-renderer.scss';

function HighlightedLine({ lineData, heatmapMatch, activeFilter, isHeader }) {
  const [showTooltip, setShowTooltip] = useState(false);
  
  const isDimmed = activeFilter !== 'all' && heatmapMatch?.score !== activeFilter;

  const Tag = isHeader ? 'div' : 'li';
  const headerClass = isHeader ? 'highlight-line--header' : '';

  return (
    <div className="highlight-line-wrapper" style={{ position: 'relative' }}
         onMouseEnter={() => setShowTooltip(true)}
         onMouseLeave={() => setShowTooltip(false)}>
      
      <Tag className={`highlight-line ${headerClass} ${heatmapMatch ? `highlight-line--${heatmapMatch.score}` : ''} ${isDimmed ? 'highlight-line--dimmed' : ''}`}>
        {lineData.text}
      </Tag>

      {showTooltip && heatmapMatch && !isDimmed && (
        <div className="highlight-tooltip">
          <span className={`tooltip-badge tooltip-badge--${heatmapMatch.score}`}>
            {heatmapMatch.issue_type?.replace(/_/g, ' ')}
          </span>

          <p className="tooltip-reason">
            {heatmapMatch.reason}
          </p>

          {heatmapMatch.score !== 'green' && heatmapMatch.suggestion && (
            <div className="tooltip-suggestion-box">
              <p className="suggestion-header">✨ Suggested:</p>
              <p className="suggestion-text">{heatmapMatch.suggestion}</p>
              <button
                onClick={() => navigator.clipboard.writeText(heatmapMatch.suggestion)}
                className="suggestion-copy-btn">
                📋 Copy
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function ResumeRenderer({ resumeData, heatmapData, activeFilter }) {
  const getLineScore = (lineIndex, lineText) => {
    return heatmapData?.find(h => {
      if (h.line_index !== undefined) {
        return h.line_index === lineIndex;
      }
      if (h.text && lineText) {
        const cleanA = h.text.toLowerCase().replace(/[^a-z0-9]/g, '');
        const cleanB = lineText.toLowerCase().replace(/[^a-z0-9]/g, '');
        return cleanA.length > 5 && (cleanA.includes(cleanB) || cleanB.includes(cleanA));
      }
      return false;
    });
  };

  if (!resumeData) return null;

  return (
    <div className="resume-renderer-container">
      <header className="resume-header">
        <h1>{resumeData.name}</h1>
        <p>{resumeData.contact}</p>
      </header>

      {resumeData.sections.map((section, sIdx) => (
        <section key={sIdx} className="resume-section">
          <h2 className="resume-section-title">
            {section.title}
          </h2>
          
          <div className="resume-section-content">
            {section.items.map((item, iIdx) => (
              <div key={iIdx} className="resume-item">
                {item.header && item.header.length > 0 && (
                  <div className="resume-item-header-group">
                    {item.header.map((hLine, hIdx) => (
                      <HighlightedLine 
                        key={`h-${hIdx}`}
                        lineData={hLine}
                        heatmapMatch={getLineScore(hLine.index, hLine.text)}
                        activeFilter={activeFilter}
                        isHeader={true}
                      />
                    ))}
                  </div>
                )}
                
                {item.bullets && item.bullets.length > 0 && (
                  <ul className="resume-bullets">
                    {item.bullets.map((bullet, bIdx) => (
                      <HighlightedLine 
                        key={bIdx}
                        lineData={bullet}
                        heatmapMatch={getLineScore(bullet.index, bullet.text)}
                        activeFilter={activeFilter}
                        isHeader={false}
                      />
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
