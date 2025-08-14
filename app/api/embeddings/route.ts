import { type NextRequest, NextResponse } from "next/server"

// Simple embedding generation using a basic approach
// In production, you'd use a proper embedding model like sentence-transformers
export async function POST(request: NextRequest) {
  try {
    const { texts } = await request.json()

    if (!texts || !Array.isArray(texts)) {
      return NextResponse.json({ error: "Invalid texts array" }, { status: 400 })
    }

    // Generate simple embeddings using TF-IDF-like approach
    const embeddings = texts.map((text) => generateSimpleEmbedding(text))

    return NextResponse.json({ embeddings })
  } catch (error) {
    console.error("Embedding generation error:", error)
    return NextResponse.json({ error: "Failed to generate embeddings" }, { status: 500 })
  }
}

function generateSimpleEmbedding(text: string): number[] {
  // This is a simplified embedding approach for demo purposes
  // In production, you'd use a proper transformer model

  const words = text
    .toLowerCase()
    .replace(/[^\w\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 2)

  // Create a fixed-size embedding vector (384 dimensions)
  const embeddingSize = 384
  const embedding = new Array(embeddingSize).fill(0)

  // Simple hash-based embedding
  for (const word of words) {
    const hash1 = simpleHash(word) % embeddingSize
    const hash2 = simpleHash(word + "salt") % embeddingSize
    const hash3 = simpleHash(word + "pepper") % embeddingSize

    embedding[hash1] += 1
    embedding[hash2] += 0.5
    embedding[hash3] += 0.25
  }

  // Normalize the embedding
  const norm = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0))
  if (norm > 0) {
    for (let i = 0; i < embedding.length; i++) {
      embedding[i] /= norm
    }
  }

  return embedding
}

function simpleHash(str: string): number {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i)
    hash = (hash << 5) - hash + char
    hash = hash & hash // Convert to 32-bit integer
  }
  return Math.abs(hash)
}
