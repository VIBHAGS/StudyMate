import { NextResponse } from "next/server"
import formidable from "formidable"
import { writeFile, mkdir } from "fs/promises"
import { existsSync } from "fs"
import path from "path"

const UPLOAD_DIR = "user_data"
const MAX_FILE_SIZE = 200 * 1024 * 1024 // 200MB
const ALLOWED_TYPES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain",
  "text/csv",
]

// Disable Next.js body parsing for this route
export const config = {
  api: {
    bodyParser: false,
  },
}

export async function POST(request: Request) {
  try {
    const form = formidable({ maxFileSize: MAX_FILE_SIZE, multiples: true })
    const [fields, files] = await new Promise<any>((resolve, reject) => {
      form.parse(request as any, (err, fields, files) => {
        if (err) reject(err)
        else resolve([fields, files])
      })
    })

    const userId = fields.userId?.[0] || fields.userId
    if (!userId) {
      return NextResponse.json({ error: "User ID is required" }, { status: 400 })
    }

    const userUploadDir = path.join(UPLOAD_DIR, userId, "uploaded_docs")
    if (!existsSync(userUploadDir)) {
      await mkdir(userUploadDir, { recursive: true })
    }

    const uploadedFiles = []
    const fileArray = Array.isArray(files.files) ? files.files : [files.files]

    for (const file of fileArray) {
      if (!ALLOWED_TYPES.includes(file.mimetype)) {
        return NextResponse.json(
          { error: `File type ${file.mimetype} not allowed for ${file.originalFilename}` },
          { status: 400 }
        )
      }
      if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          { error: `File ${file.originalFilename} exceeds maximum size of 200MB` },
          { status: 400 }
        )
      }
      const timestamp = Date.now()
      const sanitizedName = file.originalFilename.replace(/[^a-zA-Z0-9.-]/g, "_")
      const filename = `${timestamp}_${sanitizedName}`
      const filepath = path.join(userUploadDir, filename)
      const buffer = await fs.promises.readFile(file.filepath)
      await writeFile(filepath, buffer)
      uploadedFiles.push({
        originalName: file.originalFilename,
        filename,
        filepath,
        size: file.size,
        type: file.mimetype,
      })
    }

    return NextResponse.json({
      message: "Files uploaded successfully",
      files: uploadedFiles,
    })
  } catch (error) {
    console.error("Upload error:", error)
    return NextResponse.json(
      { error: "Failed to upload files" },
      { status: 500 }
    )
  }
}