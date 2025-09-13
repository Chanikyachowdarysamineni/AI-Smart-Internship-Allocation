// Dynamic import for tesseract.js to avoid SSR issues
let createWorker: any = null;

const loadTesseract = async () => {
  if (typeof window !== 'undefined' && !createWorker) {
    const tesseract = await import('tesseract.js');
    createWorker = tesseract.createWorker;
  }
  return createWorker;
};

export interface VerificationResult {
  isValid: boolean
  confidence: number
  issues: string[]
  extractedText: string
  metadata: {
    fileType: string
    fileSize: number
    dimensions?: { width: number; height: number }
    processingTime: number
  }
}

export interface CertificateVerification extends VerificationResult {
  certificateType: string
  issuer: string
  issueDate: string
  validityChecks: {
    formatValid: boolean
    issuerValid: boolean
    dateValid: boolean
    signatureValid: boolean
    templateValid: boolean
  }
}

export interface ResumeVerification extends VerificationResult {
  plagiarismScore: number
  duplicateContent: string[]
  suspiciousPatterns: string[]
  contentAnalysis: {
    skillsExtracted: string[]
    experienceYears: number
    educationLevel: string
    inconsistencies: string[]
  }
}

// OCR Text Extraction
export const extractTextFromImage = async (file: File): Promise<string> => {
  const workerFactory = await loadTesseract();
  if (!workerFactory) {
    throw new Error('Tesseract.js not available in this environment');
  }
  
  const worker = await workerFactory('eng')
  
  try {
    const { data: { text } } = await worker.recognize(file)
    await worker.terminate()
    return text || ''
  } catch (error) {
    await worker.terminate()
    throw new Error('Failed to extract text from image')
  }
}

// Enhanced file type detection
const getSupportedFileTypes = () => {
  return {
    images: ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/bmp', 'image/webp', 'image/tiff'],
    documents: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
    text: ['text/plain', 'text/csv', 'application/rtf'],
    other: ['application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet']
  }
}

// Enhanced certificate type detection
const detectCertificateCategory = (text: string, analysis: any) => {
  const lowerText = text.toLowerCase()
  
  // Academic certificates
  if (lowerText.includes('degree') || lowerText.includes('bachelor') || lowerText.includes('master') || 
      lowerText.includes('doctorate') || lowerText.includes('phd') || lowerText.includes('diploma')) {
    return 'Academic Degree'
  }
  
  // School certificates
  if (lowerText.includes('marksheet') || lowerText.includes('transcript') || lowerText.includes('grade') ||
      lowerText.includes('cbse') || lowerText.includes('icse') || lowerText.includes('state board')) {
    return 'School Certificate'
  }
  
  // Professional certificates
  if (lowerText.includes('microsoft') || lowerText.includes('google') || lowerText.includes('amazon') ||
      lowerText.includes('cisco') || lowerText.includes('oracle') || lowerText.includes('completion')) {
    return 'Professional Certificate'
  }
  
  // Government certificates
  if (lowerText.includes('government') || lowerText.includes('ministry') || lowerText.includes('authority') ||
      lowerText.includes('birth') || lowerText.includes('income') || lowerText.includes('domicile')) {
    return 'Government Certificate'
  }
  
  // Training certificates
  if (lowerText.includes('training') || lowerText.includes('workshop') || lowerText.includes('seminar') ||
      lowerText.includes('internship') || lowerText.includes('participation')) {
    return 'Training Certificate'
  }
  
  return 'General Certificate'
}

// Main Certificate Verification Function
export const verifyCertificate = async (file: File): Promise<CertificateVerification> => {
  const startTime = Date.now()
  
  try {
    const supportedTypes = getSupportedFileTypes()
    const allSupportedTypes = [...supportedTypes.images, ...supportedTypes.documents, ...supportedTypes.text, ...supportedTypes.other]
    
    // Check if file type is supported
    if (!allSupportedTypes.includes(file.type) && !file.name.toLowerCase().match(/\.(jpg|jpeg|png|gif|bmp|webp|tiff|pdf|doc|docx|txt|rtf|csv|xls|xlsx)$/)) {
      throw new Error(`Unsupported file type: ${file.type}. Supported types: Images (JPG, PNG, GIF, etc.), Documents (PDF, DOC, DOCX), Text files (TXT, RTF, CSV)`)
    }
    
    let extractedText = ''
    
    // Extract text based on file type with enhanced support
    if (supportedTypes.images.includes(file.type) || file.name.toLowerCase().match(/\.(jpg|jpeg|png|gif|bmp|webp|tiff)$/)) {
      extractedText = await extractTextFromImage(file)
    } else if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
      extractedText = await extractTextFromFile(file)
    } else if (supportedTypes.documents.includes(file.type) || file.name.toLowerCase().match(/\.(doc|docx)$/)) {
      extractedText = await extractTextFromFile(file)
    } else if (supportedTypes.text.includes(file.type) || file.name.toLowerCase().match(/\.(txt|rtf|csv)$/)) {
      extractedText = await extractTextFromFile(file)
    } else {
      // Fallback: try to extract as text first, then as image
      try {
        extractedText = await extractTextFromFile(file)
      } catch {
        extractedText = await extractTextFromImage(file)
      }
    }
    
    // Validate extracted text
    if (!extractedText || extractedText.trim().length < 10) {
      throw new Error('Unable to extract readable text from the certificate. Please ensure the image is clear and text is visible.')
    }
    
    // Analyze certificate content
    const certificateAnalysis = analyzeCertificateContent(extractedText)
    const validityChecks = performValidityChecks(extractedText, certificateAnalysis)
    const confidence = calculateCertificateConfidence(validityChecks, extractedText)
    const issues = generateCertificateIssues(validityChecks)
    const category = detectCertificateCategory(extractedText, certificateAnalysis)
    
    const processingTime = Date.now() - startTime
    
    return {
      isValid: confidence > 0.5, // Lowered threshold for broader acceptance
      confidence,
      issues,
      extractedText,
      certificateType: certificateAnalysis.type,
      issuer: certificateAnalysis.issuer,
      issueDate: certificateAnalysis.issueDate,
      validityChecks,
      metadata: {
        fileType: file.type,
        fileSize: file.size,
        processingTime
      }
    }
  } catch (error) {
    const processingTime = Date.now() - startTime
    return {
      isValid: false,
      confidence: 0,
      issues: [`Verification failed: ${error instanceof Error ? error.message : 'Unknown error'}`],
      extractedText: '',
      certificateType: 'unknown',
      issuer: 'unknown',
      issueDate: 'unknown',
      validityChecks: {
        formatValid: false,
        issuerValid: false,
        dateValid: false,
        signatureValid: false,
        templateValid: false
      },
      metadata: {
        fileType: file.type,
        fileSize: file.size,
        processingTime
      }
    }
  }
}

// Helper function to extract text from PDF/text files
const extractTextFromFile = async (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      const text = e.target?.result as string
      resolve(text)
    }
    reader.onerror = () => reject(new Error('Failed to read file'))
    reader.readAsText(file)
  })
}

// Certificate Analysis Functions
const analyzeCertificateContent = (text: string) => {
  // Comprehensive list of educational institutions and certification bodies
  const educationalIssuers = [
    // Indian Educational Bodies
    'AICTE', 'UGC', 'CBSE', 'ICSE', 'CISCE', 'NIOS', 'State Board',
    'University', 'Institute', 'College', 'Academy', 'School',
    'IIT', 'IIM', 'NIT', 'IIIT', 'AIIMS', 'BITS', 'VIT', 'SRM',
    'Anna University', 'Delhi University', 'Mumbai University', 'Pune University',
    'Bangalore University', 'Osmania University', 'Jawaharlal Nehru University',
    
    // International Educational Bodies
    'Cambridge', 'Oxford', 'Harvard', 'MIT', 'Stanford', 'Berkeley',
    'University of', 'College of', 'Institute of Technology',
    
    // Professional Certification Bodies
    'Microsoft', 'Google', 'Amazon', 'IBM', 'Oracle', 'Cisco', 'Adobe',
    'Salesforce', 'VMware', 'Red Hat', 'CompTIA', 'PMI', 'ISACA',
    'Coursera', 'edX', 'Udacity', 'Pluralsight', 'LinkedIn Learning',
    
    // Government Bodies
    'Ministry of', 'Department of', 'Government of', 'Directorate of',
    'Board of', 'Council of', 'Commission of', 'Authority of'
  ]
  
  // Comprehensive certificate types
  const certificateTypes = [
    // Academic Certificates
    'degree', 'bachelor', 'master', 'doctorate', 'phd', 'diploma', 'certificate',
    'mark sheet', 'marksheet', 'transcript', 'grade sheet', 'report card',
    'provisional certificate', 'migration certificate', 'transfer certificate',
    'character certificate', 'conduct certificate', 'bonafide certificate',
    
    // Professional Certificates
    'completion certificate', 'achievement certificate', 'participation certificate',
    'training certificate', 'course certificate', 'workshop certificate',
    'seminar certificate', 'internship certificate', 'experience certificate',
    'skill certificate', 'competency certificate', 'proficiency certificate',
    
    // Specialized Certificates
    'birth certificate', 'death certificate', 'marriage certificate',
    'income certificate', 'caste certificate', 'domicile certificate',
    'nationality certificate', 'residence certificate', 'employment certificate',
    'medical certificate', 'fitness certificate', 'health certificate',
    
    // Technical Certifications
    'certification', 'accreditation', 'license', 'permit', 'authorization',
    'qualification', 'credential', 'endorsement', 'validation'
  ]
  
  // Extract issuer with priority scoring
  let issuer = 'unknown'
  let maxScore = 0
  
  for (const commonIssuer of educationalIssuers) {
    const regex = new RegExp(commonIssuer.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi')
    const matches = text.match(regex)
    if (matches) {
      const score = matches.length * commonIssuer.length
      if (score > maxScore) {
        maxScore = score
        issuer = commonIssuer
      }
    }
  }
  
  // Extract certificate type with priority scoring
  let type = 'unknown'
  maxScore = 0
  
  for (const certType of certificateTypes) {
    const regex = new RegExp(certType.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi')
    const matches = text.match(regex)
    if (matches) {
      const score = matches.length * certType.length
      if (score > maxScore) {
        maxScore = score
        type = certType
      }
    }
  }
  
  // Enhanced date extraction with multiple patterns
  const datePatterns = [
    /\b\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]\d{2,4}\b/g, // DD/MM/YYYY or MM/DD/YYYY
    /\b\d{4}[\/\-\.]\d{1,2}[\/\-\.]\d{1,2}\b/g,   // YYYY/MM/DD
    /\b\d{1,2}\s+(January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{4}\b/gi, // DD Month YYYY
    /\b(January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2},?\s+\d{4}\b/gi, // Month DD, YYYY
    /\b\d{4}\b/g // Just year
  ]
  
  let issueDate = 'unknown'
  for (const pattern of datePatterns) {
    const matches = text.match(pattern)
    if (matches && matches.length > 0) {
      issueDate = matches[0]
      break
    }
  }
  
  return { type, issuer, issueDate }
}

const performValidityChecks = (text: string, analysis: any) => {
  const lowerText = text.toLowerCase()
  
  // Enhanced format validation
  const formatValid = text.length > 30 && 
                     analysis.type !== 'unknown' &&
                     (lowerText.includes('certificate') || 
                      lowerText.includes('degree') || 
                      lowerText.includes('diploma') ||
                      lowerText.includes('transcript') ||
                      lowerText.includes('marksheet'))
  
  // Enhanced issuer validation
  const issuerValid = analysis.issuer !== 'unknown' &&
                     (lowerText.includes('university') ||
                      lowerText.includes('college') ||
                      lowerText.includes('institute') ||
                      lowerText.includes('board') ||
                      lowerText.includes('council') ||
                      lowerText.includes('ministry') ||
                      lowerText.includes('government') ||
                      lowerText.includes('microsoft') ||
                      lowerText.includes('google') ||
                      lowerText.includes('amazon') ||
                      lowerText.includes('ibm') ||
                      lowerText.includes('oracle') ||
                      lowerText.includes('cisco'))
  
  // Enhanced date validation
  const currentYear = new Date().getFullYear()
  const dateValid = analysis.issueDate !== 'unknown' &&
                   (analysis.issueDate.includes(String(currentYear)) ||
                    analysis.issueDate.includes(String(currentYear - 1)) ||
                    analysis.issueDate.includes(String(currentYear - 2)) ||
                    analysis.issueDate.includes(String(currentYear - 3)) ||
                    analysis.issueDate.includes(String(currentYear - 4)) ||
                    /\b(19|20)\d{2}\b/.test(analysis.issueDate))
  
  // Enhanced signature/seal validation
  const signatureValid = lowerText.includes('signature') || 
                        lowerText.includes('seal') ||
                        lowerText.includes('authorized') ||
                        lowerText.includes('registrar') ||
                        lowerText.includes('principal') ||
                        lowerText.includes('director') ||
                        lowerText.includes('dean') ||
                        lowerText.includes('controller') ||
                        lowerText.includes('issued by') ||
                        lowerText.includes('certified by')
  
  // Enhanced template validation
  const templateValid = (lowerText.includes('this is to certify') ||
                        lowerText.includes('hereby certify') ||
                        lowerText.includes('it is certified') ||
                        lowerText.includes('this certifies') ||
                        lowerText.includes('awarded to') ||
                        lowerText.includes('conferred upon') ||
                        lowerText.includes('granted to') ||
                        lowerText.includes('presented to')) &&
                       (lowerText.includes('name') || 
                        lowerText.includes('student') ||
                        lowerText.includes('candidate') ||
                        lowerText.includes('recipient'))
  
  return {
    formatValid,
    issuerValid,
    dateValid,
    signatureValid,
    templateValid
  }
}

const calculateCertificateConfidence = (checks: any, text: string) => {
  const checkCount = Object.values(checks).filter(Boolean).length
  const totalChecks = Object.keys(checks).length
  const baseConfidence = checkCount / totalChecks
  
  // Adjust based on text quality
  const textQuality = Math.min(text.length / 200, 1)
  
  return Math.min(baseConfidence * 0.8 + textQuality * 0.2, 1)
}

const generateCertificateIssues = (checks: any): string[] => {
  const issues: string[] = []
  
  if (!checks.formatValid) issues.push('Invalid certificate format')
  if (!checks.issuerValid) issues.push('Unknown or suspicious issuer')
  if (!checks.dateValid) issues.push('Missing or invalid date')
  if (!checks.signatureValid) issues.push('Missing signature or seal')
  if (!checks.templateValid) issues.push('Suspicious template patterns detected')
  
  return issues
}

// Resume Analysis Functions
const analyzePlagiarism = async (text: string) => {
  // Simulate plagiarism detection (in real implementation, this would use ML models)
  const commonPhrases = [
    'responsible for managing',
    'worked closely with',
    'successfully implemented',
    'proven track record',
    'detail-oriented professional'
  ]
  
  const duplicates: string[] = []
  const patterns: string[] = []
  
  // Check for overused phrases
  commonPhrases.forEach(phrase => {
    const regex = new RegExp(phrase, 'gi')
    const matches = text.match(regex)
    if (matches && matches.length > 2) {
      duplicates.push(phrase)
    }
  })
  
  // Check for suspicious patterns
  if (text.includes('Lorem ipsum')) patterns.push('Template text detected')
  if (text.match(/(.{20,})\1{2,}/)) patterns.push('Repeated content blocks')
  
  const score = Math.min((duplicates.length * 0.2 + patterns.length * 0.3), 1)
  
  return { score, duplicates, patterns }
}

const analyzeResumeContent = (text: string) => {
  // Extract skills
  const skillKeywords = [
    'JavaScript', 'Python', 'Java', 'React', 'Node.js', 'SQL',
    'Machine Learning', 'Data Analysis', 'Project Management'
  ]
  
  const skillsExtracted = skillKeywords.filter(skill => 
    text.toLowerCase().includes(skill.toLowerCase())
  )
  
  // Estimate experience years
  const experiencePattern = /(\d+)\s*(?:years?|yrs?)\s*(?:of\s*)?(?:experience|exp)/gi
  const experienceMatches = text.match(experiencePattern)
  const experienceYears = experienceMatches ? 
    Math.max(...experienceMatches.map(match => parseInt(match.match(/\d+/)?.[0] || '0'))) : 0
  
  // Determine education level
  let educationLevel = 'unknown'
  if (text.toLowerCase().includes('phd') || text.toLowerCase().includes('doctorate')) {
    educationLevel = 'PhD'
  } else if (text.toLowerCase().includes('master') || text.toLowerCase().includes('mba')) {
    educationLevel = 'Masters'
  } else if (text.toLowerCase().includes('bachelor') || text.toLowerCase().includes('degree')) {
    educationLevel = 'Bachelors'
  }
  
  // Check for inconsistencies
  const inconsistencies: string[] = []
  if (experienceYears > 50) inconsistencies.push('Unrealistic experience years')
  if (skillsExtracted.length === 0) inconsistencies.push('No technical skills mentioned')
  
  return {
    skillsExtracted,
    experienceYears,
    educationLevel,
    inconsistencies
  }
}

const calculateResumeConfidence = (plagiarismAnalysis: any, contentAnalysis: any) => {
  const plagiarismScore = 1 - plagiarismAnalysis.score
  const contentScore = Math.min(
    (contentAnalysis.skillsExtracted.length * 0.1 + 
     (contentAnalysis.inconsistencies.length === 0 ? 0.3 : 0)), 1
  )
  
  return plagiarismScore * 0.7 + contentScore * 0.3
}

const generateResumeIssues = (plagiarismAnalysis: any, contentAnalysis: any): string[] => {
  const issues: string[] = []
  
  if (plagiarismAnalysis.score > 0.5) {
    issues.push('High plagiarism score detected')
  }
  
  if (plagiarismAnalysis.duplicates.length > 0) {
    issues.push(`Overused phrases: ${plagiarismAnalysis.duplicates.join(', ')}`)
  }
  
  if (plagiarismAnalysis.patterns.length > 0) {
    issues.push(...plagiarismAnalysis.patterns)
  }
  
  if (contentAnalysis.inconsistencies.length > 0) {
    issues.push(...contentAnalysis.inconsistencies)
  }
  
  return issues
}

const detectSuspiciousPatterns = (text: string): boolean => {
  const suspiciousPatterns = [
    /fake|forged|duplicate/i,
    /copy|paste|template/i,
    /generated|automatic/i
  ]
  
  return suspiciousPatterns.some(pattern => pattern.test(text))
}

// Main Resume Verification Function
export const verifyResume = async (file: File): Promise<ResumeVerification> => {
  const startTime = Date.now()
  
  try {
    let extractedText = ''
    
    // Extract text based on file type
    if (file.type.startsWith('image/')) {
      extractedText = await extractTextFromImage(file)
    } else if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
      extractedText = await extractTextFromFile(file)
    } else if (file.type.includes('document') || file.type.includes('text') || 
               file.name.toLowerCase().match(/\.(doc|docx|txt|rtf)$/)) {
      extractedText = await extractTextFromFile(file)
    } else {
      // Fallback: try text extraction first, then OCR
      try {
        extractedText = await extractTextFromFile(file)
      } catch {
        extractedText = await extractTextFromImage(file)
      }
    }
    
    // Validate extracted text
    if (!extractedText || extractedText.trim().length < 50) {
      throw new Error('Unable to extract sufficient text from resume. Please ensure the file contains readable content.')
    }
    
    // Perform plagiarism analysis
    const plagiarismAnalysis = await analyzePlagiarism(extractedText)
    
    // Analyze resume content
    const contentAnalysis = analyzeResumeContent(extractedText)
    
    // Calculate overall confidence
    const confidence = calculateResumeConfidence(plagiarismAnalysis, contentAnalysis)
    
    // Generate issues list
    const issues = generateResumeIssues(plagiarismAnalysis, contentAnalysis)
    
    // Check for suspicious patterns
    const hasSuspiciousPatterns = detectSuspiciousPatterns(extractedText)
    if (hasSuspiciousPatterns) {
      issues.push('Suspicious patterns detected in resume content')
    }
    
    const processingTime = Date.now() - startTime
    
    return {
      isValid: confidence > 0.6 && plagiarismAnalysis.score < 0.5,
      confidence,
      issues,
      extractedText,
      plagiarismScore: plagiarismAnalysis.score,
      duplicateContent: plagiarismAnalysis.duplicates,
      suspiciousPatterns: plagiarismAnalysis.patterns,
      contentAnalysis: {
        skillsExtracted: contentAnalysis.skillsExtracted,
        experienceYears: contentAnalysis.experienceYears,
        educationLevel: contentAnalysis.educationLevel,
        inconsistencies: contentAnalysis.inconsistencies
      },
      metadata: {
        fileType: file.type,
        fileSize: file.size,
        processingTime
      }
    }
  } catch (error) {
    const processingTime = Date.now() - startTime
    return {
      isValid: false,
      confidence: 0,
      issues: [`Resume verification failed: ${error instanceof Error ? error.message : 'Unknown error'}`],
      extractedText: '',
      plagiarismScore: 1.0,
      duplicateContent: [],
      suspiciousPatterns: ['Processing error'],
      contentAnalysis: {
        skillsExtracted: [],
        experienceYears: 0,
        educationLevel: 'unknown',
        inconsistencies: ['Failed to analyze content']
      },
      metadata: {
        fileType: file.type,
        fileSize: file.size,
        processingTime
      }
    }
  }
}
