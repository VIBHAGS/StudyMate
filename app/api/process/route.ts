import { NextRequest, NextResponse } from "next/server"
import { DocumentProcessor } from "@/lib/document-processor"
import { TextSplitter } from "@/lib/text-splitter"
import { VectorStore } from "@/lib/vector-store"
import { mkdir, writeFile } from "fs/promises"
import { existsSync } from "fs"
import path from "path"

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const userId = formData.get("userId") as string
    const files = formData.getAll("files") as File[]

    if (!userId || files.length === 0) {
      return NextResponse.json({ error: "Invalid request data" }, { status: 400 })
    }

    const processor = new DocumentProcessor()
    const splitter = new TextSplitter()
    const vectorStore = new VectorStore(userId)
    await vectorStore.initialize()

    const uploadDir = path.join(process.cwd(), "user_data", userId, "uploads")
    await mkdir(uploadDir, { recursive: true })

    const userChunkDir = path.join("user_data", userId, "processed_data", "document_chunks")
    if (!existsSync(userChunkDir)) {
      await mkdir(userChunkDir, { recursive: true })
    }

    const processedFiles: any[] = []
    const allChunkFiles: string[] = []

    for (const file of files) {
      try {
        const buffer = Buffer.from(await file.arrayBuffer())
        const savedPath = path.join(uploadDir, file.name)
        await writeFile(savedPath, buffer)

        const text = await processor.extractText(savedPath, path.extname(file.name))
        if (!text || text.trim().length === 0) {
          console.warn(`No text extracted from ${file.name}`)
          continue
        }

        const chunks = splitter.splitText(text)
        if (chunks.length === 0) {
          console.warn(`No chunks created from ${file.name}`)
          continue
        }

        const baseFilename = path.parse(file.name).name
        const fileChunkDir = path.join(userChunkDir, baseFilename)
        await mkdir(fileChunkDir, { recursive: true })

        const chunkFiles = await splitter.saveChunks(chunks, fileChunkDir, {
          originalName: file.name,
          baseName: baseFilename,
          documentType: "Normal Document",
        })

        allChunkFiles.push(...chunkFiles)

        processedFiles.push({
          originalName: file.name,
          baseName: baseFilename,
          chunksCount: chunks.length,
          chunkFiles,
        })
      } catch (err) {
        console.error(`Error processing ${file.name}:`, err)
      }
    }

    if (processedFiles.length === 0) {
      return NextResponse.json({ error: "No files could be processed successfully" }, { status: 400 })
    }

    if (allChunkFiles.length > 0) {
      await vectorStore.addDocuments(allChunkFiles)
    }

    return NextResponse.json({
      message: "Files processed successfully",
      processedFiles,
      totalChunks: processedFiles.reduce((sum, f) => sum + f.chunksCount, 0),
      embeddedChunks: allChunkFiles.length,
      vectorStoreStats: {
        totalDocuments: vectorStore.getDocumentCount(),
        uniqueDocuments: vectorStore.getUniqueDocuments(),
      },
    })
  } catch (error) {
    console.error("Processing error:", error)
    return NextResponse.json({ error: "Failed to process files" }, { status: 500 })
  }
}
