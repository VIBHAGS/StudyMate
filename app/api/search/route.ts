import { type NextRequest, NextResponse } from "next/server"
import { VectorStore } from "@/lib/vector-store"

export async function POST(request: NextRequest) {
  try {
    const { query, userId, k = 5 } = await request.json()

    if (!query || !userId) {
      return NextResponse.json({ error: "Query and userId are required" }, { status: 400 })
    }

    const vectorStore = new VectorStore(userId)
    await vectorStore.initialize()

    const results = await vectorStore.search(query, k)

    return NextResponse.json({
      query,
      results: results.map((result) => ({
        content: result.document.content,
        metadata: result.document.metadata,
        similarity: result.similarity,
      })),
      totalDocuments: vectorStore.getDocumentCount(),
      uniqueDocuments: vectorStore.getUniqueDocuments(),
    })
  } catch (error) {
    console.error("Search error:", error)
    return NextResponse.json({ error: "Search failed" }, { status: 500 })
  }
}
