const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent';

const parseJsonArray = (content) => {
  try {
    const parsed = JSON.parse(content);
    if (Array.isArray(parsed)) return parsed;
    if (Array.isArray(parsed.questions)) return parsed.questions;
  } catch (error) {
    const match = content.match(/\[[\s\S]*\]/);
    if (match) {
      return JSON.parse(match[0]);
    }
  }
  return null;
};

const parseJsonObject = (content) => {
  try {
    return JSON.parse(content);
  } catch (error) {
    const match = content.match(/\{[\s\S]*\}/);
    if (match) {
      return JSON.parse(match[0]);
    }
  }
  return null;
};

const normalizeResumeParse = (parsed) => {
  if (!parsed || typeof parsed !== 'object') {
    return {
      name: null,
      role: null,
      seniority: null,
      years_experience: null,
      tech_stack: null,
      projects: null,
      education: null,
      suggested_difficulty: null,
    };
  }

  return {
    name: parsed.name || null,
    role: parsed.role || null,
    seniority: parsed.seniority || null,
    years_experience:
      parsed.years_experience === null || parsed.years_experience === undefined
        ? null
        : Number(parsed.years_experience),
    tech_stack: Array.isArray(parsed.tech_stack) ? parsed.tech_stack : null,
    projects: Array.isArray(parsed.projects) ? parsed.projects : null,
    education: parsed.education || null,
    suggested_difficulty: parsed.suggested_difficulty || null,
  };
};

const callOpenAI = async (prompt) => {
  const response = await fetch(OPENAI_API_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are an expert interview coach. Return only valid JSON.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    const error = new Error('OpenAI request failed');
    error.status = 502;
    throw error;
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content || '';
};

const callGemini = async (prompt) => {
  const response = await fetch(`${GEMINI_API_URL}?key=${process.env.GEMINI_API_KEY}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      contents: [
        {
          parts: [{ text: `${prompt}\nReturn only valid JSON.` }],
        },
      ],
      generationConfig: {
        temperature: 0.7,
      },
    }),
  });

  if (!response.ok) {
    const error = new Error('Gemini request failed');
    error.status = 502;
    throw error;
  }

  const data = await response.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text || '';
};

const callAI = async (prompt) => {
  if (process.env.OPENAI_API_KEY) {
    return callOpenAI(prompt);
  }

  if (process.env.GEMINI_API_KEY) {
    return callGemini(prompt);
  }

  return '';
};

const fallbackQuestions = ({ role, experience, technologies, difficulty }) => {
  const techList = technologies.join(', ');
  return [
    `Tell me about your experience as a ${role} and the kind of projects you have built.`,
    `How would you approach building a ${difficulty.toLowerCase()} level feature using ${techList}?`,
    `Explain one challenging problem you solved with ${technologies[0] || 'your main technology'}.`,
    `How do you debug performance or quality issues in a ${role} project?`,
    `For someone with ${experience} years of experience, what best practices do you follow when working with ${techList}?`,
  ];
};

const normalizeDifficulty = (difficulty) => {
  const value = String(difficulty || '').trim().toLowerCase();
  if (value === 'beginner' || value === 'easy') return 'easy';
  if (value === 'advanced' || value === 'hard') return 'hard';
  return 'medium';
};

const normalizeInterviewType = (type) => {
  const value = String(type || '').trim().toLowerCase();
  if (value === 'behavioral' || value === 'hr') return 'behavioral';
  if (value === 'mixed') return 'mixed';
  return 'technical';
};

const parseProjects = (projects) => {
  if (Array.isArray(projects)) {
    return projects
      .map((project) => {
        if (typeof project === 'string') return project.trim();
        if (!project || typeof project !== 'object') return '';
        const name = project.name || 'Project';
        const summary = project.summary || project.description || '';
        const tech = Array.isArray(project.tech) ? ` (${project.tech.join(', ')})` : '';
        return `${name}${tech}: ${summary}`.trim();
      })
      .filter(Boolean);
  }

  if (!projects) return [];

  return String(projects)
    .split(/\n+/)
    .map((project) => project.replace(/^[-*]\s*/, '').trim())
    .filter(Boolean);
};

const extractHintKeywords = (question, techStack, topic) => {
  const source = `${question} ${topic || ''} ${techStack.join(' ')}`;
  const words = source
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s-]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 2 && !['how', 'why', 'what', 'when', 'you', 'your', 'the', 'and', 'for', 'with', 'did', 'would', 'about'].includes(word));

  return [...new Set(words)].slice(0, 4);
};

const buildFallbackTailoredQuestions = ({
  role,
  techStack,
  seniority,
  difficulty,
  type,
  projects,
  count,
}) => {
  const normalizedType = normalizeInterviewType(type);
  const normalizedDifficulty = normalizeDifficulty(difficulty);
  const questionCount = Math.min(Math.max(Number(count) || 5, 1), 20);
  const technologies = Array.isArray(techStack) && techStack.length ? techStack : ['your core stack'];
  const projectList = parseProjects(projects);
  const projectName = projectList[0]?.split(':')[0] || 'your most relevant project';

  const technicalQuestions = [
    {
      topic: technologies[0],
      difficulty: 'easy',
      question: `As a ${seniority || 'candidate'} ${role || 'engineer'}, explain the most important ${technologies[0]} concept you would expect to use day to day and give a concrete example.`,
    },
    {
      topic: technologies.slice(0, 2).join(', ') || 'Problem Solving',
      difficulty: 'medium',
      question: `You are building a feature with ${technologies.slice(0, 3).join(', ')} for a ${role || 'software'} role; how would you break down the problem, validate edge cases, and decide when the solution is complete?`,
    },
    {
      topic: 'Trade-offs',
      difficulty: 'medium',
      question: `Compare two implementation approaches for ${projectName}; what trade-offs would you consider around maintainability, performance, and delivery speed?`,
    },
    {
      topic: 'System Design',
      difficulty: 'hard',
      question: `Design the architecture for scaling ${projectName} to ten times more users; include data flow, bottlenecks, failure modes, and monitoring.`,
    },
    {
      topic: 'Debugging',
      difficulty: 'hard',
      question: `A production issue appears in a ${technologies[0]} component of ${projectName}; how would you isolate the root cause, communicate impact, and prevent recurrence?`,
    },
  ];

  const behavioralQuestions = [
    {
      topic: 'Ownership',
      difficulty: 'easy',
      question: `In ${projectName}, describe a specific moment where you owned a task end to end; what decisions did you make and what was the outcome?`,
    },
    {
      topic: 'Collaboration',
      difficulty: 'medium',
      question: `Tell me about a time you had a disagreement while working on ${projectName} or a similar project; how did you handle it and what changed afterward?`,
    },
    {
      topic: 'Learning',
      difficulty: 'medium',
      question: `Give an example of a technology from ${technologies.join(', ')} that you had to learn quickly for a real task; how did you ramp up and verify your work?`,
    },
    {
      topic: 'Prioritization',
      difficulty: 'hard',
      question: `Imagine ${projectName} has a critical bug and a deadline at the same time; how would you prioritize, communicate trade-offs, and keep stakeholders aligned?`,
    },
    {
      topic: 'Resilience',
      difficulty: 'hard',
      question: `Describe a project setback involving ${projectName} or similar work; what signals told you the plan was failing, and how did you adapt?`,
    },
  ];

  const source =
    normalizedType === 'behavioral'
      ? behavioralQuestions
      : normalizedType === 'mixed'
        ? technicalQuestions.flatMap((question, index) => [question, behavioralQuestions[index]]).slice(0, questionCount)
        : technicalQuestions;

  return source.slice(0, questionCount).map((item, index) => ({
    id: index + 1,
    question: item.question,
    type: normalizedType === 'mixed' && index % 2 === 1 ? 'behavioral' : normalizedType === 'behavioral' ? 'behavioral' : 'technical',
    topic: item.topic,
    difficulty: normalizedDifficulty === 'easy' && item.difficulty === 'hard' ? 'medium' : normalizedDifficulty === 'hard' ? item.difficulty : item.difficulty === 'hard' ? 'medium' : item.difficulty,
    hint_keywords: extractHintKeywords(item.question, technologies, item.topic),
  }));
};

const normalizeTailoredQuestion = (item, index, context) => {
  const fallback = buildFallbackTailoredQuestions({ ...context, count: index + 1 })[index];
  const questionText = String(item?.question || fallback?.question || '').trim();
  const itemType = normalizeInterviewType(item?.type || fallback?.type || context.type);
  const itemDifficulty = normalizeDifficulty(item?.difficulty || fallback?.difficulty || context.difficulty);
  const topic = String(item?.topic || fallback?.topic || context.techStack?.[0] || 'General').trim();

  return {
    id: index + 1,
    question: questionText,
    type: itemType === 'mixed' ? fallback?.type || 'technical' : itemType,
    topic,
    difficulty: itemDifficulty,
    hint_keywords: Array.isArray(item?.hint_keywords) && item.hint_keywords.length
      ? item.hint_keywords.map((keyword) => String(keyword).trim()).filter(Boolean).slice(0, 6)
      : extractHintKeywords(questionText, context.techStack || [], topic),
  };
};

const generateTailoredInterviewQuestions = async ({
  role,
  techStack,
  seniority,
  difficulty,
  type,
  projects,
  count,
}) => {
  const normalizedTechStack = Array.isArray(techStack) ? techStack.filter(Boolean) : [];
  const normalizedType = normalizeInterviewType(type);
  const normalizedDifficulty = normalizeDifficulty(difficulty);
  const questionCount = Math.min(Math.max(Number(count) || 5, 1), 20);
  const projectList = parseProjects(projects);
  const fallback = buildFallbackTailoredQuestions({
    role,
    techStack: normalizedTechStack,
    seniority,
    difficulty: normalizedDifficulty,
    type: normalizedType,
    projects: projectList,
    count: questionCount,
  });

  const prompt = `
You are an expert technical interviewer.

Candidate profile:
- Role: ${role || 'Software Engineer'}
- Tech stack: ${normalizedTechStack.join(', ') || 'Not specified'}
- Seniority: ${seniority || 'Not specified'}
- Difficulty: ${normalizedDifficulty}
- Interview type: ${normalizedType} (technical | behavioral | mixed)
- Notable projects: ${projectList.join(' | ') || 'Not specified'}

Generate ${questionCount} interview questions tailored to this candidate.

Rules:
- For technical: include questions on ${normalizedTechStack.join(', ') || 'the provided tech stack'} concepts, problem-solving, and trade-offs
- For behavioral: use real-world scenarios, not vague "tell me about yourself" questions
- Reference their actual projects where relevant
- Vary question depth - start easier, get harder
- Each question must be fully standalone

Return ONLY a JSON array:
[
  {
    "id": 1,
    "question": "...",
    "type": "technical | behavioral",
    "topic": "e.g. React, System Design, Leadership",
    "difficulty": "easy | medium | hard",
    "hint_keywords": ["keyword1", "keyword2"]
  }
]
`;

  const content = await callAI(prompt);
  if (!content) return fallback;

  const parsed = parseJsonArray(content);
  if (!parsed || parsed.length === 0) return fallback;

  const context = {
    role,
    techStack: normalizedTechStack,
    seniority,
    difficulty: normalizedDifficulty,
    type: normalizedType,
    projects: projectList,
    count: questionCount,
  };

  const normalized = parsed
    .slice(0, questionCount)
    .map((item, index) => normalizeTailoredQuestion(item, index, context))
    .filter((item) => item.question);

  return normalized.length ? normalized : fallback;
};

const generateInterviewQuestions = async ({ role, experience, technologies, difficulty }) => {
  const normalizedTechnologies = Array.isArray(technologies) ? technologies : [];
  const prompt = `
Generate exactly 5 ${difficulty} interview questions for a ${role}.
Candidate experience: ${experience} years.
Technologies: ${normalizedTechnologies.join(', ')}.
Return JSON as an array of strings only.
`;

  const content = await callAI(prompt);
  if (!content) {
    return fallbackQuestions({ role, experience, technologies: normalizedTechnologies, difficulty });
  }

  const parsed = parseJsonArray(content);
  if (!parsed || parsed.length === 0) {
    return fallbackQuestions({ role, experience, technologies: normalizedTechnologies, difficulty });
  }

  return parsed.slice(0, 5).map((question) => String(question).trim()).filter(Boolean);
};

const fallbackFeedback = (answer) => {
  const score = answer && answer.trim().length > 80 ? 7 : 5;
  return {
    feedback: 'Good start. Add more concrete examples, explain your reasoning step by step, and mention tradeoffs or results to make the answer stronger.',
    score,
  };
};

const generateAnswerFeedback = async ({ question, answer }) => {
  const prompt = `
Evaluate this mock interview answer.
Question: ${question}
Answer: ${answer}
Return JSON only in this shape:
{
  "feedback": "short useful feedback",
  "score": 8
}
The score must be a number from 0 to 10.
`;

  const content = await callAI(prompt);
  if (!content) return fallbackFeedback(answer);

  const parsed = parseJsonObject(content);
  if (!parsed) return fallbackFeedback(answer);

  return {
    feedback: String(parsed.feedback || fallbackFeedback(answer).feedback),
    score: Math.max(0, Math.min(10, Number(parsed.score) || 0)),
  };
};

const fallbackResumeParse = () => ({
  name: null,
  role: null,
  seniority: null,
  years_experience: null,
  tech_stack: null,
  projects: null,
  education: null,
  suggested_difficulty: null,
});

const parseResumeText = async (resumeText) => {
  const prompt = `
You are a resume parser. Extract structured data from the resume text below.

Resume text:
"""
${resumeText}
"""

Return ONLY this JSON, no extra text:
{
  "name": "candidate full name",
  "role": "most recent or target job title",
  "seniority": "fresher | junior | mid | senior",
  "years_experience": 0,
  "tech_stack": ["skill1", "skill2", "skill3"],
  "projects": [
    { "name": "project name", "tech": ["tech1"], "summary": "one line" }
  ],
  "education": "degree and college in one line",
  "suggested_difficulty": "easy | medium | hard"
}

Rules:
- tech_stack must only include real technologies (not soft skills)
- suggested_difficulty: fresher/0-1yr = easy, 1-3yr = medium, 3yr+ = hard
- If a field is missing from the resume, use null
`;

  const content = await callAI(prompt);
  if (!content) return fallbackResumeParse();

  const parsed = parseJsonObject(content);
  return normalizeResumeParse(parsed);
};

module.exports = {
  generateInterviewQuestions,
  generateTailoredInterviewQuestions,
  generateAnswerFeedback,
  parseResumeText,
};
