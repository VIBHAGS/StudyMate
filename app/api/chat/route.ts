import { type NextRequest, NextResponse } from "next/server"
import { getWatsonxClient } from "@/lib/watsonx-client"

interface SearchResult {
  content: string
  metadata: {
    originalName: string
    baseName: string
  }
  similarity: number
}

export async function POST(request: NextRequest) {
  try {
    const { query, userId, searchResults } = await request.json()

    if (!query || !userId) {
      return NextResponse.json({ error: "Query and userId are required" }, { status: 400 })
    }

    // Generate response using IBM Watsonx
    const answer = await generateWatsonxAnswer(query, searchResults || [])

    return NextResponse.json({
      answer,
      query,
      userId,
      sourcesUsed: searchResults?.length || 0,
    })
  } catch (error) {
    console.error("Chat API error:", error)
    return NextResponse.json({ error: "Failed to generate response" }, { status: 500 })
  }
}

async function generateWatsonxAnswer(query: string, searchResults: SearchResult[]): Promise<string> {
  try {
    const watsonxClient = getWatsonxClient()

    // Check if we have relevant context from search results
    if (!searchResults || searchResults.length === 0) {
      return "I couldn't find any relevant information in your uploaded documents to answer that question. Please make sure you have uploaded study materials that contain information about this topic."
    }

    // Prepare context from search results
    const context = searchResults
      .slice(0, 3) // Use top 3 most relevant results
      .map((result, index) => {
        return `Source ${index + 1} (from ${result.metadata.originalName}):\n${result.content}`
      })
      .join("\n\n")

    // Create a well-structured prompt for academic Q&A
    const prompt = `You are StudyMate, an AI academic assistant that helps students understand their study materials. You provide clear, accurate, and educational responses based on the provided context.

Context from student's documents:
${context}

Student's question: ${query}

Instructions:
- Answer the question based ONLY on the provided context
- Be clear, concise, and educational
- If the context doesn't contain enough information to fully answer the question, say so
- Use examples from the context when helpful
- Structure your response in a student-friendly way
- Do not make up information not present in the context

Answer:`

    // Generate response using IBM Watsonx
    const response = await watsonxClient.generateText({
      input: prompt,
      maxNewTokens: 512,
      temperature: 0.7,
      topP: 0.9,
      repetitionPenalty: 1.1,
    })

    if (!response.generatedText || response.generatedText.trim().length === 0) {
      throw new Error("Empty response from Watson X AI")
    }

    return response.generatedText.trim()
  } catch (error) {
    console.error("Watson X AI error:", error)

    // Fallback to simple response if Watson X AI fails
    return generateFallbackAnswer(query, searchResults)
  }
}

function generateFallbackAnswer(query: string, searchResults: SearchResult[]): string {
  if (!searchResults || searchResults.length === 0) {
    return "I couldn't find any relevant information in your uploaded documents to answer that question. Please make sure you have uploaded study materials that contain information about this topic."
  }

  // Extract key information from search results
  const topResults = searchResults.slice(0, 3)
  const sources = topResults.map((result) => result.metadata.originalName)
  const uniqueSources = [...new Set(sources)]

  // Generate a contextual response
  const context = topResults.map((result) => result.content).join("\n\n")

  // Simple response generation (fallback when Watson X AI is unavailable)
  let answer = `Based on your study materials, here's what I found about "${query}":\n\n`

  if (context.length > 0) {
    // Extract key sentences or concepts
    const sentences = context.split(/[.!?]+/).filter((s) => s.trim().length > 20)
    const relevantSentences = sentences.slice(0, 3)

    answer += relevantSentences.join(". ") + "."

    if (uniqueSources.length > 0) {
      answer += `\n\nThis information comes from: ${uniqueSources.join(", ")}.`
    }

    answer +=
      "\n\nNote: This response was generated using a fallback system. For better answers, please ensure IBM Watsonx is properly configured."
  } else {
    answer =
      "I found some relevant content in your documents, but I need more specific information to provide a detailed answer. Could you try rephrasing your question or being more specific about what you'd like to know?"
  }

  return answer
}
