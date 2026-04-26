import React from 'react';

const BaseTemplate = ({ children, fontClass }) => (
  <div className={`w-full bg-white text-gray-900 ${fontClass} p-8 shadow-sm`} style={{ minHeight: '1056px', maxWidth: '793px', margin: '0 auto' }}>
    {children}
  </div>
);

// 1. Classic Professional (Times New Roman style)
export const TemplateClassic = ({ data }) => (
  <BaseTemplate fontClass="font-serif">
    <div className="text-center border-b-2 border-gray-800 pb-4 mb-4">
      <h1 className="text-4xl font-bold uppercase tracking-wider mb-2">{data.personal.name || "Your Name"}</h1>
      <div className="text-sm flex flex-wrap justify-center gap-x-4 text-gray-700">
        {data.personal.email && <span>{data.personal.email}</span>}
        {data.personal.phone && <span>• {data.personal.phone}</span>}
        {data.personal.location && <span>• {data.personal.location}</span>}
        {data.personal.linkedin && <span>• {data.personal.linkedin}</span>}
      </div>
    </div>

    {data.personal.summary && (
      <div className="mb-4">
        <p className="text-sm">{data.personal.summary}</p>
      </div>
    )}

    {data.experience.length > 0 && (
      <div className="mb-4">
        <h2 className="text-lg font-bold uppercase border-b border-gray-400 mb-2">Professional Experience</h2>
        {data.experience.map((exp, idx) => (
          <div key={idx} className="mb-3">
            <div className="flex justify-between font-bold">
              <span>{exp.title}</span>
              <span>{exp.startDate} - {exp.endDate}</span>
            </div>
            <div className="flex justify-between italic text-sm mb-1">
              <span>{exp.company}</span>
              <span>{exp.location}</span>
            </div>
            <ul className="list-disc list-inside text-sm pl-2">
              {exp.bullets.map((b, i) => b.trim() && <li key={i}>{b}</li>)}
            </ul>
          </div>
        ))}
      </div>
    )}

    {data.projects.length > 0 && (
      <div className="mb-4">
        <h2 className="text-lg font-bold uppercase border-b border-gray-400 mb-2">Projects</h2>
        {data.projects.map((proj, idx) => (
          <div key={idx} className="mb-3">
            <div className="font-bold">
              {proj.name} {proj.link && <span className="font-normal italic text-sm">- {proj.link}</span>}
            </div>
            <ul className="list-disc list-inside text-sm pl-2">
              {proj.bullets.map((b, i) => b.trim() && <li key={i}>{b}</li>)}
            </ul>
          </div>
        ))}
      </div>
    )}

    {data.education.length > 0 && (
      <div className="mb-4">
        <h2 className="text-lg font-bold uppercase border-b border-gray-400 mb-2">Education</h2>
        {data.education.map((edu, idx) => (
          <div key={idx} className="mb-2">
            <div className="flex justify-between font-bold">
              <span>{edu.school}</span>
              <span>{edu.startDate} - {edu.endDate}</span>
            </div>
            <div className="text-sm italic">
              {edu.degree} in {edu.field} {edu.gpa && `- GPA: ${edu.gpa}`}
            </div>
          </div>
        ))}
      </div>
    )}

    {data.skills && (
      <div className="mb-4">
        <h2 className="text-lg font-bold uppercase border-b border-gray-400 mb-2">Skills</h2>
        <p className="text-sm">{data.skills}</p>
      </div>
    )}
  </BaseTemplate>
);

// 2. Modern Minimalist (Sans-serif, clean)
export const TemplateModern = ({ data }) => (
  <BaseTemplate fontClass="font-sans">
    <div className="flex justify-between items-end border-b-2 border-blue-600 pb-4 mb-6">
      <div>
        <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">{data.personal.name || "Your Name"}</h1>
        {data.personal.summary && <p className="text-sm text-gray-500 mt-2 max-w-xl">{data.personal.summary}</p>}
      </div>
      <div className="text-right text-sm text-gray-600 flex flex-col gap-1">
        <span>{data.personal.email}</span>
        <span>{data.personal.phone}</span>
        <span>{data.personal.linkedin}</span>
        <span>{data.personal.location}</span>
      </div>
    </div>

    {data.skills && (
      <div className="mb-6">
        <h2 className="text-sm font-bold text-blue-600 uppercase tracking-widest mb-2">Skills</h2>
        <div className="flex flex-wrap gap-2">
          {data.skills.split(',').map((skill, i) => skill.trim() && (
            <span key={i} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded font-medium">{skill.trim()}</span>
          ))}
        </div>
      </div>
    )}

    {data.experience.length > 0 && (
      <div className="mb-6">
        <h2 className="text-sm font-bold text-blue-600 uppercase tracking-widest mb-3">Experience</h2>
        {data.experience.map((exp, idx) => (
          <div key={idx} className="mb-4 relative pl-4 border-l-2 border-gray-200 avoid-break">
            <div className="absolute w-2 h-2 bg-blue-600 rounded-full -left-[5px] top-1.5"></div>
            <h3 className="font-bold text-gray-900">{exp.title}</h3>
            <div className="text-sm text-gray-500 mb-2">{exp.company} | {exp.startDate} - {exp.endDate}</div>
            <ul className="text-sm text-gray-700 space-y-1">
              {exp.bullets.map((b, i) => b.trim() && <li key={i} className="flex gap-2"><span className="text-blue-500 mt-0.5">▹</span> <span>{b}</span></li>)}
            </ul>
          </div>
        ))}
      </div>
    )}

    {/* Education & Projects (Grid) */}
    <div className="grid grid-cols-2 gap-6 avoid-break">
      {data.education.length > 0 && (
        <div>
          <h2 className="text-sm font-bold text-blue-600 uppercase tracking-widest mb-3">Education</h2>
          {data.education.map((edu, idx) => (
            <div key={idx} className="mb-3">
              <h3 className="font-bold text-gray-900">{edu.school}</h3>
              <div className="text-sm text-gray-500">{edu.degree} in {edu.field}</div>
              <div className="text-xs text-gray-400">{edu.startDate} - {edu.endDate}</div>
            </div>
          ))}
        </div>
      )}
      {data.projects.length > 0 && (
        <div>
          <h2 className="text-sm font-bold text-blue-600 uppercase tracking-widest mb-3">Projects</h2>
          {data.projects.map((proj, idx) => (
            <div key={idx} className="mb-3">
              <h3 className="font-bold text-gray-900">{proj.name}</h3>
              <ul className="text-sm text-gray-700 mt-1 pl-3 list-disc">
                {proj.bullets.map((b, i) => b.trim() && <li key={i}>{b}</li>)}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  </BaseTemplate>
);

// 3. Two-Column Split
export const TemplateTwoColumn = ({ data }) => (
  <BaseTemplate fontClass="font-sans !p-0">
    <div className="flex h-full min-h-[1056px]">
      {/* Sidebar */}
      <div className="w-1/3 bg-gray-800 text-white p-6">
        <h1 className="text-3xl font-bold mb-2">{data.personal.name || "Name"}</h1>
        <div className="text-gray-300 text-sm mb-6 pb-6 border-b border-gray-600">
          <p>{data.personal.location}</p>
        </div>

        <h2 className="text-sm font-bold tracking-widest uppercase mb-4 text-gray-400">Contact</h2>
        <div className="text-sm mb-8 space-y-2">
          {data.personal.email && <p>{data.personal.email}</p>}
          {data.personal.phone && <p>{data.personal.phone}</p>}
          {data.personal.linkedin && <p className="truncate">{data.personal.linkedin}</p>}
        </div>

        {data.skills && (
          <>
            <h2 className="text-sm font-bold tracking-widest uppercase mb-4 text-gray-400">Skills</h2>
            <div className="flex flex-wrap gap-2 mb-8">
              {data.skills.split(',').map((skill, i) => skill.trim() && (
                <span key={i} className="px-2 py-1 bg-gray-700 text-white text-xs rounded">{skill.trim()}</span>
              ))}
            </div>
          </>
        )}

        {data.education.length > 0 && (
          <>
            <h2 className="text-sm font-bold tracking-widest uppercase mb-4 text-gray-400">Education</h2>
            {data.education.map((edu, idx) => (
              <div key={idx} className="mb-4 text-sm">
                <h3 className="font-bold text-white">{edu.degree}</h3>
                <p className="text-gray-300">{edu.field}</p>
                <p className="text-gray-400">{edu.school}</p>
                <p className="text-gray-500 text-xs mt-1">{edu.startDate} - {edu.endDate}</p>
              </div>
            ))}
          </>
        )}
      </div>

      {/* Main Content */}
      <div className="w-2/3 p-8 bg-white">
        {data.personal.summary && (
          <div className="mb-8">
            <h2 className="text-lg font-bold text-gray-800 border-b-2 border-gray-200 pb-2 mb-3">Profile</h2>
            <p className="text-sm text-gray-600 leading-relaxed">{data.personal.summary}</p>
          </div>
        )}

        {data.experience.length > 0 && (
          <div className="mb-8">
            <h2 className="text-lg font-bold text-gray-800 border-b-2 border-gray-200 pb-2 mb-4">Experience</h2>
            {data.experience.map((exp, idx) => (
              <div key={idx} className="mb-5 avoid-break">
                <h3 className="font-bold text-gray-900 text-lg">{exp.title}</h3>
                <div className="text-sm font-medium text-blue-600 mb-2">{exp.company} <span className="text-gray-400 font-normal">| {exp.startDate} - {exp.endDate}</span></div>
                <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
                  {exp.bullets.map((b, i) => b.trim() && <li key={i}>{b}</li>)}
                </ul>
              </div>
            ))}
          </div>
        )}

        {data.projects.length > 0 && (
          <div>
            <h2 className="text-lg font-bold text-gray-800 border-b-2 border-gray-200 pb-2 mb-4">Projects</h2>
            {data.projects.map((proj, idx) => (
              <div key={idx} className="mb-4 avoid-break">
                <h3 className="font-bold text-gray-900">{proj.name}</h3>
                <ul className="list-disc list-inside text-sm text-gray-600 mt-1">
                  {proj.bullets.map((b, i) => b.trim() && <li key={i}>{b}</li>)}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  </BaseTemplate>
);

// 4. Tech Focused (Monospace headers)
export const TemplateTech = ({ data }) => (
  <BaseTemplate fontClass="font-mono text-sm">
    <div className="border-4 border-black p-6 mb-6">
      <h1 className="text-3xl font-black uppercase mb-2">&gt; {data.personal.name || "USER_NAME"}</h1>
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div>[EMAIL]: {data.personal.email}</div>
        <div>[PHONE]: {data.personal.phone}</div>
        <div>[LOC]: {data.personal.location}</div>
        <div>[LINK]: {data.personal.linkedin}</div>
      </div>
    </div>

    {data.skills && (
      <div className="mb-6">
        <h2 className="text-lg font-bold uppercase bg-black text-white px-2 py-1 inline-block mb-2"># SKILLS</h2>
        <p className="leading-relaxed border-l-2 border-black pl-4">{data.skills}</p>
      </div>
    )}

    {data.experience.length > 0 && (
      <div className="mb-6">
        <h2 className="text-lg font-bold uppercase bg-black text-white px-2 py-1 inline-block mb-3"># EXPERIENCE</h2>
        {data.experience.map((exp, idx) => (
          <div key={idx} className="mb-4 avoid-break">
            <div className="flex justify-between font-bold border-b border-dashed border-gray-400 mb-1">
              <span>{exp.title} @ {exp.company}</span>
              <span>[{exp.startDate} - {exp.endDate}]</span>
            </div>
            <ul className="pl-4 mt-2 space-y-1">
              {exp.bullets.map((b, i) => b.trim() && <li key={i} className="flex gap-2"><span className="font-bold">-&gt;</span> <span>{b}</span></li>)}
            </ul>
          </div>
        ))}
      </div>
    )}

    {data.projects.length > 0 && (
      <div className="mb-6 avoid-break">
        <h2 className="text-lg font-bold uppercase bg-black text-white px-2 py-1 inline-block mb-3"># PROJECTS</h2>
        {data.projects.map((proj, idx) => (
          <div key={idx} className="mb-3">
            <span className="font-bold underline">{proj.name}</span>
            <ul className="pl-4 mt-1 space-y-1">
              {proj.bullets.map((b, i) => b.trim() && <li key={i} className="flex gap-2"><span>*</span> <span>{b}</span></li>)}
            </ul>
          </div>
        ))}
      </div>
    )}
  </BaseTemplate>
);

// 5. Executive (Elegant Serif)
export const TemplateExecutive = ({ data }) => (
  <BaseTemplate fontClass="font-serif">
    <div className="text-center mb-8">
      <h1 className="text-4xl font-normal tracking-[0.2em] mb-4 text-gray-800">{data.personal.name || "Your Name"}</h1>
      <div className="flex items-center justify-center gap-4 text-xs tracking-wider text-gray-500 uppercase">
        {data.personal.location && <span>{data.personal.location}</span>}
        <span className="text-gray-300">|</span>
        {data.personal.phone && <span>{data.personal.phone}</span>}
        <span className="text-gray-300">|</span>
        {data.personal.email && <span>{data.personal.email}</span>}
      </div>
    </div>

    {data.personal.summary && (
      <div className="mb-8 text-center px-12">
        <p className="text-sm leading-loose text-gray-600 italic">"{data.personal.summary}"</p>
      </div>
    )}

    {data.experience.length > 0 && (
      <div className="mb-8">
        <div className="flex items-center mb-4">
          <div className="flex-grow border-t border-gray-300"></div>
          <h2 className="mx-4 text-sm font-bold tracking-widest uppercase text-gray-800">Professional Experience</h2>
          <div className="flex-grow border-t border-gray-300"></div>
        </div>
        
        {data.experience.map((exp, idx) => (
          <div key={idx} className="mb-6 avoid-break">
            <div className="flex justify-between items-baseline mb-1">
              <h3 className="font-bold text-lg text-gray-900">{exp.company}</h3>
              <span className="text-sm font-semibold tracking-wider text-gray-600 uppercase">{exp.location}</span>
            </div>
            <div className="flex justify-between items-baseline mb-3">
              <span className="text-sm italic text-gray-700">{exp.title}</span>
              <span className="text-sm text-gray-500">{exp.startDate} – {exp.endDate}</span>
            </div>
            <ul className="list-disc list-inside text-sm text-gray-600 space-y-1.5 pl-2">
              {exp.bullets.map((b, i) => b.trim() && <li key={i} className="pl-2 -indent-2">{b}</li>)}
            </ul>
          </div>
        ))}
      </div>
    )}

    {data.education.length > 0 && (
      <div className="mb-8 avoid-break">
        <div className="flex items-center mb-4">
          <div className="flex-grow border-t border-gray-300"></div>
          <h2 className="mx-4 text-sm font-bold tracking-widest uppercase text-gray-800">Education</h2>
          <div className="flex-grow border-t border-gray-300"></div>
        </div>
        
        {data.education.map((edu, idx) => (
          <div key={idx} className="flex justify-between items-baseline mb-2">
            <div>
              <h3 className="font-bold text-gray-900">{edu.school}</h3>
              <span className="text-sm text-gray-600">{edu.degree} in {edu.field}</span>
            </div>
            <div className="text-right">
              <span className="block text-sm text-gray-500">{edu.startDate} – {edu.endDate}</span>
              {edu.gpa && <span className="block text-sm text-gray-600 italic">GPA: {edu.gpa}</span>}
            </div>
          </div>
        ))}
      </div>
    )}
  </BaseTemplate>
);

export const TEMPLATES = {
  classic: TemplateClassic,
  modern: TemplateModern,
  twocolumn: TemplateTwoColumn,
  tech: TemplateTech,
  executive: TemplateExecutive
};
