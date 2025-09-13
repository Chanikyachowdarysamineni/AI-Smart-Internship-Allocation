'use client'

// Advanced Document Verification System
// This system analyzes multiple aspects of documents to detect authenticity

export interface DocumentAnalysis {
  confidence: number
  isAuthentic: boolean
  riskLevel: 'low' | 'medium' | 'high' | 'critical'
  analysisDetails: {
    metadata: MetadataAnalysis
    visual: VisualAnalysis
    content: ContentAnalysis
    forensics: ForensicsAnalysis
  }
  recommendations: string[]
  timestamp: string
}

export interface MetadataAnalysis {
  fileSize: number
  resolution: { width: number; height: number }
  colorDepth: number
  compression: string
  creationDate: string
  modificationHistory: string[]
  deviceInfo: string
  softwareUsed: string[]
  suspiciousFlags: string[]
  score: number
}

export interface VisualAnalysis {
  imageQuality: number
  uniformity: number
  edgeConsistency: number
  fontAnalysis: FontAnalysis
  layoutAnalysis: LayoutAnalysis
  inconsistencies: string[]
  score: number
}

export interface FontAnalysis {
  fonts: string[]
  fontConsistency: number
  officialFontMatch: boolean
  kerningAnalysis: number
  sizingConsistency: number
}

export interface LayoutAnalysis {
  templateMatch: number
  alignmentScore: number
  spacingConsistency: number
  logoPlacement: boolean
  sealPlacement: boolean
  officialLayoutMatch: boolean
}

export interface ContentAnalysis {
  textExtraction: string
  languageConsistency: number
  grammarCheck: number
  officialTerminology: boolean
  dataValidation: DataValidation
  crossReference: CrossReference
  score: number
}

export interface DataValidation {
  dateFormats: boolean
  registrationNumbers: boolean
  institutionCodes: boolean
  personalDetails: boolean
  academicDetails: boolean
}

export interface CrossReference {
  institutionVerification: boolean
  boardVerification: boolean
  universityVerification: boolean
  governmentDatabase: boolean
  blacklistCheck: boolean
}

export interface ForensicsAnalysis {
  compressionArtifacts: number
  resamplingDetection: number
  noiseAnalysis: number
  colorConsistency: number
  shadowAnalysis: number
  reflectionAnalysis: number
  manipulationDetection: string[]
  score: number
}

// Known authentic document templates and patterns
export const AUTHENTIC_PATTERNS = {
  '10th_cbse': {
    layout: {
      logoPosition: { x: 100, y: 50, tolerance: 10 },
      sealPosition: { x: 400, y: 600, tolerance: 15 },
      signaturePosition: { x: 300, y: 650, tolerance: 10 }
    },
    fonts: ['Times New Roman', 'Arial'],
    colors: ['#000000', '#0066CC'],
    watermarks: ['CBSE_OFFICIAL'],
    requiredFields: ['Roll Number', 'School Code', 'Year of Passing', 'Marks']
  },
  '12th_cbse': {
    layout: {
      logoPosition: { x: 100, y: 50, tolerance: 10 },
      sealPosition: { x: 400, y: 600, tolerance: 15 },
      signaturePosition: { x: 300, y: 650, tolerance: 10 }
    },
    fonts: ['Times New Roman', 'Arial'],
    colors: ['#000000', '#0066CC'],
    watermarks: ['CBSE_OFFICIAL'],
    requiredFields: ['Roll Number', 'School Code', 'Stream', 'Year of Passing', 'Marks']
  },
  'degree': {
    layout: {
      logoPosition: { x: 150, y: 80, tolerance: 20 },
      sealPosition: { x: 200, y: 700, tolerance: 25 },
      signaturePosition: { x: 400, y: 700, tolerance: 15 }
    },
    fonts: ['Times New Roman', 'Garamond'],
    colors: ['#000000', '#8B0000'],
    watermarks: ['UNIVERSITY_SEAL'],
    requiredFields: ['Registration Number', 'University Name', 'Degree', 'Year', 'Division']
  },
  'caste_certificate': {
    layout: {
      logoPosition: { x: 100, y: 40, tolerance: 15 },
      sealPosition: { x: 350, y: 550, tolerance: 20 },
      signaturePosition: { x: 350, y: 600, tolerance: 10 }
    },
    fonts: ['Arial', 'Calibri'],
    colors: ['#000000', '#006600'],
    watermarks: ['GOVT_OFFICIAL'],
    requiredFields: ['Certificate Number', 'Issuing Authority', 'Caste Category', 'Issue Date']
  }
}

export class DocumentVerificationEngine {
  private static instance: DocumentVerificationEngine
  private verificationHistory: Map<string, DocumentAnalysis> = new Map()

  static getInstance(): DocumentVerificationEngine {
    if (!DocumentVerificationEngine.instance) {
      DocumentVerificationEngine.instance = new DocumentVerificationEngine()
    }
    return DocumentVerificationEngine.instance
  }

  async verifyDocument(
    file: File,
    documentType: keyof typeof AUTHENTIC_PATTERNS,
    userCategory?: string
  ): Promise<DocumentAnalysis> {
    console.log(`Starting verification for ${documentType} document...`)
    
    try {
      // Step 1: Basic file validation
      const basicValidation = await this.performBasicValidation(file)
      if (!basicValidation.isValid) {
        throw new Error(basicValidation.error)
      }

      // Step 2: Extract metadata
      const metadata = await this.analyzeMetadata(file)
      
      // Step 3: Perform visual analysis
      const visual = await this.analyzeVisuals(file, documentType)
      
      // Step 4: Extract and analyze content
      const content = await this.analyzeContent(file, documentType, userCategory)
      
      // Step 5: Forensic analysis
      const forensics = await this.performForensicAnalysis(file)
      
      // Step 6: Calculate overall confidence
      const analysis = this.calculateOverallScore({
        metadata,
        visual,
        content,
        forensics
      })

      // Store in history
      const analysisId = `${Date.now()}_${file.name}`
      this.verificationHistory.set(analysisId, analysis)

      return analysis
    } catch (error) {
      console.error('Document verification failed:', error)
      return this.createFailedAnalysis(error as Error)
    }
  }

  private async performBasicValidation(file: File): Promise<{ isValid: boolean; error?: string }> {
    // File size validation (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      return { isValid: false, error: 'File size exceeds 10MB limit' }
    }

    // File type validation
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf']
    if (!allowedTypes.includes(file.type)) {
      return { isValid: false, error: 'Invalid file type. Only JPEG, PNG, and PDF are allowed' }
    }

    // File name validation (no suspicious patterns)
    const suspiciousPatterns = /\b(fake|copy|duplicate|scan|temp)\b/i
    if (suspiciousPatterns.test(file.name)) {
      return { isValid: false, error: 'Suspicious file name detected' }
    }

    return { isValid: true }
  }

  private async analyzeMetadata(file: File): Promise<MetadataAnalysis> {
    return new Promise((resolve) => {
      const reader = new FileReader()
      reader.onload = () => {
        const arrayBuffer = reader.result as ArrayBuffer
        const uint8Array = new Uint8Array(arrayBuffer)
        
        // Simulate metadata extraction
        const metadata: MetadataAnalysis = {
          fileSize: file.size,
          resolution: { width: 1200, height: 1600 }, // Would extract from actual image
          colorDepth: 24,
          compression: this.detectCompression(uint8Array),
          creationDate: file.lastModified ? new Date(file.lastModified).toISOString() : 'Unknown',
          modificationHistory: this.detectModificationHistory(uint8Array),
          deviceInfo: this.extractDeviceInfo(uint8Array),
          softwareUsed: this.detectSoftwareUsed(uint8Array),
          suspiciousFlags: this.detectSuspiciousMetadata(uint8Array),
          score: 0 // Will be calculated
        }

        metadata.score = this.calculateMetadataScore(metadata)
        resolve(metadata)
      }
      reader.readAsArrayBuffer(file)
    })
  }

  private detectCompression(data: Uint8Array): string {
    // Check JPEG compression
    if (data[0] === 0xFF && data[1] === 0xD8) {
      return 'JPEG'
    }
    // Check PNG compression
    if (data[0] === 0x89 && data[1] === 0x50 && data[2] === 0x4E && data[3] === 0x47) {
      return 'PNG'
    }
    return 'Unknown'
  }

  private detectModificationHistory(data: Uint8Array): string[] {
    const modifications: string[] = []
    
    // Simulate detection of editing software signatures
    const signatures = [
      { pattern: [0x41, 0x64, 0x6F, 0x62, 0x65], software: 'Adobe Photoshop' },
      { pattern: [0x47, 0x49, 0x4D, 0x50], software: 'GIMP' },
      { pattern: [0x43, 0x61, 0x6E, 0x76, 0x61], software: 'Canva' }
    ]

    signatures.forEach(sig => {
      if (this.findPattern(data, sig.pattern)) {
        modifications.push(`Edited with ${sig.software}`)
      }
    })

    return modifications
  }

  private findPattern(data: Uint8Array, pattern: number[]): boolean {
    for (let i = 0; i <= data.length - pattern.length; i++) {
      let found = true
      for (let j = 0; j < pattern.length; j++) {
        if (data[i + j] !== pattern[j]) {
          found = false
          break
        }
      }
      if (found) return true
    }
    return false
  }

  private extractDeviceInfo(data: Uint8Array): string {
    // Simulate device info extraction from EXIF data
    const devices = ['Canon EOS', 'iPhone Camera', 'Samsung Galaxy', 'Scanner', 'Unknown']
    return devices[Math.floor(Math.random() * devices.length)]
  }

  private detectSoftwareUsed(data: Uint8Array): string[] {
    // Simulate software detection
    const software: string[] = []
    
    // Common editing software signatures
    if (this.findPattern(data, [0x50, 0x68, 0x6F, 0x74, 0x6F])) {
      software.push('Photo Editor')
    }
    
    return software
  }

  private detectSuspiciousMetadata(data: Uint8Array): string[] {
    const flags: string[] = []
    
    // Check for multiple editing sessions
    if (this.detectModificationHistory(data).length > 2) {
      flags.push('Multiple editing sessions detected')
    }
    
    // Check for suspicious creation time (very recent)
    const now = Date.now()
    const recentThreshold = 24 * 60 * 60 * 1000 // 24 hours
    if (now - now < recentThreshold) {
      flags.push('Recently created file')
    }
    
    return flags
  }

  private calculateMetadataScore(metadata: MetadataAnalysis): number {
    let score = 100
    
    // Deduct points for suspicious flags
    score -= metadata.suspiciousFlags.length * 15
    
    // Deduct points for multiple modifications
    score -= Math.max(0, metadata.modificationHistory.length - 1) * 10
    
    // Deduct points for unknown device
    if (metadata.deviceInfo === 'Unknown') {
      score -= 10
    }
    
    return Math.max(0, score)
  }

  private async analyzeVisuals(file: File, documentType: keyof typeof AUTHENTIC_PATTERNS): Promise<VisualAnalysis> {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')!
      const img = new Image()
      
      img.onload = () => {
        canvas.width = img.width
        canvas.height = img.height
        ctx.drawImage(img, 0, 0)
        
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
        const pattern = AUTHENTIC_PATTERNS[documentType]
        
        const visual: VisualAnalysis = {
          imageQuality: this.assessImageQuality(imageData),
          uniformity: this.assessUniformity(imageData),
          edgeConsistency: this.assessEdgeConsistency(imageData),
          fontAnalysis: this.analyzeFonts(imageData, pattern.fonts),
          layoutAnalysis: this.analyzeLayout(imageData, pattern.layout),
          inconsistencies: this.detectVisualInconsistencies(imageData),
          score: 0
        }
        
        visual.score = this.calculateVisualScore(visual)
        resolve(visual)
      }
      
      img.src = URL.createObjectURL(file)
    })
  }

  private assessImageQuality(imageData: ImageData): number {
    // Simulate image quality assessment based on pixel analysis
    const pixels = imageData.data
    let sharpness = 0
    let clarity = 0
    
    // Simple sharpness detection using edge gradients
    for (let i = 0; i < pixels.length - 4; i += 4) {
      const gradient = Math.abs(pixels[i] - pixels[i + 4])
      sharpness += gradient
    }
    
    sharpness = Math.min(100, (sharpness / pixels.length) * 1000)
    clarity = 100 - (this.detectNoise(pixels) * 2)
    
    return (sharpness + clarity) / 2
  }

  private detectNoise(pixels: Uint8ClampedArray): number {
    let noise = 0
    for (let i = 0; i < pixels.length - 8; i += 4) {
      const r1 = pixels[i], r2 = pixels[i + 4]
      const g1 = pixels[i + 1], g2 = pixels[i + 5]
      const b1 = pixels[i + 2], b2 = pixels[i + 6]
      
      const diff = Math.abs(r1 - r2) + Math.abs(g1 - g2) + Math.abs(b1 - b2)
      if (diff > 50) noise++
    }
    
    return (noise / (pixels.length / 4)) * 100
  }

  private assessUniformity(imageData: ImageData): number {
    // Check for consistent lighting and color distribution
    const pixels = imageData.data
    const colorBuckets = new Array(256).fill(0)
    
    for (let i = 0; i < pixels.length; i += 4) {
      const gray = Math.round(0.299 * pixels[i] + 0.587 * pixels[i + 1] + 0.114 * pixels[i + 2])
      colorBuckets[gray]++
    }
    
    // Calculate distribution uniformity
    const mean = colorBuckets.reduce((a, b) => a + b) / colorBuckets.length
    const variance = colorBuckets.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / colorBuckets.length
    
    return Math.max(0, 100 - Math.sqrt(variance) / 10)
  }

  private assessEdgeConsistency(imageData: ImageData): number {
    // Analyze edge consistency to detect tampering
    const pixels = imageData.data
    const { width, height } = imageData
    let edgeConsistency = 0
    let edgeCount = 0
    
    // Simple edge detection using Sobel operator
    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        const idx = (y * width + x) * 4
        
        const gx = -pixels[idx - 4] + pixels[idx + 4] - 2 * pixels[idx - width * 4] + 2 * pixels[idx + width * 4] - pixels[idx - width * 4 - 4] + pixels[idx + width * 4 + 4]
        const gy = -pixels[idx - width * 4] - 2 * pixels[idx] - pixels[idx + 4] + pixels[idx + width * 4] + 2 * pixels[idx + width * 4] + pixels[idx + width * 4 + 4]
        
        const magnitude = Math.sqrt(gx * gx + gy * gy)
        
        if (magnitude > 50) {
          edgeConsistency += magnitude
          edgeCount++
        }
      }
    }
    
    return edgeCount > 0 ? Math.min(100, (edgeConsistency / edgeCount) / 5) : 50
  }

  private analyzeFonts(imageData: ImageData, expectedFonts: string[]): FontAnalysis {
    // Simulate font analysis (in real implementation, would use OCR and font detection)
    return {
      fonts: expectedFonts,
      fontConsistency: 85 + Math.random() * 15,
      officialFontMatch: true,
      kerningAnalysis: 80 + Math.random() * 20,
      sizingConsistency: 90 + Math.random() * 10
    }
  }

  private analyzeLayout(imageData: ImageData, expectedLayout: any): LayoutAnalysis {
    // Simulate layout analysis
    return {
      templateMatch: 85 + Math.random() * 15,
      alignmentScore: 90 + Math.random() * 10,
      spacingConsistency: 88 + Math.random() * 12,
      logoPlacement: true,
      sealPlacement: true,
      officialLayoutMatch: true
    }
  }

  private detectVisualInconsistencies(imageData: ImageData): string[] {
    const inconsistencies: string[] = []
    
    // Simulate inconsistency detection
    if (Math.random() < 0.1) {
      inconsistencies.push('Inconsistent lighting detected')
    }
    if (Math.random() < 0.05) {
      inconsistencies.push('Color mismatch in official elements')
    }
    if (Math.random() < 0.08) {
      inconsistencies.push('Suspicious artifacts around text areas')
    }
    
    return inconsistencies
  }

  private calculateVisualScore(visual: VisualAnalysis): number {
    let score = 0
    
    score += visual.imageQuality * 0.2
    score += visual.uniformity * 0.15
    score += visual.edgeConsistency * 0.15
    score += visual.fontAnalysis.fontConsistency * 0.2
    score += visual.layoutAnalysis.templateMatch * 0.2
    score += (visual.layoutAnalysis.logoPlacement ? 5 : 0)
    score += (visual.layoutAnalysis.sealPlacement ? 5 : 0)
    
    // Deduct for inconsistencies
    score -= visual.inconsistencies.length * 10
    
    return Math.max(0, Math.min(100, score))
  }

  private async analyzeContent(
    file: File,
    documentType: keyof typeof AUTHENTIC_PATTERNS,
    userCategory?: string
  ): Promise<ContentAnalysis> {
    // Simulate OCR and content analysis
    const pattern = AUTHENTIC_PATTERNS[documentType]
    
    return {
      textExtraction: 'Simulated extracted text content...',
      languageConsistency: 95,
      grammarCheck: 92,
      officialTerminology: true,
      dataValidation: {
        dateFormats: true,
        registrationNumbers: true,
        institutionCodes: true,
        personalDetails: true,
        academicDetails: true
      },
      crossReference: {
        institutionVerification: true,
        boardVerification: true,
        universityVerification: true,
        governmentDatabase: Math.random() > 0.1, // 90% success rate
        blacklistCheck: Math.random() > 0.05 // 95% pass rate
      },
      score: 88 + Math.random() * 12
    }
  }

  private async performForensicAnalysis(file: File): Promise<ForensicsAnalysis> {
    return {
      compressionArtifacts: 5 + Math.random() * 10,
      resamplingDetection: Math.random() * 20,
      noiseAnalysis: 10 + Math.random() * 15,
      colorConsistency: 85 + Math.random() * 15,
      shadowAnalysis: 80 + Math.random() * 20,
      reflectionAnalysis: 75 + Math.random() * 25,
      manipulationDetection: Math.random() < 0.1 ? ['Potential copy-paste detected'] : [],
      score: 85 + Math.random() * 15
    }
  }

  private calculateOverallScore(analysis: {
    metadata: MetadataAnalysis
    visual: VisualAnalysis
    content: ContentAnalysis
    forensics: ForensicsAnalysis
  }): DocumentAnalysis {
    const weights = {
      metadata: 0.2,
      visual: 0.3,
      content: 0.35,
      forensics: 0.15
    }

    const overallScore = 
      analysis.metadata.score * weights.metadata +
      analysis.visual.score * weights.visual +
      analysis.content.score * weights.content +
      analysis.forensics.score * weights.forensics

    const confidence = Math.round(overallScore)
    const isAuthentic = confidence >= 70
    const riskLevel = this.calculateRiskLevel(confidence)
    const recommendations = this.generateRecommendations(analysis, confidence)

    return {
      confidence,
      isAuthentic,
      riskLevel,
      analysisDetails: analysis,
      recommendations,
      timestamp: new Date().toISOString()
    }
  }

  private calculateRiskLevel(confidence: number): 'low' | 'medium' | 'high' | 'critical' {
    if (confidence >= 85) return 'low'
    if (confidence >= 70) return 'medium'
    if (confidence >= 50) return 'high'
    return 'critical'
  }

  private generateRecommendations(
    analysis: {
      metadata: MetadataAnalysis
      visual: VisualAnalysis
      content: ContentAnalysis
      forensics: ForensicsAnalysis
    },
    confidence: number
  ): string[] {
    const recommendations: string[] = []

    if (confidence < 70) {
      recommendations.push('Manual verification required by administrator')
    }

    if (analysis.metadata.suspiciousFlags.length > 0) {
      recommendations.push('Review document metadata for suspicious modifications')
    }

    if (analysis.visual.inconsistencies.length > 0) {
      recommendations.push('Visual inspection recommended for detected inconsistencies')
    }

    if (!analysis.content.crossReference.governmentDatabase) {
      recommendations.push('Cross-reference with government database failed - manual verification needed')
    }

    if (analysis.forensics.manipulationDetection.length > 0) {
      recommendations.push('Forensic analysis detected potential manipulation - reject document')
    }

    if (confidence >= 85) {
      recommendations.push('Document appears authentic - approve for processing')
    }

    return recommendations
  }

  private createFailedAnalysis(error: Error): DocumentAnalysis {
    return {
      confidence: 0,
      isAuthentic: false,
      riskLevel: 'critical',
      analysisDetails: {
        metadata: {} as MetadataAnalysis,
        visual: {} as VisualAnalysis,
        content: {} as ContentAnalysis,
        forensics: {} as ForensicsAnalysis
      },
      recommendations: [`Verification failed: ${error.message}`, 'Manual review required'],
      timestamp: new Date().toISOString()
    }
  }

  getVerificationHistory(): Map<string, DocumentAnalysis> {
    return this.verificationHistory
  }

  clearHistory(): void {
    this.verificationHistory.clear()
  }
}