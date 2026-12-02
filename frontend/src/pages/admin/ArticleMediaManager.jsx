import { useCallback, useEffect, useState } from "react";
import {
  ImagePlus,
  ArrowUp,
  ArrowDown,
  X,
  Image as ImageIcon,
} from "lucide-react";

import { mediaApi } from "../../services/mediaService.js";
import { articleMediaApi } from "../../services/articleMediaService.js";

import "./ArticleMediaManager.css";

const mediaRoles = [
  { value: "COVER", label: "Cover" },
  { value: "HERO", label: "Hero" },
  { value: "GALLERY", label: "Gallery" },
  { value: "INLINE", label: "Inline" },
];

const ArticleMediaManager = ({ articleId }) => {
  const [attachedMedia, setAttachedMedia] = useState([]);
  const [availableMedia, setAvailableMedia] = useState([]);

  const [selectedMediaId, setSelectedMediaId] = useState("");
  const [selectedRole, setSelectedRole] = useState("INLINE");

  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingLibrary, setIsLoadingLibrary] = useState(false);
  const [isAttaching, setIsAttaching] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchAttachedMedia = useCallback(async () => {
    try {
      const data = await articleMediaApi.getAll(articleId);
      setAttachedMedia(data.media || []);
    } catch (error) {
      setError(error.message || "Failed to load article media.");
    } finally {
      setIsLoading(false);
    }
  }, [articleId]);

  useEffect(() => {
    let isActive = true;

    const loadAttachedMedia = async () => {
      try {
        const data = await articleMediaApi.getAll(articleId);

        if (isActive) {
          setAttachedMedia(data.media || []);
        }
      } catch (error) {
        if (isActive) {
          setError(error.message || "Failed to load article media.");
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    const loadAvailableMedia = async () => {
      if (isActive) {
        setIsLoadingLibrary(true);
        setError("");
      }

      try {
        const data = await mediaApi.getAll();
        const libraryMedia = data.media || [];

        if (isActive) {
          setAvailableMedia(
            libraryMedia.filter((item) =>
              ["IMAGE", "VIDEO", "AUDIO"].includes(item.type),
            ),
          );
        }
      } catch (error) {
        if (isActive) {
          setError(error.message || "Failed to load Media Library.");
        }
      } finally {
        if (isActive) {
          setIsLoadingLibrary(false);
        }
      }
    };

    loadAttachedMedia();
    loadAvailableMedia();

    return () => {
      isActive = false;
    };
  }, [articleId]);

  const handleAttach = async () => {
    if (!selectedMediaId) {
      setError("Please select media from the library.");
      return;
    }

    setIsAttaching(true);
    setError("");
    setSuccess("");

    try {
      await articleMediaApi.attach(articleId, {
        mediaId: selectedMediaId,
        role: selectedRole,
      });

      setSelectedMediaId("");
      setSelectedRole("INLINE");

      await fetchAttachedMedia();

      setSuccess("Media attached successfully.");
    } catch (error) {
      setError(error.message || "Failed to attach media.");
    } finally {
      setIsAttaching(false);
    }
  };

  const handleRoleChange = async (mediaId, role) => {
    setError("");
    setSuccess("");

    try {
      await articleMediaApi.update(articleId, mediaId, {
        role,
      });

      await fetchAttachedMedia();

      setSuccess("Media role updated.");
    } catch (error) {
      setError(error.message || "Failed to update media role.");
    }
  };

  const handleRemove = async (mediaId) => {
    const confirmed = window.confirm(
      "Remove this media from the article? The original file will remain in your Media Library.",
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await articleMediaApi.remove(articleId, mediaId);

      setAttachedMedia((current) =>
        current.filter((item) => item.mediaId !== mediaId),
      );

      setSuccess("Media removed from article.");
    } catch (error) {
      setError(error.message || "Failed to remove media.");
    }
  };

  const handleMove = async (index, direction) => {
    const targetIndex = index + direction;

    if (targetIndex < 0 || targetIndex >= attachedMedia.length) {
      return;
    }

    const currentItem = attachedMedia[index];
    const targetItem = attachedMedia[targetIndex];

    const updatedMedia = [...attachedMedia];

    updatedMedia[index] = targetItem;
    updatedMedia[targetIndex] = currentItem;

    setAttachedMedia(updatedMedia);
    setError("");
    setSuccess("");

    try {
      await Promise.all([
        articleMediaApi.update(articleId, currentItem.mediaId, {
          position: targetIndex,
        }),
        articleMediaApi.update(articleId, targetItem.mediaId, {
          position: index,
        }),
      ]);

      await fetchAttachedMedia();
    } catch (error) {
      setError(error.message || "Failed to reorder media.");
      await fetchAttachedMedia();
    }
  };

  const attachedMediaIds = attachedMedia.map((item) => item.mediaId);

  const unattachedMedia = availableMedia.filter(
    (item) => !attachedMediaIds.includes(item.id),
  );

  if (isLoading) {
    return (
      <section className="admin-article-media">
        <p className="admin-article-media__loading">Loading article media...</p>
      </section>
    );
  }

  return (
    <section className="admin-article-media">
      <div className="admin-article-media__heading">
        <div>
          <h3>Article media</h3>
          <p>Attach images and other files from your Media Library.</p>
        </div>

        <span className="admin-article-media__count">
          {attachedMedia.length} attached
        </span>
      </div>

      {error && (
        <div className="admin-article-media__message admin-article-media__message--error">
          {error}
        </div>
      )}

      {success && (
        <div className="admin-article-media__message admin-article-media__message--success">
          {success}
        </div>
      )}

      <div className="admin-article-media__attach">
        <div className="admin-article-media__attach-heading">
          <ImagePlus size={18} />
          <span>Attach from Media Library</span>
        </div>

        {isLoadingLibrary ? (
          <p>Loading Media Library...</p>
        ) : (
          <>
            <label>
              Select media
              <select
                value={selectedMediaId}
                onChange={(event) => setSelectedMediaId(event.target.value)}
              >
                <option value="">Choose a file</option>

                {unattachedMedia.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.originalName || item.url}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Display role
              <select
                value={selectedRole}
                onChange={(event) => setSelectedRole(event.target.value)}
              >
                {mediaRoles.map((role) => (
                  <option key={role.value} value={role.value}>
                    {role.label}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              className="admin-article-media__attach-button"
              onClick={handleAttach}
              disabled={!selectedMediaId || isAttaching}
            >
              {isAttaching ? "Attaching..." : "Attach media"}
            </button>
          </>
        )}
      </div>

      <div className="admin-article-media__list">
        {attachedMedia.length === 0 ? (
          <div className="admin-article-media__empty">
            <ImageIcon size={24} />
            <p>No media attached to this article yet.</p>
          </div>
        ) : (
          attachedMedia.map((item, index) => (
            <div className="admin-article-media__item" key={item.mediaId}>
              <div className="admin-article-media__preview">
                {item.media.type === "IMAGE" ? (
                  <img src={item.media.url} alt={item.media.altText || ""} />
                ) : item.media.type === "VIDEO" ? (
                  <video src={item.media.url} controls />
                ) : (
                  <div className="admin-article-media__file">
                    <ImageIcon size={24} />
                    <span>{item.media.type}</span>
                  </div>
                )}
              </div>

              <div className="admin-article-media__details">
                <p className="admin-article-media__name">
                  {item.media.originalName || "Media file"}
                </p>

                <label>
                  Role
                  <select
                    value={item.role}
                    onChange={(event) =>
                      handleRoleChange(item.mediaId, event.target.value)
                    }
                  >
                    {mediaRoles.map((role) => (
                      <option key={role.value} value={role.value}>
                        {role.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="admin-article-media__actions">
                <button
                  type="button"
                  aria-label="Move media up"
                  title="Move up"
                  disabled={index === 0}
                  onClick={() => handleMove(index, -1)}
                >
                  <ArrowUp size={17} />
                </button>

                <button
                  type="button"
                  aria-label="Move media down"
                  title="Move down"
                  disabled={index === attachedMedia.length - 1}
                  onClick={() => handleMove(index, 1)}
                >
                  <ArrowDown size={17} />
                </button>

                <button
                  type="button"
                  aria-label="Remove media"
                  title="Remove from article"
                  onClick={() => handleRemove(item.mediaId)}
                >
                  <X size={17} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
};

export default ArticleMediaManager;
