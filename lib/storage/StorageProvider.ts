export interface StorageProvider {
  uploadFile(file: Buffer, filename: string, mimeType: string): Promise<{ reference: string }>
  getFile(reference: string): Promise<Buffer>
  deleteFile(reference: string): Promise<void>
}
