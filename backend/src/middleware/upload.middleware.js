import multer from "multer";
import { fileTypeFromBuffer } from "file-type";

// Supported file types and their verified MIME types.
const allowedMimeTypes = {
  IMAGE: ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"],
  VIDEO: ["video/mp4", "video/webm", "video/quicktime"],
  AUDIO: ["audio/mpeg", "audio/wav", "audio/ogg", "audio/mp4"],
  DOCUMENT: [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ],
};

// Maximum file sizes.
const maxFileSizes = {
  IMAGE: 10 * 1024 * 1024,
  VIDEO: 50 * 1024 * 1024,
  AUDIO: 20 * 1024 * 1024,
  DOCUMENT: 20 * 1024 * 1024,
};

const storage = multer.memoryStorage();

const multerUpload = multer({
  storage,
  limits: {
    fileSize: 50 * 1024 * 1024,
    files: 1,
  },
  fileFilter: (req, file, callback) => {
    const isAllowed = Object.values(allowedMimeTypes)
      .flat()
      .includes(file.mimetype);

    if (!isAllowed) {
      return callback(new Error("This file type is not supported."));
    }

    callback(null, true);
  },
});

export const uploadMedia = (req, res, next) => {
  multerUpload.single("file")(req, res, async (error) => {
    if (error instanceof multer.MulterError) {
      return res.status(400).json({
        success: false,
        message:
          error.code === "LIMIT_FILE_SIZE"
            ? "File size exceeds the maximum allowed size of 50 MB."
            : error.message,
      });
    }

    if (error) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a file to upload.",
      });
    }

    try {
      // Verify the actual file signature.
      const detectedType = await fileTypeFromBuffer(req.file.buffer);

      if (!detectedType) {
        return res.status(400).json({
          success: false,
          message: "Unable to verify this file type.",
        });
      }

      // Match the detected signature against supported MIME types.
      const fileType = Object.entries(allowedMimeTypes).find(
        ([type, mimeTypes]) =>
          mimeTypes.includes(detectedType.mime) &&
          mimeTypes.includes(req.file.mimetype),
      )?.[0];

      if (!fileType) {
        return res.status(400).json({
          success: false,
          message: "The file content does not match a supported file type.",
        });
      }

      // Enforce category-specific size limits.
      const maxSize = maxFileSizes[fileType];

      if (req.file.size > maxSize) {
        return res.status(400).json({
          success: false,
          message: `${fileType} files cannot exceed ${
            maxSize / (1024 * 1024)
          } MB.`,
        });
      }

      req.fileType = fileType;
      req.file.detectedMimeType = detectedType.mime;

      next();
    } catch (verificationError) {
      console.error("File verification failed:", verificationError);

      return res.status(400).json({
        success: false,
        message: "Unable to verify the uploaded file.",
      });
    }
  });
};
