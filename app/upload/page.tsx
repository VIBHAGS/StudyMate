"use client"

import { useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Brain, Upload, FileText, CheckCircle, XCircle, ArrowLeft, ArrowRight } from "lucide-react"
import { useDropzone } from "react-dropzone"
import { AuthGuard } from "@/components/auth-guard"
import { UserMenu } from "@/components/user-menu"
import { useUser } from "@/contexts/user-context"

const ALLOWED_FILE_TYPES = ["pdf", "docx", "txt", "csv"]
const MAX_FILE_SIZE_MB = 200
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024

interface UploadedFile {
  file: File
  id: string
  status: "pending" | "uploading" | "processing" | "completed" | "error"
  progress: number
  error?: string
}

function UploadPageContent() {
  const { user } = useUser()
  const [files, setFiles] = useState<UploadedFile[]>([])
  const [isProcessing, setIsProcessing] = useState(false)
  const [processingStep, setProcessingStep] = useState("")
  const router = useRouter()

  const onDrop = useCallback((acceptedFiles: File[], rejectedFiles: any[]) => {
    // Handle rejected files
    rejectedFiles.forEach((rejection) => {
      console.log("Rejected file:", rejection.file.name, rejection.errors)
    })

    // Process accepted files
    const newFiles: UploadedFile[] = acceptedFiles
      .filter((file) => {
        const extension = file.name.split(".").pop()?.toLowerCase()
        const isValidType = extension && ALLOWED_FILE_TYPES.includes(extension)
        const isValidSize = file.size <= MAX_FILE_SIZE_BYTES

        if (!isValidType) {
          console.log(`Invalid file type: ${file.name}`)
          return false
        }
        if (!isValidSize) {
          console.log(`File too large: ${file.name}`)
          return false
        }
        return true
      })
      .map((file) => ({
        file,
        id: Math.random().toString(36).substr(2, 9),
        status: "pending" as const,
        progress: 0,
      }))

    setFiles((prev) => [...prev, ...newFiles])
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
      "text/plain": [".txt"],
      "text/csv": [".csv"],
    },
    maxSize: MAX_FILE_SIZE_BYTES,
    multiple: true,
  })

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id))
  }

  const processFiles = async () => {
    if (files.length === 0 || !user) return

    setIsProcessing(true)
    setProcessingStep("Uploading files...")

    try {
      // Step 1: Upload files
      const formData = new FormData()
      formData.append("userId", user.username)

      files.forEach((uploadedFile) => {
        formData.append("files", uploadedFile.file)
      })

      // Update all files to uploading status
      setFiles((prev) => prev.map((f) => ({ ...f, status: "uploading" })))

      const uploadResponse = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      })

      if (!uploadResponse.ok) {
        const error = await uploadResponse.json()
        throw new Error(error.error || "Upload failed")
      }

      const uploadResult = await uploadResponse.json()

      // Update upload progress
      setFiles((prev) => prev.map((f) => ({ ...f, progress: 100, status: "processing" })))

      // Step 2: Process files
      setProcessingStep("Extracting text from documents...")

      const processResponse = await fetch("/api/process", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: user.username,
          files: uploadResult.files,
        }),
      })

      if (!processResponse.ok) {
        const error = await processResponse.json()
        throw new Error(error.error || "Processing failed")
      }

      const processResult = await processResponse.json()

      setProcessingStep("Creating text chunks...")
      await new Promise((resolve) => setTimeout(resolve, 1000))

      setProcessingStep("Building search index...")
      await new Promise((resolve) => setTimeout(resolve, 1500))

      // Mark all files as completed
      setFiles((prev) => prev.map((f) => ({ ...f, status: "completed", progress: 100 })))

      // Store processing result for later use
      localStorage.setItem(`studymate_processed_${user.username}`, JSON.stringify(processResult))

      // Redirect to chat after a brief delay
      setTimeout(() => {
        router.push("/chat")
      }, 1000)
    } catch (error) {
      console.error("Processing error:", error)
      setFiles((prev) =>
        prev.map((f) => ({
          ...f,
          status: "error",
          error: error instanceof Error ? error.message : "Processing failed",
        })),
      )
      setProcessingStep("")
    } finally {
      setIsProcessing(false)
    }
  }

  const getFileIcon = (filename: string) => {
    const extension = filename.split(".").pop()?.toLowerCase()
    return <FileText className="h-5 w-5 text-blue-600" />
  }

  const getStatusIcon = (status: UploadedFile["status"]) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-5 w-5 text-green-600" />
      case "error":
        return <XCircle className="h-5 w-5 text-red-600" />
      default:
        return null
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <Button variant="ghost" asChild className="text-gray-600 hover:text-blue-600 mb-4">
            <Link href="/">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Home
            </Link>
          </Button>

          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center space-x-2 mb-2">
                <Brain className="h-8 w-8 text-blue-600" />
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  StudyMate
                </h1>
              </div>
              <p className="text-gray-600">Welcome back, {user?.username}</p>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="outline" asChild>
                <Link href="/chat">Go to Chat</Link>
              </Button>
              <UserMenu />
            </div>
          </div>
        </div>

        {/* Upload Section */}
        <Card className="border-0 shadow-lg mb-8">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Upload className="h-6 w-6 text-blue-600" />
              <span>Upload Study Materials</span>
            </CardTitle>
            <CardDescription>
              Upload PDFs, DOCX, TXT, or CSV files. Maximum {MAX_FILE_SIZE_MB}MB per file.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div
              {...getRootProps()}
              className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                isDragActive ? "border-blue-500 bg-blue-50" : "border-gray-300 hover:border-blue-400 hover:bg-gray-50"
              }`}
            >
              <input {...getInputProps()} />
              <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              {isDragActive ? (
                <p className="text-blue-600 font-medium">Drop your files here...</p>
              ) : (
                <div>
                  <p className="text-gray-600 mb-2">
                    <strong>Click to browse</strong> or drag and drop your study materials
                  </p>
                  <p className="text-sm text-gray-500">
                    Supports: {ALLOWED_FILE_TYPES.map((type) => type.toUpperCase()).join(", ")}
                  </p>
                </div>
              )}
            </div>

            {/* File List */}
            {files.length > 0 && (
              <div className="mt-6 space-y-3">
                <h4 className="font-medium text-gray-800">Uploaded Files ({files.length})</h4>
                {files.map((uploadedFile) => (
                  <div key={uploadedFile.id} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                    {getFileIcon(uploadedFile.file.name)}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">{uploadedFile.file.name}</p>
                      <p className="text-xs text-gray-500">{formatFileSize(uploadedFile.file.size)}</p>
                      {(uploadedFile.status === "uploading" || uploadedFile.status === "processing") && (
                        <Progress value={uploadedFile.progress} className="mt-1 h-1" />
                      )}
                      {uploadedFile.error && <p className="text-xs text-red-600 mt-1">{uploadedFile.error}</p>}
                    </div>
                    <div className="flex items-center space-x-2">
                      {getStatusIcon(uploadedFile.status)}
                      <span className="text-xs text-gray-500 capitalize">{uploadedFile.status}</span>
                      {uploadedFile.status === "pending" && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeFile(uploadedFile.id)}
                          className="h-6 w-6 p-0"
                        >
                          <XCircle className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Process Button */}
            {files.length > 0 && !isProcessing && (
              <div className="mt-6">
                <Button
                  onClick={processFiles}
                  className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                  size="lg"
                >
                  Process Documents for {user?.username}
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </div>
            )}

            {/* Processing Status */}
            {isProcessing && (
              <div className="mt-6">
                <Alert>
                  <AlertDescription className="flex items-center space-x-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                    <span>{processingStep}</span>
                  </AlertDescription>
                </Alert>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Tips */}
        <Card className="border-0 shadow-lg bg-blue-50">
          <CardContent className="pt-6">
            <h4 className="font-medium text-blue-800 mb-3">Tips for Best Results</h4>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• Upload clear, text-based PDFs for optimal text extraction</li>
              <li>• Include textbooks, lecture notes, research papers, and study guides</li>
              <li>• Larger documents provide more context for better answers</li>
              <li>• You can upload multiple files to build a comprehensive knowledge base</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default function UploadPage() {
  return (
    <AuthGuard>
      <UploadPageContent />
    </AuthGuard>
  )
}
