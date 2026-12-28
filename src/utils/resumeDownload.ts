import {
  ABOUT_CONTENT,
  EXPERIENCE_LIST,
  PROFILE,
  PROJECTS_LIST,
  SKILL_CATEGORIES,
  SUPPORT_FOCUS_AREAS,
} from '../data/portfolioData';

export function buildPlainTextResume(): string {
  const lines: string[] = [
    PROFILE.fullName.toUpperCase(),
    PROFILE.roleLine,
    `${PROFILE.location} | ${PROFILE.email} | ${PROFILE.phoneDisplay}`,
    `LinkedIn: ${PROFILE.linkedin}`,
    `GitHub: ${PROFILE.github}`,
    '',
    'SUMMARY',
    '-------',
    PROFILE.shortIntro,
    '',
    'CORE SUPPORT STRENGTHS',
    '----------------------',
    SUPPORT_FOCUS_AREAS.join(', '),
    '',
    'PROFESSIONAL EXPERIENCE',
    '-----------------------',
    ...EXPERIENCE_LIST.flatMap((exp) => [
      `${exp.role} — ${exp.company}`,
      `${exp.period}`,
      `Focus: ${exp.channelFocus}`,
      '',
    ]),
    'TECHNICAL SKILLS',
    '----------------',
    ...SKILL_CATEGORIES.map((cat) => `${cat.title}: ${cat.skills.join(', ')}`),
    '',
    'PROJECTS',
    '--------',
    ...PROJECTS_LIST.flatMap((proj) => [
      `${proj.title}`,
      proj.description,
      `Technologies: ${proj.technologies.join(', ')}`,
      ...(proj.liveUrl ? [`Link: ${proj.liveUrl}`] : []),
      '',
    ]),
    'EDUCATION',
    '---------',
    ABOUT_CONTENT.education.institution,
    ABOUT_CONTENT.education.program,
    ABOUT_CONTENT.education.detail,
  ];

  return lines.join('\n');
}

export function triggerResumeDownload(): void {
  const link = document.createElement('a');
  link.href = '/resume.pdf';
  link.download = 'Maria_Cheska_Jalotjot_Resume.pdf';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
