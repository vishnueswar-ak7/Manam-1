import { useEffect, useState } from "react";
import { Download, Plus, RotateCcw, Trash2 } from "lucide-react";

const KEY = "manam-resume";

const EMPTY_RESUME = {
  fullName: "",
  role: "",
  email: "",
  phone: "",
  location: "",
  linkedin: "",
  github: "",
  summary: "",
  skills: "",
  education: [
    { id: 1, degree: "", school: "", year: "", score: "" },
  ],
  projects: [
    { id: 1, title: "", tech: "", description: "" },
  ],
  experience: [
    { id: 1, title: "", company: "", period: "", details: "" },
  ],
};

function loadResume() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return EMPTY_RESUME;
    const parsed = JSON.parse(raw);
    return {
      ...EMPTY_RESUME,
      ...parsed,
      education: Array.isArray(parsed.education) && parsed.education.length ? parsed.education : EMPTY_RESUME.education,
      projects: Array.isArray(parsed.projects) && parsed.projects.length ? parsed.projects : EMPTY_RESUME.projects,
      experience: Array.isArray(parsed.experience) && parsed.experience.length ? parsed.experience : EMPTY_RESUME.experience,
    };
  } catch {
    return EMPTY_RESUME;
  }
}

const fieldClass =
  "w-full rounded-2xl bg-ivory px-4 py-2.5 text-sm text-ink placeholder:text-ink/50 shadow-soft focus:outline-none focus-visible:outline-2 focus-visible:outline-ink";

export default function ResumeBuilder() {
  const [resume, setResume] = useState(loadResume);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(resume));
    } catch {
      // Ignore storage errors
    }
  }, [resume]);

  const setField = (key, value) => {
    setResume((prev) => ({ ...prev, [key]: value }));
  };

  const updateItem = (section, id, key, value) => {
    setResume((prev) => ({
      ...prev,
      [section]: prev[section].map((item) =>
        item.id === id ? { ...item, [key]: value } : item
      ),
    }));
  };

  const addItem = (section, template) => {
    setResume((prev) => ({
      ...prev,
      [section]: [...prev[section], { id: Date.now(), ...template }],
    }));
  };

  const removeItem = (section, id) => {
    setResume((prev) => ({
      ...prev,
      [section]: prev[section].filter((item) => item.id !== id),
    }));
  };

  const resetForm = () => {
    if (!window.confirm("Clear all resume fields?")) return;
    setResume(EMPTY_RESUME);
  };

  const downloadPdf = () => {
    window.print();
  };

  const skillsList = resume.skills
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <div className="space-y-5">
      <style>{`
        @media print {
          body * { visibility: hidden; }
          #manam-resume-preview, #manam-resume-preview * { visibility: visible; }
          #manam-resume-preview {
            position: fixed;
            inset: 0;
            width: 100%;
            min-height: 100%;
            margin: 0;
            padding: 24px 32px;
            background: #ffffff !important;
            box-shadow: none !important;
            border-radius: 0 !important;
          }
        }
      `}</style>

      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Resume Builder</h1>
          <p className="mt-1 text-sm text-ink/75 sm:text-base">
            Fill in your details and download a clean, simple PDF resume. Saved automatically on this device.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={resetForm} className="btn-soft">
            <RotateCcw size={15} aria-hidden="true" /> Clear
          </button>
          <button type="button" onClick={downloadPdf} className="btn-primary">
            <Download size={15} aria-hidden="true" /> Download PDF
          </button>
        </div>
      </header>

      <div className="grid gap-5 xl:grid-cols-2">
        {/* Form */}
        <div className="space-y-5">
          <section className="card bg-white/55 space-y-4">
            <h2 className="text-lg font-bold tracking-tight">Personal Details</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                value={resume.fullName}
                onChange={(e) => setField("fullName", e.target.value)}
                placeholder="Full name"
                aria-label="Full name"
                className={fieldClass}
              />
              <input
                type="text"
                value={resume.role}
                onChange={(e) => setField("role", e.target.value)}
                placeholder="Role / Headline (e.g. CS Student)"
                aria-label="Role or headline"
                className={fieldClass}
              />
              <input
                type="email"
                value={resume.email}
                onChange={(e) => setField("email", e.target.value)}
                placeholder="Email"
                aria-label="Email"
                className={fieldClass}
              />
              <input
                type="tel"
                value={resume.phone}
                onChange={(e) => setField("phone", e.target.value)}
                placeholder="Phone"
                aria-label="Phone"
                className={fieldClass}
              />
              <input
                type="text"
                value={resume.location}
                onChange={(e) => setField("location", e.target.value)}
                placeholder="City, State"
                aria-label="Location"
                className={fieldClass}
              />
              <input
                type="text"
                value={resume.linkedin}
                onChange={(e) => setField("linkedin", e.target.value)}
                placeholder="LinkedIn URL"
                aria-label="LinkedIn URL"
                className={fieldClass}
              />
              <input
                type="text"
                value={resume.github}
                onChange={(e) => setField("github", e.target.value)}
                placeholder="GitHub URL"
                aria-label="GitHub URL"
                className={`${fieldClass} sm:col-span-2`}
              />
            </div>
            <textarea
              rows={3}
              value={resume.summary}
              onChange={(e) => setField("summary", e.target.value)}
              placeholder="Short summary about your goals and strengths..."
              aria-label="Summary"
              className={`${fieldClass} resize-none`}
            />
          </section>

          <section className="card bg-sage space-y-3">
            <h2 className="text-lg font-bold tracking-tight">Skills</h2>
            <input
              type="text"
              value={resume.skills}
              onChange={(e) => setField("skills", e.target.value)}
              placeholder="Comma-separated (e.g. React, Python, SQL, Communication)"
              aria-label="Skills"
              className={fieldClass}
            />
          </section>

          <section className="card bg-cream space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold tracking-tight">Education</h2>
              <button
                type="button"
                onClick={() => addItem("education", { degree: "", school: "", year: "", score: "" })}
                className="btn-soft bg-ivory py-1.5 text-xs"
              >
                <Plus size={14} aria-hidden="true" /> Add
              </button>
            </div>
            {resume.education.map((edu) => (
              <div key={edu.id} className="space-y-2 rounded-2xl bg-white/45 p-3">
                <div className="grid gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    value={edu.degree}
                    onChange={(e) => updateItem("education", edu.id, "degree", e.target.value)}
                    placeholder="Degree (e.g. B.E. CSE)"
                    aria-label="Degree"
                    className={fieldClass}
                  />
                  <input
                    type="text"
                    value={edu.school}
                    onChange={(e) => updateItem("education", edu.id, "school", e.target.value)}
                    placeholder="College / School"
                    aria-label="College or school"
                    className={fieldClass}
                  />
                  <input
                    type="text"
                    value={edu.year}
                    onChange={(e) => updateItem("education", edu.id, "year", e.target.value)}
                    placeholder="Year (e.g. 2023 - 2027)"
                    aria-label="Year"
                    className={fieldClass}
                  />
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={edu.score}
                      onChange={(e) => updateItem("education", edu.id, "score", e.target.value)}
                      placeholder="CGPA / %"
                      aria-label="CGPA or percentage"
                      className={fieldClass}
                    />
                    {resume.education.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeItem("education", edu.id)}
                        aria-label="Remove education entry"
                        className="rounded-full p-2 hover:bg-cream"
                      >
                        <Trash2 size={15} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </section>

          <section className="card bg-taupe space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold tracking-tight">Projects</h2>
              <button
                type="button"
                onClick={() => addItem("projects", { title: "", tech: "", description: "" })}
                className="btn-soft bg-ivory py-1.5 text-xs"
              >
                <Plus size={14} aria-hidden="true" /> Add
              </button>
            </div>
            {resume.projects.map((proj) => (
              <div key={proj.id} className="space-y-2 rounded-2xl bg-white/45 p-3">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={proj.title}
                    onChange={(e) => updateItem("projects", proj.id, "title", e.target.value)}
                    placeholder="Project title"
                    aria-label="Project title"
                    className={fieldClass}
                  />
                  {resume.projects.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeItem("projects", proj.id)}
                      aria-label="Remove project entry"
                      className="rounded-full p-2 hover:bg-ivory"
                    >
                      <Trash2 size={15} aria-hidden="true" />
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  value={proj.tech}
                  onChange={(e) => updateItem("projects", proj.id, "tech", e.target.value)}
                  placeholder="Tech used (e.g. React, Node.js, MongoDB)"
                  aria-label="Technologies used"
                  className={fieldClass}
                />
                <textarea
                  rows={2}
                  value={proj.description}
                  onChange={(e) => updateItem("projects", proj.id, "description", e.target.value)}
                  placeholder="What did you build and what was the impact?"
                  aria-label="Project description"
                  className={`${fieldClass} resize-none`}
                />
              </div>
            ))}
          </section>

          <section className="card bg-blue space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold tracking-tight">Experience</h2>
              <button
                type="button"
                onClick={() => addItem("experience", { title: "", company: "", period: "", details: "" })}
                className="btn-soft bg-ivory py-1.5 text-xs"
              >
                <Plus size={14} aria-hidden="true" /> Add
              </button>
            </div>
            {resume.experience.map((exp) => (
              <div key={exp.id} className="space-y-2 rounded-2xl bg-white/45 p-3">
                <div className="grid gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    value={exp.title}
                    onChange={(e) => updateItem("experience", exp.id, "title", e.target.value)}
                    placeholder="Role / Internship"
                    aria-label="Experience role"
                    className={fieldClass}
                  />
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={exp.company}
                      onChange={(e) => updateItem("experience", exp.id, "company", e.target.value)}
                      placeholder="Organization"
                      aria-label="Organization"
                      className={fieldClass}
                    />
                    {resume.experience.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeItem("experience", exp.id)}
                        aria-label="Remove experience entry"
                        className="rounded-full p-2 hover:bg-ivory"
                      >
                        <Trash2 size={15} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
                <input
                  type="text"
                  value={exp.period}
                  onChange={(e) => updateItem("experience", exp.id, "period", e.target.value)}
                  placeholder="Period (e.g. May 2026 - Jul 2026)"
                  aria-label="Period"
                  className={fieldClass}
                />
                <textarea
                  rows={2}
                  value={exp.details}
                  onChange={(e) => updateItem("experience", exp.id, "details", e.target.value)}
                  placeholder="Key responsibilities or achievements..."
                  aria-label="Experience details"
                  className={`${fieldClass} resize-none`}
                />
              </div>
            ))}
          </section>
        </div>

        {/* Live Preview */}
        <div className="xl:sticky xl:top-6 xl:self-start">
          <section
            id="manam-resume-preview"
            aria-label="Resume live preview"
            className="min-h-[36rem] space-y-5 rounded-3xl bg-white p-6 text-ink shadow-soft sm:p-8"
          >
            <div className="border-b border-grey pb-4">
              <h2 className="text-2xl font-bold tracking-tight">
                {resume.fullName || "Your Name"}
              </h2>
              {resume.role && (
                <p className="mt-0.5 text-sm font-semibold text-ink/75">{resume.role}</p>
              )}
              <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-ink/70">
                {resume.email && <span>{resume.email}</span>}
                {resume.phone && <span>{resume.phone}</span>}
                {resume.location && <span>{resume.location}</span>}
                {resume.linkedin && <span>{resume.linkedin}</span>}
                {resume.github && <span>{resume.github}</span>}
              </p>
            </div>

            {resume.summary && (
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-ink/70">Summary</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink/85">{resume.summary}</p>
              </div>
            )}

            {skillsList.length > 0 && (
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-ink/70">Skills</h3>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {skillsList.map((s) => (
                    <span key={s} className="rounded-full bg-cream px-3 py-1 text-xs font-semibold">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {resume.education.some((e) => e.degree || e.school) && (
              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-ink/70">Education</h3>
                {resume.education.map((edu) =>
                  edu.degree || edu.school ? (
                    <div key={edu.id} className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                      <div>
                        <p className="font-bold">{edu.degree || "Degree"}</p>
                        <p className="text-xs text-ink/75">{edu.school}</p>
                      </div>
                      <div className="text-right text-xs text-ink/70">
                        {edu.year && <p>{edu.year}</p>}
                        {edu.score && <p className="font-semibold">{edu.score}</p>}
                      </div>
                    </div>
                  ) : null
                )}
              </div>
            )}

            {resume.projects.some((p) => p.title || p.description) && (
              <div className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-ink/70">Projects</h3>
                {resume.projects.map((proj) =>
                  proj.title || proj.description ? (
                    <div key={proj.id} className="text-sm">
                      <p className="font-bold">
                        {proj.title || "Project"}
                        {proj.tech && <span className="ml-2 text-xs font-medium text-ink/65">({proj.tech})</span>}
                      </p>
                      {proj.description && (
                        <p className="mt-0.5 text-xs leading-relaxed text-ink/80">{proj.description}</p>
                      )}
                    </div>
                  ) : null
                )}
              </div>
            )}

            {resume.experience.some((e) => e.title || e.company) && (
              <div className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-ink/70">Experience</h3>
                {resume.experience.map((exp) =>
                  exp.title || exp.company ? (
                    <div key={exp.id} className="text-sm">
                      <div className="flex flex-wrap justify-between gap-2">
                        <p className="font-bold">
                          {exp.title || "Role"}
                          {exp.company && <span className="font-normal text-ink/75"> — {exp.company}</span>}
                        </p>
                        {exp.period && <span className="text-xs text-ink/70">{exp.period}</span>}
                      </div>
                      {exp.details && (
                        <p className="mt-0.5 text-xs leading-relaxed text-ink/80">{exp.details}</p>
                      )}
                    </div>
                  ) : null
                )}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
