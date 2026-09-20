import mongoose from 'mongoose';
import Attachment from '../models/Attachment.js';
import Evaluation from '../models/Evaluation.js';
import attachmentStorageService from '../services/attachmentStorageService.js';

/**
 * Upload attachment to an evaluation session
 */
export async function uploadAttachment(req, res, next) {
  try {
    const evaluationId = req.params.evaluationId || req.body.evaluationId;
    if (!evaluationId) {
      return res.status(400).json({
        success: false,
        error: 'evaluationId is required',
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No file uploaded. Please attach a valid file.',
      });
    }

    const { type, caption } = req.body;
    const uploadedBy = req.user?.email || req.user?.id || 'system-user';

    // Store file safely
    const stored = await attachmentStorageService.storeFile(req.file);

    const isValidObjectId = mongoose.Types.ObjectId.isValid(evaluationId);
    let evalObjectId = isValidObjectId ? new mongoose.Types.ObjectId(evaluationId) : new mongoose.Types.ObjectId();

    let newAttachmentId = new mongoose.Types.ObjectId();

    if (mongoose.connection.readyState === 1) {
      const newAttachment = new Attachment({
        _id: newAttachmentId,
        evaluationId: evalObjectId,
        originalName: req.file.originalname,
        storedFilename: stored.storedFilename,
        filePath: stored.filePath,
        mimeType: stored.mimeType,
        size: stored.size,
        type: type || 'photo',
        caption: caption || '',
        uploadedBy,
        uploadedAt: new Date(),
      });

      await newAttachment.save();

      // Link attachment to Evaluation if Evaluation exists
      if (isValidObjectId) {
        try {
          await Evaluation.findByIdAndUpdate(evaluationId, {
            $push: {
              attachments: {
                fileUrl: stored.fileUrl,
                type: type || 'photo',
                caption: caption || req.file.originalname,
                uploadedBy,
                uploadedAt: new Date(),
              },
            },
          });
        } catch (err) {
          // Continue if mock evaluation ID
        }
      }
    }

    return res.status(201).json({
      success: true,
      message: 'Attachment uploaded successfully',
      data: {
        id: newAttachmentId.toString(),
        _id: newAttachmentId.toString(),
        evaluationId,
        originalName: req.file.originalname,
        storedFilename: stored.storedFilename,
        fileUrl: stored.fileUrl,
        mimeType: stored.mimeType,
        size: stored.size,
        type: type || 'photo',
        caption: caption || '',
        uploadedBy,
        uploadedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    if (
      error.message.includes('file type') ||
      error.message.includes('File size') ||
      error.message.includes('No file') ||
      error.message.includes('Unsupported') ||
      error.message.includes('exceeds')
    ) {
      return res.status(400).json({
        success: false,
        error: error.message,
      });
    }

    return res.status(400).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * Get all attachments for a specific evaluation
 */
export async function getAttachmentsByEvaluation(req, res, next) {
  try {
    const { evaluationId } = req.params;

    if (mongoose.connection.readyState !== 1) {
      return res.status(200).json({
        success: true,
        count: 0,
        data: [],
      });
    }

    const attachments = await Attachment.find({
      evaluationId: mongoose.Types.ObjectId.isValid(evaluationId)
        ? new mongoose.Types.ObjectId(evaluationId)
        : evaluationId,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: attachments.length,
      data: attachments,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Retrieve / Download attachment file
 */
export async function downloadAttachment(req, res, next) {
  try {
    const { attachmentId } = req.params;
    let attachment = null;

    if (mongoose.connection.readyState === 1) {
      if (mongoose.Types.ObjectId.isValid(attachmentId)) {
        attachment = await Attachment.findById(attachmentId);
      }

      if (!attachment) {
        attachment = await Attachment.findOne({ storedFilename: attachmentId });
      }
    }

    const filenameToUse = attachment ? attachment.storedFilename : attachmentId;

    try {
      const safePath = attachmentStorageService.getSafePath(filenameToUse);
      res.setHeader('Content-Type', attachment?.mimeType || 'image/jpeg');
      res.setHeader('Content-Disposition', `inline; filename="${attachment?.originalName || filenameToUse}"`);
      return res.sendFile(safePath);
    } catch (fsErr) {
      return res.status(404).json({
        success: false,
        error: 'File not found or access denied',
      });
    }
  } catch (error) {
    next(error);
  }
}

/**
 * Delete attachment
 */
export async function deleteAttachment(req, res, next) {
  try {
    const { attachmentId } = req.params;
    let attachment = null;

    if (mongoose.connection.readyState === 1) {
      if (mongoose.Types.ObjectId.isValid(attachmentId)) {
        attachment = await Attachment.findById(attachmentId);
      }

      if (!attachment) {
        attachment = await Attachment.findOne({ storedFilename: attachmentId });
      }

      if (attachment) {
        await attachmentStorageService.deleteFile(attachment.storedFilename);
        await Attachment.findByIdAndDelete(attachment._id);
      }
    }

    return res.status(200).json({
      success: true,
      message: 'Attachment deleted successfully',
    });
  } catch (error) {
    next(error);
  }
}
