import { readFile, writeFile, mkdir } from "fs/promises"
import { existsSync } from "fs"
import path from "path"

interface Document {
  content: string
  metadata: {
    originalName: string
    baseName: string
    chunkPath: string
    documentType: string
  }
}

interface EmbeddedDocument extends Document {
  embedding: number[]
}

interface SearchResult {
  document: Document
  similarity: number
}

export class VectorStore {
  private userId: string
  private documentsDir: string
  private embeddingsDir: string
  private documents: EmbeddedDocument[] = []

  constructor(userId: string) {
    this.userId = userId
    this.documentsDir = path.join("user_data", userId, "processed_data", "document_chunks")
    this.embeddingsDir = path.join("user_data", userId, "processed_data", "embeddings")
  }

  async initialize(): Promise<void> {
    if (!existsSync(this.embeddingsDir)) {
      await mkdir(this.embeddingsDir, { recursive: true })
    }
    await this.loadExistingEmbeddings()
  }

  async addDocuments(chunkFiles: any[]): Promise<void> {
    const newDocuments: Document[] = []

    for (const chunkFile of chunkFiles) {
      try {
        const content = await readFile(chunkFile.chunkPath, "utf-8")

        const document: Document = {
          content: content.trim(),
          metadata: {
            originalName: chunkFile.originalFullFilename,
            baseName: chunkFile.originalBaseName,
            chunkPath: chunkFile.chunkPath,
            documentType: chunkFile.documentType,
          },
        }

        newDocuments.push(document)
      } catch (error) {
        console.error(`Error reading chunk file ${chunkFile.chunkPath}:`, error)
      }
    }

    if (newDocuments.length > 0) {
      const embeddings = await this.generateEmbeddings(newDocuments.map((doc) => doc.content))

      const embeddedDocs: EmbeddedDocument[] = newDocuments.map((doc, index) => ({
        ...doc,
        embedding: embeddings[index],
      }))

      this.documents.push(...embeddedDocs)
      await this.saveEmbeddings()
    }
  }

  async search(query: string, k = 5): Promise<SearchResult[]> {
    if (this.documents.length === 0) {
      return []
    }

    const queryEmbedding = await this.generateEmbeddings([query])
    const queryVector = queryEmbedding[0]

    const similarities = this.documents.map((doc) => ({
      document: {
        content: doc.content,
        metadata: doc.metadata,
      },
      similarity: this.cosineSimilarity(queryVector, doc.embedding),
    }))

    // Sort by similarity (highest first) and return top k
    return similarities.sort((a, b) => b.similarity - a.similarity).slice(0, k)
  }

  private async generateEmbeddings(texts: string[]): Promise<number[][]> {
    try {
      const response = await fetch("/api/embeddings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ texts }),
      })

      if (!response.ok) {
        throw new Error(`Embedding API error: ${response.statusText}`)
      }

      const result = await response.json()
      return result.embeddings
    } catch (error) {
      console.error("Error generating embeddings:", error)
      throw error
    }
  }

  private cosineSimilarity(a: number[], b: number[]): number {
    if (a.length !== b.length) {
      throw new Error("Vectors must have the same length")
    }

    let dotProduct = 0
    let normA = 0
    let normB = 0

    for (let i = 0; i < a.length; i++) {
      dotProduct += a[i] * b[i]
      normA += a[i] * a[i]
      normB += b[i] * b[i]
    }

    normA = Math.sqrt(normA)
    normB = Math.sqrt(normB)

    if (normA === 0 || normB === 0) {
      return 0
    }

    return dotProduct / (normA * normB)
  }

  private async saveEmbeddings(): Promise<void> {
    try {
      const embeddingsFile = path.join(this.embeddingsDir, "embeddings.json")
      const data = {
        userId: this.userId,
        documents: this.documents,
        timestamp: new Date().toISOString(),
      }

      await writeFile(embeddingsFile, JSON.stringify(data, null, 2))
    } catch (error) {
      console.error("Error saving embeddings:", error)
    }
  }

  private async loadExistingEmbeddings(): Promise<void> {
    try {
      const embeddingsFile = path.join(this.embeddingsDir, "embeddings.json")

      if (existsSync(embeddingsFile)) {
        const data = await readFile(embeddingsFile, "utf-8")
        const parsed = JSON.parse(data)

        if (parsed.userId === this.userId && parsed.documents) {
          this.documents = parsed.documents
        }
      }
    } catch (error) {
      console.error("Error loading existing embeddings:", error)
      this.documents = []
    }
  }

  getDocumentCount(): number {
    return this.documents.length
  }

  getUniqueDocuments(): string[] {
    const uniqueNames = new Set(this.documents.map((doc) => doc.metadata.originalName))
    return Array.from(uniqueNames)
  }
}
