export interface BioData {
  content: string
  updatedAt: string
}

export interface TrackData {
  id: number
  title: string
  description?: string | null
  audioPath: string
  coverPath?: string | null
  order: number
  published: boolean
  createdAt: string
  updatedAt: string
}

export interface MediaFileData {
  id: number
  filename: string
  path: string
  mimetype: string
  size: number
  uploadedAt: string
}

export interface SiteSettingsData {
  artistName: string
  tagline: string
  backgroundPath?: string | null
  updatedAt: string
}

export interface UploadResponse {
  path: string
  id: number
}

export interface SessionData {
  isAdmin?: boolean
}
