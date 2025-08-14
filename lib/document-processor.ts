import { readFile } from "fs/promises"
import path from "path"

export class DocumentProcessor {
  async extractText(filepath: string, mimeType: string): Promise<string> {
    try {
      const extension = path.extname(filepath).toLowerCase()

      switch (extension) {
        case ".txt":
          return await this.extractFromTxt(filepath)
        case ".csv":
          return await this.extractFromCsv(filepath)
        case ".pdf":
          return await this.extractFromPdf(filepath)
        case ".docx":
          return await this.extractFromDocx(filepath)
        default:
          throw new Error(`Unsupported file type: ${extension}`)
      }
    } catch (error) {
      console.error(`Error extracting text from ${filepath}:`, error)
      throw error
    }
  }

  private async extractFromTxt(filepath: string): Promise<string> {
    try {
      const buffer = await readFile(filepath)
      // Try UTF-8 first, fallback to latin-1 if needed
      try {
        return buffer.toString("utf-8")
      } catch {
        return buffer.toString("latin-1")
      }
    } catch (error) {
      throw new Error(`Failed to read text file: ${error}`)
    }
  }

  private async extractFromCsv(filepath: string): Promise<string> {
    try {
      const content = await readFile(filepath, "utf-8")
      // Convert CSV to readable text format
      const lines = content.split("\n")
      const headers = lines[0]?.split(",") || []

      let text = `CSV Data:\nHeaders: ${headers.join(", ")}\n\n`

      for (let i = 1; i < Math.min(lines.length, 1000); i++) {
        // Limit to first 1000 rows
        const row = lines[i]?.split(",") || []
        if (row.length > 0) {
          text += `Row ${i}: ${row.join(", ")}\n`
        }
      }

      return text
    } catch (error) {
      throw new Error(`Failed to read CSV file: ${error}`)
    }
  }

  private async extractFromPdf(filepath: string): Promise<string> {
    // For now, return a placeholder. In a real implementation, you would use a PDF parsing library
    // like pdf-parse or pdf2pic with OCR capabilities
    try {
      // This is a placeholder - in production you'd use a proper PDF parser
      const buffer = await readFile(filepath)

      // Simple text extraction attempt (this won't work for most PDFs)
      const text = buffer.toString("utf-8")

      // If we can't extract meaningful text, return a message
      if (text.length < 100 || !text.includes(" ")) {
        return `PDF file: ${path.basename(filepath)}\n\nNote: This PDF requires advanced text extraction. Please ensure the PDF contains selectable text rather than scanned images for best results.`
      }

      return text
    } catch (error) {
      throw new Error(`Failed to extract text from PDF: ${error}`)
    }
  }

  private async extractFromDocx(filepath: string): Promise<string> {
    // For now, return a placeholder. In a real implementation, you would use a library
    // like mammoth or docx-parser
    try {
      // This is a placeholder - in production you'd use a proper DOCX parser
      const buffer = await readFile(filepath)

      // Simple attempt to extract text (this won't work properly for DOCX)
      const text = buffer.toString("utf-8")

      // Return a placeholder message
      return `DOCX file: ${path.basename(filepath)}\n\nNote: This DOCX file requires advanced text extraction. The content will be processed when proper DOCX parsing is implemented.`
    } catch (error) {
      throw new Error(`Failed to extract text from DOCX: ${error}`)
    }
  }

  private cleanText(text: string): string {
    // Remove excessive whitespace and normalize
    return text
      .replace(/\s+/g, " ")
      .replace(/\n\s*\n/g, "\n")
      .trim()
  }
}
