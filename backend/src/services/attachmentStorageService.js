import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const UPLOAD_DIR = process.env.UPLOAD_DIR
  ? path.resolve(process.env.UPLOAD_DIR)
  : path.resolve(process.cwd(), 'uploads', 'attachments');

const MAX_FILE_SIZE_BYTES = (parseInt(process.env.MAX_FILE_SIZE_MB, 10) || 10) * 1024 * 1024; // 10MB

const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

class LocalStorageService {
  constructor() {
    this.uploadDir = UPLOAD_DIR;
    this.ensureDirectoryExists();
  }

  ensureDirectoryExists() {
    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  /**
   * Validate file mime type and size
   */
  validateFile(file) {
    if (!file) {
      throw new Error('No file provided');
    }

    const fileSize = file.size !== undefined ? file.size : (file.buffer ? file.buffer.length : 0);

    if (fileSize > MAX_FILE_SIZE_BYTES) {
      const maxMb = Math.round(MAX_FILE_SIZE_BYTES / (1024 * 1024));
      throw new Error(`File size exceeds maximum limit of ${maxMb}MB`);
    }

    if (!file.mimetype || !ALLOWED_MIME_TYPES.includes(file.mimetype.toLowerCase())) {
      throw new Error(`Unsupported file type '${file.mimetype}'. Allowed types: JPG, PNG, WEBP, PDF, DOCX`);
    }

    return true;
  }

  /**
   * Generate safe unique filename
   */
  generateSafeFilename(originalName) {
    const ext = path.extname(originalName || 'file').toLowerCase() || '.bin';
    const safeExt = ext.replace(/[^a-z0-9.]/g, '');
    const uniqueId = crypto.randomBytes(16).toString('hex');
    const timestamp = Date.now();
    return `att_${timestamp}_${uniqueId}${safeExt}`;
  }

  /**
   * Store file on local disk safely
   */
  async storeFile(file) {
    this.validateFile(file);

    const storedFilename = this.generateSafeFilename(file.originalname);
    const destinationPath = path.join(this.uploadDir, storedFilename);

    // Prevent path traversal
    const normalizedPath = path.normalize(destinationPath);
    if (!normalizedPath.startsWith(path.normalize(this.uploadDir))) {
      throw new Error('Path traversal detected');
    }

    if (file.buffer) {
      await fs.promises.writeFile(normalizedPath, file.buffer);
    } else if (file.path && file.path !== normalizedPath) {
      await fs.promises.copyFile(file.path, normalizedPath);
    } else {
      throw new Error('Invalid file content buffer or path');
    }

    const fileSize = file.size !== undefined ? file.size : (file.buffer ? file.buffer.length : 0);

    return {
      storedFilename,
      filePath: normalizedPath,
      size: fileSize,
      mimeType: file.mimetype,
      fileUrl: `/uploads/attachments/${storedFilename}`,
    };
  }

  /**
   * Get safe absolute file path for retrieval
   */
  getSafePath(storedFilename) {
    const sanitizedFilename = path.basename(storedFilename);
    const fullPath = path.join(this.uploadDir, sanitizedFilename);
    const normalizedPath = path.normalize(fullPath);

    if (!normalizedPath.startsWith(path.normalize(this.uploadDir))) {
      throw new Error('Path traversal forbidden');
    }

    if (!fs.existsSync(normalizedPath)) {
      throw new Error('File not found');
    }

    return normalizedPath;
  }

  /**
   * Delete file from storage
   */
  async deleteFile(storedFilename) {
    try {
      const fullPath = this.getSafePath(storedFilename);
      await fs.promises.unlink(fullPath);
      return true;
    } catch (err) {
      return false;
    }
  }
}

export const attachmentStorageService = new LocalStorageService();
export default attachmentStorageService;
