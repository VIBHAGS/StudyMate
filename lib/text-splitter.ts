import { writeFile } from "fs/promises"
import path from "path"

interface ChunkMetadata {
  originalName: string
  baseName: string
  documentType: string
}

interface ChunkFile {
  chunkFilename: string
  chunkPath: string
  originalFullFilename: string
  originalBaseName: string
  documentType: string
}

export class TextSplitter {
  private chunkSize: number
  private chunkOverlap: number

  constructor(chunkSize = 800, chunkOverlap = 100) {
    this.chunkSize = chunkSize
    this.chunkOverlap = chunkOverlap
  }

  splitText(text: string): string[] {
    if (!text || text.trim().length === 0) {
      return []
    }

    const cleanText = this.cleanText(text)

    // If text is shorter than chunk size, return as single chunk
    if (cleanText.length <= this.chunkSize) {
      return [cleanText]
    }

    const chunks: string[] = []
    let start = 0

    while (start < cleanText.length) {
      let end = start + this.chunkSize

      // If this isn't the last chunk, try to break at a sentence or word boundary
      if (end < cleanText.length) {
        // Look for sentence endings within the last 100 characters
        const sentenceEnd = cleanText.lastIndexOf(".", end)
        const questionEnd = cleanText.lastIndexOf("?", end)
        const exclamationEnd = cleanText.lastIndexOf("!", end)

        const bestSentenceEnd = Math.max(sentenceEnd, questionEnd, exclamationEnd)

        if (bestSentenceEnd > start + this.chunkSize * 0.5) {
          end = bestSentenceEnd + 1
        } else {
          // Fall back to word boundary
          const wordEnd = cleanText.lastIndexOf(" ", end)
          if (wordEnd > start + this.chunkSize * 0.5) {
            end = wordEnd
          }
        }
      }

      const chunk = cleanText.slice(start, end).trim()
      if (chunk.length > 0) {
        chunks.push(chunk)
      }

      // Move start position, accounting for overlap
      start = Math.max(start + this.chunkSize - this.chunkOverlap, end)
    }

    return chunks
  }

  async saveChunks(chunks: string[], outputDir: string, metadata: ChunkMetadata): Promise<ChunkFile[]> {
    const chunkFiles: ChunkFile[] = []

    for (let i = 0; i < chunks.length; i++) {
      const chunkFilename = `chunk_${i + 1}.txt`
      const chunkPath = path.join(outputDir, chunkFilename)

      try {
        await writeFile(chunkPath, chunks[i], "utf-8")

        chunkFiles.push({
          chunkFilename,
          chunkPath,
          originalFullFilename: metadata.originalName,
          originalBaseName: metadata.baseName,
          documentType: metadata.documentType,
        })
      } catch (error) {
        console.error(`Failed to save chunk ${i + 1} for ${metadata.originalName}:`, error)
        // Continue with other chunks even if one fails
      }
    }

    return chunkFiles
  }

  private cleanText(text: string): string {
    return text
      .replace(/\r\n/g, "\n")
      .replace(/\r/g, "\n")
      .replace(/\s+/g, " ")
      .replace(/\n\s*\n/g, "\n")
      .trim()
  }
}
