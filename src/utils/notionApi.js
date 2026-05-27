/**
 * Notion API Integration
 * Saves resume analysis results to a Notion database
 * Uses the Notion API via a proxy or direct integration
 */

const NOTION_API_VERSION = '2022-06-28'

/**
 * Test Notion connection
 */
export async function testNotionConnection(integrationToken) {
  const response = await fetch('https://api.notion.com/v1/users/me', {
    headers: {
      'Authorization': `Bearer ${integrationToken}`,
      'Notion-Version': NOTION_API_VERSION,
    },
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.message || 'Failed to connect to Notion')
  }

  return await response.json()
}

/**
 * Search for available databases
 */
export async function searchDatabases(integrationToken) {
  const response = await fetch('https://api.notion.com/v1/search', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${integrationToken}`,
      'Notion-Version': NOTION_API_VERSION,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      filter: { value: 'database', property: 'object' },
    }),
  })

  if (!response.ok) throw new Error('Failed to fetch databases')
  const data = await response.json()
  return data.results || []
}

/**
 * Create a new Resume Analysis database in Notion
 */
export async function createResumeDatabase(integrationToken, parentPageId) {
  const response = await fetch('https://api.notion.com/v1/databases', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${integrationToken}`,
      'Notion-Version': NOTION_API_VERSION,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      parent: { type: 'page_id', page_id: parentPageId },
      title: [{ type: 'text', text: { content: '📋 Resume Analyses' } }],
      icon: { type: 'emoji', emoji: '📊' },
      properties: {
        'Candidate Name': { title: {} },
        'Overall Score': { number: { format: 'number' } },
        'Current Role': { rich_text: {} },
        'Total Experience': { rich_text: {} },
        'Content Score': { number: { format: 'number' } },
        'ATS Score': { number: { format: 'number' } },
        'Keywords Score': { number: { format: 'number' } },
        'Status': {
          select: {
            options: [
              { name: 'Strong Match', color: 'green' },
              { name: 'Good Candidate', color: 'blue' },
              { name: 'Needs Work', color: 'yellow' },
              { name: 'Not Suitable', color: 'red' },
            ],
          },
        },
        'Analyzed Date': { date: {} },
        'Top Skills': { multi_select: { options: [] } },
        'Verdict': { rich_text: {} },
      },
    }),
  })

  if (!response.ok) {
    const err = await response.json()
    throw new Error(err.message || 'Failed to create database')
  }

  return await response.json()
}

/**
 * Save analysis results to Notion database
 */
export async function saveToNotion(integrationToken, databaseId, analysis) {
  const score = analysis.overallScore || 0
  const status =
    score >= 80 ? 'Strong Match' :
    score >= 65 ? 'Good Candidate' :
    score >= 45 ? 'Needs Work' : 'Not Suitable'

  // Build skills multi-select (Notion limit: 100 items)
  const allSkills = [
    ...(analysis.skills?.technical || []),
    ...(analysis.skills?.soft || []),
  ].slice(0, 10)

  const skillOptions = allSkills.map(skill => ({ name: skill.slice(0, 100) }))

  const properties = {
    'Candidate Name': {
      title: [{ text: { content: analysis.candidateName || 'Unknown' } }],
    },
    'Overall Score': { number: score },
    'Current Role': {
      rich_text: [{ text: { content: analysis.currentRole || '' } }],
    },
    'Total Experience': {
      rich_text: [{ text: { content: analysis.totalExperience || '' } }],
    },
    'Content Score': { number: analysis.scores?.content || 0 },
    'ATS Score': { number: analysis.scores?.atsCompatibility || 0 },
    'Keywords Score': { number: analysis.scores?.keywords || 0 },
    'Status': { select: { name: status } },
    'Analyzed Date': { date: { start: new Date().toISOString().split('T')[0] } },
    'Top Skills': { multi_select: skillOptions },
    'Verdict': {
      rich_text: [{ text: { content: (analysis.verdict || '').slice(0, 2000) } }],
    },
  }

  // Build detailed page content
  const children = buildNotionPageContent(analysis)

  const response = await fetch('https://api.notion.com/v1/pages', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${integrationToken}`,
      'Notion-Version': NOTION_API_VERSION,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      parent: { database_id: databaseId },
      icon: { type: 'emoji', emoji: score >= 70 ? '✅' : score >= 50 ? '📋' : '⚠️' },
      properties,
      children,
    }),
  })

  if (!response.ok) {
    const err = await response.json()
    throw new Error(err.message || 'Failed to save to Notion')
  }

  return await response.json()
}

/**
 * Build rich Notion page content from analysis
 */
function buildNotionPageContent(analysis) {
  const blocks = []

  // Header callout
  blocks.push({
    type: 'callout',
    callout: {
      rich_text: [{
        text: {
          content: `Overall Score: ${analysis.overallScore}/100 — ${analysis.verdict || ''}`,
        },
      }],
      icon: { type: 'emoji', emoji: '🎯' },
      color: analysis.overallScore >= 70 ? 'green_background' : 'yellow_background',
    },
  })

  // Summary
  if (analysis.summary) {
    blocks.push(
      { type: 'heading_2', heading_2: { rich_text: [{ text: { content: '📝 Summary' } }] } },
      { type: 'paragraph', paragraph: { rich_text: [{ text: { content: analysis.summary } }] } }
    )
  }

  // Scores
  blocks.push({
    type: 'heading_2',
    heading_2: { rich_text: [{ text: { content: '📊 Score Breakdown' } }] },
  })

  const scoreLines = [
    `• Content Quality: ${analysis.scores?.content || 0}/100`,
    `• Formatting: ${analysis.scores?.formatting || 0}/100`,
    `• Keywords: ${analysis.scores?.keywords || 0}/100`,
    `• Impact: ${analysis.scores?.impact || 0}/100`,
    `• ATS Compatibility: ${analysis.scores?.atsCompatibility || 0}/100`,
  ]
  scoreLines.forEach(line => {
    blocks.push({
      type: 'paragraph',
      paragraph: { rich_text: [{ text: { content: line } }] },
    })
  })

  // Strengths
  if (analysis.strengths?.length) {
    blocks.push({
      type: 'heading_2',
      heading_2: { rich_text: [{ text: { content: '✅ Strengths' } }] },
    })
    analysis.strengths.forEach(s => {
      blocks.push({ type: 'bulleted_list_item', bulleted_list_item: { rich_text: [{ text: { content: s } }] } })
    })
  }

  // Improvements
  if (analysis.improvements?.length) {
    blocks.push({
      type: 'heading_2',
      heading_2: { rich_text: [{ text: { content: '🔧 Recommended Improvements' } }] },
    })
    analysis.improvements.slice(0, 6).forEach(imp => {
      blocks.push({
        type: 'to_do',
        to_do: {
          rich_text: [{ text: { content: `[${imp.priority?.toUpperCase()}] ${imp.category}: ${imp.suggestion}` } }],
          checked: false,
        },
      })
    })
  }

  // Skills
  if (analysis.skills?.technical?.length) {
    blocks.push({
      type: 'heading_2',
      heading_2: { rich_text: [{ text: { content: '💡 Technical Skills' } }] },
    })
    blocks.push({
      type: 'paragraph',
      paragraph: {
        rich_text: [{ text: { content: analysis.skills.technical.join(', ') } }],
      },
    })
  }

  // ATS Warnings
  if (analysis.atsWarnings?.length) {
    blocks.push({
      type: 'heading_2',
      heading_2: { rich_text: [{ text: { content: '⚠️ ATS Warnings' } }] },
    })
    analysis.atsWarnings.forEach(w => {
      blocks.push({ type: 'bulleted_list_item', bulleted_list_item: { rich_text: [{ text: { content: w } }] } })
    })
  }

  return blocks.slice(0, 100) // Notion block limit per request
}
