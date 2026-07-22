import { promises as fs } from "fs"
import path from "path"
import crypto from "crypto"

// Deliberately OUTSIDE /public — KTP, selfie, and face-verification photos
// are ID documents and must never get a guessable public URL. They're only
// ever served through /api/seller/documents, which checks the requester is
// the owner or an admin.
export const ID_DOCS_DIR = path.join(process.cwd(), "storage", "id-docs")
// Old name kept as an alias so existing imports don't break.
export const SELLER_DOCS_DIR = ID_DOCS_DIR

const ALLOWED_MIME = new Set(["image/jpeg", "image/png", "image/webp"])
const MAX_BYTES = 5 * 1024 * 1024 // 5MB

export class UploadError extends Error {}

export async function saveIdDocument(userId: string, field: string, file: File): Promise<string> {
  if (!ALLOWED_MIME.has(file.type)) {
    throw new UploadError("File harus berupa gambar JPG, PNG, atau WebP")
  }
  if (file.size > MAX_BYTES) {
    throw new UploadError("Ukuran file maksimal 5MB")
  }

  const dir = path.join(ID_DOCS_DIR, userId)
  await fs.mkdir(dir, { recursive: true })

  const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg"
  const filename = `${field}-${Date.now()}-${crypto.randomBytes(4).toString("hex")}.${ext}`
  const fullPath = path.join(dir, filename)

  const buffer = Buffer.from(await file.arrayBuffer())
  await fs.writeFile(fullPath, buffer)

  // Stored as a relative path (userId/filename) — never a full public URL.
  return path.join(userId, filename)
}

// Old name kept as an alias so existing imports don't break.
export const saveSellerDocument = saveIdDocument

export function resolveSellerDocumentPath(relativePath: string): string {
  const full = path.normalize(path.join(ID_DOCS_DIR, relativePath))
  // Guard against path traversal (e.g. "../../etc/passwd") since the path
  // segment comes from a URL.
  if (!full.startsWith(ID_DOCS_DIR)) {
    throw new UploadError("Invalid path")
  }
  return full
}

// Product photos ARE meant to be public (marketing images), so unlike ID
// docs these live under /public and get a normal URL.
const PRODUCT_IMAGES_DIR = path.join(process.cwd(), "public", "uploads", "products")

export async function saveProductImage(sellerId: string, file: File): Promise<string> {
  if (!ALLOWED_MIME.has(file.type)) {
    throw new UploadError("File harus berupa gambar JPG, PNG, atau WebP")
  }
  if (file.size > MAX_BYTES) {
    throw new UploadError("Ukuran file maksimal 5MB")
  }

  const dir = path.join(PRODUCT_IMAGES_DIR, sellerId)
  await fs.mkdir(dir, { recursive: true })

  const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg"
  const filename = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}.${ext}`
  await fs.writeFile(path.join(dir, filename), Buffer.from(await file.arrayBuffer()))

  return `/uploads/products/${sellerId}/${filename}`
}
