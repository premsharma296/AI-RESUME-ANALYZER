/**
 * Anthropic Claude API utility
 * Handles all AI analysis calls
 */

const CLAUDE_API_URL = 'https://api.anthropic.com/v1/messages'
const MODEL = 'claude-sonnet-4-20250514'

/**
 * Analyze a resume using Claude AI
 * @param {string} resumeText - The extracted resume text
 * @param {string} jobDescription - Optional job description to match against
 * @param {string} apiKey - Anthropic API key
 */
export async function analyzeResume(resumeText, jobDescription = '', apiKey) {
  const systemPrompt = `You are an expert resume analyst and career coach with 15+ years of experience in HR and talent acquisition. 
Analyze resumes with precision, providing actionable, specific feedback.
Always respond with valid JSON only. No preamble, no markdown fences, just pure JSON.`

  const userPrompt = `Analyze this resume comprehensively and return a detailed JSON analysis.

RESUME TEXT:
${resumeText}

${jobDescription ? `JOB DESCRIPTION TO MATCH AGAINST:\n${jobDescription}` : ''}

Return a JSON object with exactly this structure:
{
  "overallScore": <number 0-100>,
  "candidateName": "<extracted name or 'Unknown'>",
  "currentRole": "<current/most recent job title>",
  "totalExperience": "<e.g., '5 years'>",
  "summary": "<2-3 sentence professional summary of the candidate>",
  "scores": {
    "content": <0-100>,
    "formatting": <0-100>,
    "keywords": <0-100>,
    "impact": <0-100>,
    "atsCompatibility": <0-100>
  },
  "skills": {
    "technical": ["<skill1>", "<skill2>", ...],
    "soft": ["<skill1>", "<skill2>", ...],
    "missing": ["<important skill not found>", ...]
  },
  "experience": [
    {
      "company": "<company name>",
      "role": "<job title>",
      "duration": "<e.g., Jan 2020 - Present>",
      "highlights": ["<key achievement>", ...]
    }
  ],
  "education": [
    {
      "institution": "<school name>",
      "degree": "<degree type>",
      "field": "<field of study>",
      "year": "<graduation year>"
    }
  ],
  "strengths": ["<strength 1>", "<strength 2>", "<strength 3>"],
  "weaknesses": ["<weakness 1>", "<weakness 2>", "<weakness 3>"],
  "improvements": [
    {
      "priority": "high|medium|low",
      "category": "<e.g., 'Quantify Achievements'>",
      "suggestion": "<specific actionable suggestion>",
      "example": "<concrete example of improvement>"
    }
  ],
  "keywords": {
    "found": ["<keyword1>", ...],
    "recommended": ["<keyword1>", ...]
  },
  ${jobDescription ? `"jobMatch": {
    "score": <0-100>,
    "matchedSkills": ["<skill>", ...],
    "gapSkills": ["<skill>", ...],
    "recommendation": "<hiring recommendation>"
  },` : ''}
  "atsWarnings": ["<ATS issue 1>", ...],
  "verdict": "<one sentence overall verdict>"
}`

  const response = await fetch(CLAUDE_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 4000,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }],
    }),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error?.message || `API Error: ${response.status}`)
  }

  const data = await response.json()
  const text = data.content?.[0]?.text || ''

  try {
    // Strip any accidental markdown
    const clean = text.replace(/```json\n?|\n?```/g, '').trim()
    return JSON.parse(clean)
  } catch {
    throw new Error('Failed to parse AI response. Please try again.')
  }
}

/**
 * Generate improvement suggestions for a specific section
 */
export async function generateImprovedSection(section, content, apiKey) {
  const response = await fetch(CLAUDE_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 1000,
      messages: [{
        role: 'user',
        content: `Rewrite this resume ${section} to be more impactful, using strong action verbs and quantified achievements where possible. Keep it concise and ATS-friendly.

Original content:
${content}

Return only the improved version, no explanation.`
      }],
    }),
  })

  if (!response.ok) throw new Error('Failed to generate improvement')
  const data = await response.json()
  return data.content?.[0]?.text || content
}
