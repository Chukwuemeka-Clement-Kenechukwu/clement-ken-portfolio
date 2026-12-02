import { useEffect, useRef, useState } from "react";
import {
  Upload,
  ImagePlus,
  X,
  FileText,
  Video,
  Music,
  Image,
} from "lucide-react";

import { mediaApi } from "../../services/mediaService.js";
import "./MediaLibrary.css";

const MediaLibrary = () => {
  const fileInputRef = useRef(null);
  const previewUrlsRef = useRef(new Set());

  const [selectedFiles, setSelectedFiles] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadResults, setUploadResults] = useState([]);

  const [mediaItems, setMediaItems] = useState([]);
  const [isLoadingMedia, setIsLoadingMedia] = useState(true);
  const [mediaError, setMediaError] = useState("");

  const [editingMedia, setEditingMedia] = useState(null);
  const [metadataForm, setMetadataForm] = useState({
    altText: "",
    caption: "",
  });
  const [isSavingMetadata, setIsSavingMetadata] = useState(false);
  const [metadataError, setMetadataError] = useState("");

  // Add selected files to the queue.
  const addFiles = (files) => {
    const newFiles = Array.from(files);

    setSelectedFiles((previousFiles) => {
      const uniqueFiles = newFiles
        .filter(
          (newFile) =>
            !previousFiles.some(
              (existingFile) =>
                existingFile.name === newFile.name &&
                existingFile.size === newFile.size &&
                existingFile.lastModified === newFile.lastModified,
            ),
        )
        .map((file) => {
          const canPreview =
            file.type.startsWith("image/") || file.type.startsWith("video/");

          const previewUrl = canPreview ? URL.createObjectURL(file) : null;

          if (previewUrl) {
            previewUrlsRef.current.add(previewUrl);
          }

          return {
            file,
            previewUrl,
          };
        });

      return [...previousFiles, ...uniqueFiles];
    });
  };

  useEffect(() => {
    const previewUrls = previewUrlsRef.current;

    return () => {
      previewUrls.forEach((url) => URL.revokeObjectURL(url));
      previewUrls.clear();
    };
  }, []);

  useEffect(() => {
    const fetchMedia = async () => {
      try {
        setIsLoadingMedia(true);
        setMediaError("");

        const response = await mediaApi.getAll();

        setMediaItems(response.media);
      } catch (error) {
        setMediaError(error.message);
      } finally {
        setIsLoadingMedia(false);
      }
    };

    fetchMedia();
  }, []);

  // Handle file picker selection.
  const handleFileSelection = (event) => {
    addFiles(event.target.files);

    // Allows selecting the same file again after removing it.
    event.target.value = "";
  };

  // Handle drag and drop
  const handleDragOver = (event) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);

    addFiles(event.dataTransfer.files);
  };

  // Remove a selected file.
  const removeFile = (index) => {
    const itemToRemove = selectedFiles[index];

    if (itemToRemove?.previewUrl) {
      URL.revokeObjectURL(itemToRemove.previewUrl);
      previewUrlsRef.current.delete(itemToRemove.previewUrl);
    }

    setSelectedFiles((previousFiles) =>
      previousFiles.filter((_, fileIndex) => fileIndex !== index),
    );
  };

  // Determine file icon.
  const getFileIcon = (file) => {
    if (file.type.startsWith("image/")) return Image;
    if (file.type.startsWith("video/")) return Video;
    if (file.type.startsWith("audio/")) return Music;

    return FileText;
  };

  // Format file size.
  const formatFileSize = (size) => {
    if (size < 1024 * 1024) {
      return `${(size / 1024).toFixed(1)} KB`;
    }

    return `${(size / (1024 * 1024)).toFixed(2)} MB`;
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0 || isUploading) return;

    setIsUploading(true);

    try {
      for (const item of selectedFiles) {
        // Don't upload a file that has already succeeded.
        const previousResult = uploadResults.find(
          (result) => result.file === item.file,
        );

        if (previousResult?.status === "success") continue;

        // Show that this file is currently uploading.
        setUploadResults((previousResults) => [
          ...previousResults.filter((result) => result.file !== item.file),
          {
            file: item.file,
            status: "uploading",
          },
        ]);

        try {
          const response = await mediaApi.upload(item.file);

          setUploadResults((previousResults) => [
            ...previousResults.filter((result) => result.file !== item.file),
            {
              file: item.file,
              status: "success",
              media: response.media,
            },
          ]);
        } catch (error) {
          setUploadResults((previousResults) => [
            ...previousResults.filter((result) => result.file !== item.file),
            {
              file: item.file,
              status: "failed",
              message: error.message,
            },
          ]);
        }
      }
    } finally {
      setIsUploading(false);
    }
  };

  // Open the metadata editor.
  const handleEditMetadata = (media) => {
    setEditingMedia(media);

    setMetadataForm({
      altText: media.altText || "",
      caption: media.caption || "",
    });

    setMetadataError("");
  };

  // Save updated metadata.
  const handleSaveMetadata = async (event) => {
    event.preventDefault();

    if (!editingMedia || isSavingMetadata) return;

    try {
      setIsSavingMetadata(true);
      setMetadataError("");

      const response = await mediaApi.updateMetadata(
        editingMedia.id,
        metadataForm,
      );

      // Update the asset in the existing media list.
      setMediaItems((previousItems) =>
        previousItems.map((item) =>
          item.id === editingMedia.id ? response.media : item,
        ),
      );

      setEditingMedia(null);
    } catch (error) {
      setMetadataError(error.message);
    } finally {
      setIsSavingMetadata(false);
    }
  };

  const handleDeleteMedia = async (media) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this media? This action cannot be undone.",
    );

    if (!confirmed) return;

    try {
      await mediaApi.remove(media.id);

      setMediaItems((previousItems) =>
        previousItems.filter((item) => item.id !== media.id),
      );
    } catch (error) {
      window.alert(error.message);
    }
  };

  return (
    <div className="admin-media">
      <div className="admin-media__heading">
        <div>
          <span>ASSET MANAGEMENT</span>
          <h2>Media Library</h2>

          <p>
            Manage images, videos, audio and documents used across your
            portfolio
          </p>
        </div>

        <button
          type="button"
          className="admin-media__upload-button"
          onClick={() => fileInputRef.current?.click()}
        >
          <Upload size={17} />
          Upload media
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,image/avif,video/mp4,video/webm,video/quicktime,audio/mpeg,audio/wav,audio/ogg,audio/mp4,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          multiple
          hidden
          onChange={handleFileSelection}
        />
      </div>

      <div
        className={`admin-media__upload-area ${isDragging ? "admin-media__upload-area--dragging" : ""}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <div className="admin-media__upload-icon">
          <ImagePlus size={26} />
        </div>

        <h3>Upload your media</h3>

        <p>
          Drag and drop files fere, or{" "}
          <button type="button" onClick={() => fileInputRef.current?.click()}>
            browse files
          </button>
        </p>
        <small>
          Images, videos, audio and documents · Maximum file size depends on
          media type.
        </small>
      </div>

      {selectedFiles.length > 0 && (
        <div className="admin-media__queue">
          <div className="admin-media__queue-heading">
            <div>
              <h3>Selected files</h3>
              <span>{selectedFiles.length} files selected</span>
            </div>

            <div className="admin-media__queue-actions">
              <button
                type="button"
                className="admin-media__clear-button"
                disabled={isUploading}
                onClick={() => {
                  previewUrlsRef.current.forEach((url) =>
                    URL.revokeObjectURL(url),
                  );

                  previewUrlsRef.current.clear();
                  setSelectedFiles([]);
                  setUploadResults([]);
                }}
              >
                Clear all
              </button>

              <button
                type="button"
                className="admin-media__upload-selected"
                disabled={isUploading || selectedFiles.length === 0}
                onClick={handleUpload}
              >
                <Upload size={16} />
                {isUploading ? "Uploading..." : "Upload selected"}
              </button>
            </div>
          </div>

          <div className="admin-media__file-list">
            {selectedFiles.map((item, index) => {
              const { file, previewUrl } = item;
              const FileIcon = getFileIcon(file);

              const uploadResult = uploadResults.find(
                (result) => result.file === file,
              );

              return (
                <div
                  className="admin-media__file"
                  key={`${file.name}-${file.lastModified}-${index}`}
                >
                  <div className="admin-media__file-preview">
                    {file.type.startsWith("image/") && previewUrl ? (
                      <img src={previewUrl} alt={file.name} />
                    ) : file.type.startsWith("video/") && previewUrl ? (
                      <video src={previewUrl} controls preload="metadata" />
                    ) : (
                      <FileIcon size={24} />
                    )}
                  </div>

                  <div className="admin-media__file-info">
                    <span>{file.name}</span>
                    <small>{formatFileSize(file.size)}</small>

                    {uploadResult && (
                      <div
                        className={`admin-media__file-status admin-media__file-status--${uploadResult.status}`}
                      >
                        {uploadResult.status === "uploading" && "Uploading..."}
                        {uploadResult.status === "success" &&
                          "Uploaded successfully"}
                        {uploadResult.status === "failed" && "Upload failed"}
                      </div>
                    )}

                    {uploadResult?.message && (
                      <small className="admin-media__file-error">
                        {uploadResult.message}
                      </small>
                    )}
                  </div>

                  <button
                    type="button"
                    aria-label={`Remove ${file.name}`}
                    onClick={() => removeFile(index)}
                  >
                    <X size={18} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <section className="admin-media__library">
        <div className="admin-media__library-heading">
          <div>
            <h3>Your media</h3>
            <span>{mediaItems.length} assets</span>
          </div>
        </div>

        {isLoadingMedia ? (
          <p>Loading media...</p>
        ) : mediaError ? (
          <p>{mediaError}</p>
        ) : mediaItems.length === 0 ? (
          <p>Your media library is empty.</p>
        ) : (
          <div className="admin-media__library-grid">
            {mediaItems.map((media) => (
              <div className="admin-media__asset-card" key={media.id}>
                <div className="admin-media__asset-preview">
                  {media.type === "IMAGE" && (
                    <img
                      src={media.url}
                      alt={media.altText || "Uploaded image"}
                    />
                  )}

                  {media.type === "VIDEO" && (
                    <video src={media.url} controls preload="metadata" />
                  )}

                  {media.type === "AUDIO" && (
                    <audio src={media.url} controls preload="metadata" />
                  )}

                  {media.type === "DOCUMENT" && <FileText size={36} />}
                </div>

                <div className="admin-media__asset-info">
                  <span>{media.publicId.split("/").pop()}</span>

                  <small>
                    {media.type} · {media.format || "Unknown format"}
                  </small>

                  {media.type === "DOCUMENT" && (
                    <a href={media.url} target="_blank" rel="noreferrer">
                      Open document
                    </a>
                  )}

                  <button
                    type="button"
                    className="admin-media__edit-button"
                    onClick={() => handleEditMetadata(media)}
                  >
                    Edit metadata
                  </button>

                  <button
                    type="button"
                    className="admin-media__delete-button"
                    onClick={() => handleDeleteMedia(media)}
                  >
                    Delete media
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {editingMedia && (
        <div className="admin-media__modal-overlay">
          <form className="admin-media__modal" onSubmit={handleSaveMetadata}>
            <div className="admin-media__modal-heading">
              <div>
                <span>ASSET DETAILS</span>
                <h3>Edit metadata</h3>
              </div>

              <button
                type="button"
                onClick={() => setEditingMedia(null)}
                aria-label="Close editor"
                disabled={isSavingMetadata}
              >
                <X size={20} />
              </button>
            </div>

            <div className="admin-media__form-group">
              <label htmlFor="media-alt-text">Alt text</label>

              <input
                id="media-alt-text"
                type="text"
                value={metadataForm.altText}
                onChange={(event) =>
                  setMetadataForm((previous) => ({
                    ...previous,
                    altText: event.target.value,
                  }))
                }
                placeholder="Describe this media for accessibility"
              />
            </div>

            <div className="admin-media__form-group">
              <label htmlFor="media-caption">Caption</label>

              <textarea
                id="media-caption"
                rows="4"
                value={metadataForm.caption}
                onChange={(event) =>
                  setMetadataForm((previous) => ({
                    ...previous,
                    caption: event.target.value,
                  }))
                }
                placeholder="Add a caption for this media"
              />
            </div>

            {metadataError && (
              <p className="admin-media__form-error">{metadataError}</p>
            )}

            <div className="admin-media__modal-actions">
              <button
                type="button"
                onClick={() => setEditingMedia(null)}
                disabled={isSavingMetadata}
              >
                Cancel
              </button>

              <button type="submit" disabled={isSavingMetadata}>
                {isSavingMetadata ? "Saving..." : "Save changes"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default MediaLibrary;
