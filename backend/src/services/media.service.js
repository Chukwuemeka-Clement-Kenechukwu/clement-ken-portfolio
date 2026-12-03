import cloudinary from "../config/cloudinary.js";
import prisma from "../config/database.js";

// Determine Cloudinary resource type

const getResourceType = (fileType) => {
  if (fileType === "IMAGE") return "image";

  if (fileType === "VIDEO" || fileType === "AUDIO") {
    return "video";
  }

  return "raw";
};

// Upload file buffer to cloudinary
const uploadToCloudinary = (file, fileType) => {
  return new Promise((resolve, reject) => {
    const resourceType = getResourceType(fileType);

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: `portfolio-studio/${fileType.toLowerCase()}s`,
        resource_type: resourceType,
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }

        resolve(result);
      },
    );

    uploadStream.end(file.buffer);
  });
};

// Delete uploaded Cloudinary asset
const deleteFromCloudinary = (publicId, fileType) => {
  return cloudinary.uploader.destroy(publicId, {
    resource_type: getResourceType(fileType),
  });
};

// Upload media and save its database record
export const uploadMedia = async (file, fileType) => {
  let cloudinaryResult;

  try {
    // 1. Upload file to Cloudinary
    cloudinaryResult = await uploadToCloudinary(file, fileType);

    // 2. Save media information in PostgreSQL
    const media = await prisma.media.create({
      data: {
        publicId: cloudinaryResult.public_id,
        url: cloudinaryResult.secure_url,
        type: fileType,
        mimeType: file.mimetype,
        format: cloudinaryResult.format || null,
        width: cloudinaryResult.width || null,
        height: cloudinaryResult.height || null,
        sizeBytes: cloudinaryResult.bytes,
      },
    });

    return media;
  } catch (error) {
    // Clean up Cloudinary if database creation fails
    if (cloudinaryResult?.public_id) {
      try {
        await deleteFromCloudinary(cloudinaryResult.public_id, fileType);
      } catch (cleanupError) {
        console.error("Cloudinary cleanup failed:", cleanupError.message);
      }
    }

    throw error;
  }
};

// Retrieve all uploaded media from the database.
export const getAllMedia = async () => {
  return await prisma.media.findMany({
    orderBy: {
      createdAt: "desc",
    },
  });
};

// Update media metadata.
export const updateMediaMetadata = async (mediaId, metadata) => {
  return await prisma.media.update({
    where: {
      id: mediaId,
    },
    data: {
      altText: metadata.altText,
      caption: metadata.caption,
    },
  });
};

// Safely delete an unused media asset.
export const deleteMedia = async (mediaId) => {
  // 1. Find the media and check its relationships.
  const media = await prisma.media.findUnique({
    where: {
      id: mediaId,
    },
    include: {
      projects: {
        select: {
          projectId: true,
        },
      },
      articles: {
        select: {
          articleId: true,
        },
      },
      journals: {
        select: {
          journalId: true,
        },
      },
      caseStudySections: {
        select: {
          sectionId: true,
        },
      },
    },
  });

  // 2. Check whether the media exists.
  if (!media) {
    const error = new Error("Media not found.");
    error.code = "MEDIA_NOT_FOUND";
    throw error;
  }

  // 3. Check whether another content item uses this media.
  const isInUse =
    media.projects.length > 0 ||
    media.articles.length > 0 ||
    media.journals.length > 0 ||
    media.caseStudySections.length > 0;

  if (isInUse) {
    const error = new Error(
      "This media is currently being used and cannot be deleted.",
    );

    error.code = "MEDIA_IN_USE";
    throw error;
  }

  // 4. Check whether this media is the selected profile picture.
  const profileSetting = await prisma.siteSetting.findUnique({
    where: {
      key: "profile",
    },
  });

  const profile = profileSetting?.value || {};

  const isProfileImage =
    profile.profileImageMediaId === mediaId ||
    profile.profileImageUrl === media.url;

  if (isProfileImage) {
    const error = new Error(
      "This image is currently being used as your profile picture. Select another image or remove it from your profile settings before deleting it.",
    );

    error.code = "MEDIA_IN_USE";
    throw error;
  }

  // 5. Delete the asset from Cloudinary.
  const cloudinaryResult = await deleteFromCloudinary(
    media.publicId,
    media.type,
  );

  // 6. Remove the database record.
  await prisma.media.delete({
    where: {
      id: mediaId,
    },
  });

  return {
    message: "Media deleted successfully.",
    cloudinaryResult,
  };
};
