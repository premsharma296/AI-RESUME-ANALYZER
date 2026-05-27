# ResumeIQ — AI Resume Analyzer with Notion Integration

A production-grade React application that analyzes resumes using Claude AI and saves results to Notion.

## Features

- **AI-Powered Analysis** — Deep analysis via Claude Sonnet across 5 dimensions
- **ATS Compatibility Check** — Identify issues that reject resumes from applicant tracking systems
- **Job Match Scoring** — Paste a job description for a tailored compatibility score and gap analysis
- **Actionable Improvements** — Prioritized, specific suggestions with examples
- **Notion Integration** — Save analyses to Notion with rich, structured data
- **Analysis History** — All results saved locally for reference
- **Download Reports** — Export analyses as Markdown files
- **Multi-format Support** — PDF, DOCX, and TXT resume files

## Project Structure

```
ai-resume-analyzer/
├── src/
│   ├── components/
│   │   ├── Layout.jsx          # App shell with sidebar navigation
│   │   ├── FileUploader.jsx    # Drag-and-drop file upload
│   │   ├── ScoreRing.jsx       # Animated circular score display
│   │   ├── ScoreBar.jsx        # Animated progress bars
│   │   └── AnalysisLoader.jsx  # Multi-step loading animation
│   ├── pages/
│   │   ├── HomePage.jsx        # Dashboard with recent analyses
│   │   ├── AnalyzePage.jsx     # Resume upload & analysis form
│   │   ├── ResultsPage.jsx     # Full analysis results display
│   │   ├── NotionSetupPage.jsx # Notion integration configuration
│   │   └── HistoryPage.jsx     # Analysis history list
│   ├── hooks/
│   │   └── useLocalStorage.js  # Persistent state hooks
│   ├── utils/
│   │   ├── claudeApi.js        # Anthropic Claude API integration
│   │   ├── notionApi.js        # Notion API integration
│   │   └── fileExtractor.js    # PDF/DOCX/TXT text extraction
│   ├── styles/
│   │   └── globals.css         # Global styles and design tokens
│   ├── App.jsx                 # Root component with routing
│   └── main.jsx                # Entry point
├── index.html
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
└── package.json
```

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Start Development Server

```bash
npm run dev
```

Open http://localhost:5173 in your browser.

### 3. Configure API Key

In the app, navigate to **Analyze Resume** and enter your Anthropic API key.

Get a free key at [console.anthropic.com](https://console.anthropic.com).

### 4. Setup Notion (Optional)

Navigate to **Notion Setup** and follow the 3-step guide to connect your Notion workspace.

**Steps:**
1. Go to [notion.so/my-integrations](https://notion.so/my-integrations) and create a new integration
2. Copy the Internal Integration Token (starts with `secret_`)
3. Share a Notion page with your integration (Page → "..." → Add connections)
4. Paste the token in the app and click "Test Connection"
5. Select an existing database or create a new one

### 5. Build for Production

```bash
npm run build
```

Files are output to `dist/`.

## How It Works

### Resume Analysis

1. User uploads a resume (PDF/DOCX/TXT)
2. Text is extracted client-side using PDF.js or Mammoth.js
3. Text is sent to the Anthropic Claude API with a detailed analysis prompt
4. Claude returns structured JSON with scores, skills, improvements, etc.
5. Results are displayed with interactive charts and accordions
6. Analysis is saved to localStorage history

### Notion Integration

1. User provides a Notion integration token
2. App fetches available databases or creates a new one
3. When saving, analysis data is sent to the Notion API
4. A new page is created in the database with:
   - Properties: name, scores, skills, status, date
   - Rich content: summary, improvements (as checkboxes), ATS warnings

## Technical Stack

- **React 18** + React Router v6
- **Vite** for fast development & bundling
- **Tailwind CSS** for styling
- **Anthropic Claude API** for AI analysis
- **Notion API** for database integration
- **PDF.js** for PDF text extraction
- **Mammoth.js** for DOCX text extraction
- **react-dropzone** for file uploads
- **recharts** for data visualization
- **react-hot-toast** for notifications

## Security Notes

- API keys are stored in `localStorage` — only in the user's browser
- Keys are never sent to any server other than the respective APIs (Anthropic, Notion)
- No backend required — fully client-side

## Browser Compatibility

Requires a modern browser with support for:
- ES2020+
- File API
- Fetch API
- localStorage

## License

MIT
# AI-RESUME-ANALYZER
