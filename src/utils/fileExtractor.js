/**
 * Resume file text extraction utilities
 * Supports PDF, DOCX, and TXT files
 */

/**
 * Extract text from uploaded resume file
 * @param {File} file
 * @returns {Promise<string>}
 */
export async function extractTextFromFile(file) {
  const ext = file.name.split('.').pop()?.toLowerCase()

  switch (ext) {
    case 'txt':
      return await readTextFile(file)
    case 'pdf':
      return await extractFromPDF(file)
    case 'doc':
    case 'docx':
      return await extractFromDocx(file)
    default:
      throw new Error(`Unsupported file type: .${ext}. Please use PDF, DOCX, or TXT.`)
  }
}

async function readTextFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = e => resolve(e.target.result)
    reader.onerror = () => reject(new Error('Failed to read text file'))
    reader.readAsText(file)
  })
}

async function extractFromPDF(file) {
  // Use PDF.js from CDN for client-side PDF parsing
  if (!window.pdfjsLib) {
    await loadScript('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js')
    window.pdfjsLib.GlobalWorkerOptions.workerSrc =
      'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'
  }

  const arrayBuffer = await file.arrayBuffer()
  const pdf = await window.pdfjsLib.getDocument({ data: arrayBuffer }).promise

  let text = ''
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i)
    const content = await page.getTextContent()
    const pageText = content.items.map(item => item.str).join(' ')
    text += pageText + '\n'
  }

  return text.trim()
}

async function extractFromDocx(file) {
  // Use Mammoth.js for DOCX parsing
  if (!window.mammoth) {
    await loadScript('https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js')
  }

  const arrayBuffer = await file.arrayBuffer()
  const result = await window.mammoth.extractRawText({ arrayBuffer })
  return result.value.trim()
}

function loadScript(src) {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve()
      return
    }
    const script = document.createElement('script')
    script.src = src
    script.onload = resolve
    script.onerror = () => reject(new Error(`Failed to load: ${src}`))
    document.head.appendChild(script)
  })
}

/**
 * Get human-readable file size
 */
export function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

/**
 * Validate file before processing
 */
export function validateResumeFile(file) {
  const MAX_SIZE = 10 * 1024 * 1024 // 10MB
  const ALLOWED = ['pdf', 'doc', 'docx', 'txt']
  const ext = file.name.split('.').pop()?.toLowerCase()

  if (!ALLOWED.includes(ext)) {
    throw new Error(`Invalid file type. Allowed: ${ALLOWED.join(', ').toUpperCase()}`)
  }

  if (file.size > MAX_SIZE) {
    throw new Error('File too large. Maximum size is 10MB.')
  }

  return true
}
