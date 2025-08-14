import { WatsonXAI } from "@ibm-cloud/watsonx-ai"

interface WatsonxConfig {
  apiKey?: string
  serviceUrl?: string
  projectId?: string
  version?: string
}

interface GenerateTextParams {
  input: string
  maxNewTokens?: number
  temperature?: number
  topP?: number
  repetitionPenalty?: number
}

interface GenerateTextResponse {
  generatedText: string
  tokenCount?: number
  finishReason?: string
}

export class WatsonxClient {
  private client: WatsonXAI
  private projectId: string
  private modelId: string

  constructor(config: WatsonxConfig) {
    // Initialize the Watson X AI client
    this.client = WatsonXAI.newInstance({
      version: config.version || "2024-05-31",
      serviceUrl: config.serviceUrl || "https://us-south.ml.cloud.ibm.com",
    })

    this.projectId = config.projectId || ""
    this.modelId = "mistralai/mixtral-8x7b-instruct-v01" // Use Mixtral model as specified
  }

  async generateText(params: GenerateTextParams): Promise<GenerateTextResponse> {
    try {
      const textGenParams = {
        input: params.input,
        modelId: this.modelId,
        projectId: this.projectId,
        parameters: {
          max_new_tokens: params.maxNewTokens || 512,
          temperature: params.temperature || 0.7,
          top_p: params.topP || 0.9,
          repetition_penalty: params.repetitionPenalty || 1.1,
        },
      }

      const response = await this.client.generateText(textGenParams)

      if (response.result && response.result.results && response.result.results.length > 0) {
        const result = response.result.results[0]
        return {
          generatedText: result.generated_text || "",
          tokenCount: result.generated_token_count,
          finishReason: result.stop_reason,
        }
      } else {
        throw new Error("No results returned from Watson X AI")
      }
    } catch (error) {
      console.error("Watson X AI generation error:", error)
      throw new Error(`Failed to generate text: ${error instanceof Error ? error.message : "Unknown error"}`)
    }
  }

  async isHealthy(): Promise<boolean> {
    try {
      // Simple health check with a minimal request
      const response = await this.generateText({
        input: "Hello",
        maxNewTokens: 5,
      })
      return response.generatedText.length > 0
    } catch (error) {
      console.error("Watson X AI health check failed:", error)
      return false
    }
  }
}

// Singleton instance
let watsonxClient: WatsonxClient | null = null

export function getWatsonxClient(): WatsonxClient {
  if (!watsonxClient) {
    watsonxClient = new WatsonxClient({
      apiKey: process.env.WATSONX_AI_APIKEY,
      serviceUrl: process.env.WATSONX_AI_SERVICE_URL,
      projectId: process.env.WATSONX_AI_PROJECT_ID,
    })
  }
  return watsonxClient
}
