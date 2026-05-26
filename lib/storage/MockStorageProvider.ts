import { StorageProvider } from './StorageProvider'
import { supabaseAdmin } from '../db/supabase'

const BUCKET = 'datasets'

export class MockStorageProvider implements StorageProvider {
  async uploadFile(file: Buffer, filename: string, mimeType: string): Promise<{ reference: string }> {
    const reference = `${Date.now()}-${filename}`
    const { error } = await supabaseAdmin.storage
      .from(BUCKET)
      .upload(reference, file, { contentType: mimeType, upsert: false })

    if (error) throw new Error(`Storage upload failed: ${error.message}`)
    return { reference }
  }

  async getFile(reference: string): Promise<Buffer> {
    const { data, error } = await supabaseAdmin.storage
      .from(BUCKET)
      .download(reference)

    if (error) throw new Error(`Storage download failed: ${error.message}`)
    const arrayBuffer = await data.arrayBuffer()
    return Buffer.from(arrayBuffer)
  }

  async deleteFile(reference: string): Promise<void> {
    const { error } = await supabaseAdmin.storage
      .from(BUCKET)
      .remove([reference])

    if (error) throw new Error(`Storage delete failed: ${error.message}`)
  }
}

export const storage: StorageProvider = new MockStorageProvider()
