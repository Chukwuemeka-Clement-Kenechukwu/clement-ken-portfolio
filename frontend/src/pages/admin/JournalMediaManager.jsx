import { useCallback, useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Image, Video, Music, X } from "lucide-react";

import { mediaApi } from "../../services/mediaService.js";
import { journalMediaApi } from "../../services/journalMediaService.js";

import "./JournalMediaManager.css";

const JournalMediaManager = ({ journalId }) => {
  const [mediaItems, setMediaItems] = useState([]);
  const [attachedMedia, setAttachedMedia] = useState([]);

  const [selectedMediaId, setSelectedMediaId] = useState("");
  const [selectedRole, setSelectedRole] = useState("INLINE");

  const [isLoading, setIsLoading] = useState(true);
  const [isAttaching, setIsAttaching] = useState(false);
  const [error, setError] = useState("");

  const fetchData = useCallback(async () => {
    try {
      setError("");

      const [libraryData, journalData] = await Promise.all([
        mediaApi.getAll(),
        journalMediaApi.getAll(journalId),
      ]);

      setMediaItems(
        (libraryData.media || []).filter((item) =>
          ["IMAGE", "VIDEO", "AUDIO"].includes(item.type),
        ),
      );

      setAttachedMedia(journalData.media || []);
    } catch (error) {
      setError(error.message || "Failed to load Journal media.");
    }
  }, [journalId]);

  // Load media when the journal entry changes.
  useEffect(() => {
    let isActive = true;

    const loadData = async () => {
      try {
        const [libraryData, journalData] = await Promise.all([
          mediaApi.getAll(),
          journalMediaApi.getAll(journalId),
        ]);

        if (!isActive) return;

        setMediaItems(
          (libraryData.media || []).filter((item) =>
            ["IMAGE", "VIDEO", "AUDIO"].includes(item.type),
          ),
        );

        setAttachedMedia(journalData.media || []);
      } catch (error) {
        if (isActive) {
          setError(error.message || "Failed to load Journal media.");
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    loadData();

    return () => {
      isActive = false;
    };
  }, [journalId]);

  const handleAttach = async () => {
    if (!selectedMediaId) {
      setError("Select a media item first.");
      return;
    }

    try {
      setError("");
      setIsAttaching(true);

      await journalMediaApi.attach(journalId, {
        mediaId: selectedMediaId,
        role: selectedRole,
      });

      setSelectedMediaId("");
      await fetchData();
    } catch (error) {
      setError(error.message || "Failed to attach media.");
    } finally {
      setIsAttaching(false);
    }
  };

  const handleRemove = async (mediaId) => {
    const confirmed = window.confirm(
      "Remove this media item from the journal entry?",
    );

    if (!confirmed) return;

    try {
      await journalMediaApi.remove(journalId, mediaId);
      await fetchData();
    } catch (error) {
      setError(error.message || "Failed to remove media.");
    }
  };

  const handleMove = async (index, direction) => {
    const nextIndex = index + direction;

    if (nextIndex < 0 || nextIndex >= attachedMedia.length) return;

    const current = attachedMedia[index];
    const next = attachedMedia[nextIndex];

    try {
      await Promise.all([
        journalMediaApi.update(journalId, current.mediaId, {
          position: next.position,
        }),
        journalMediaApi.update(journalId, next.mediaId, {
          position: current.position,
        }),
      ]);

      await fetchData();
    } catch (error) {
      setError(error.message || "Failed to reorder media.");
    }
  };

  const getIcon = (type) => {
    if (type === "VIDEO") return Video;
    if (type === "AUDIO") return Music;
    return Image;
  };

  if (isLoading) {
    return (
      <section className="admin-journal-media">
        <p>Loading media...</p>
      </section>
    );
  }

  return (
    <section className="admin-journal-media">
      <div className="admin-journal-media__heading">
        <div>
          <h3>Journal media</h3>
          <p>Attach images, videos, and audio from your Media Library.</p>
        </div>

        <span>{attachedMedia.length} attached</span>
      </div>

      {error && (
        <p className="admin-journal-media__error" role="alert">
          {error}
        </p>
      )}

      <div className="admin-journal-media__attach">
        <div>
          <label htmlFor="journal-media-select">Choose media</label>

          <select
            id="journal-media-select"
            value={selectedMediaId}
            onChange={(event) => setSelectedMediaId(event.target.value)}
          >
            <option value="">Select from Media Library</option>

            {mediaItems.map((media) => (
              <option key={media.id} value={media.id}>
                {media.type} — {media.altText || media.caption || media.id}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="journal-media-role">Media role</label>

          <select
            id="journal-media-role"
            value={selectedRole}
            onChange={(event) => setSelectedRole(event.target.value)}
          >
            <option value="INLINE">Inline</option>
            <option value="COVER">Cover</option>
            <option value="HERO">Hero</option>
            <option value="GALLERY">Gallery</option>
          </select>
        </div>

        <button
          type="button"
          onClick={handleAttach}
          disabled={isAttaching || !selectedMediaId}
        >
          {isAttaching ? "Attaching..." : "Attach media"}
        </button>
      </div>

      {mediaItems.length === 0 ? (
        <p className="admin-journal-media__empty">
          Your Media Library has no images, videos, or audio files yet.
        </p>
      ) : attachedMedia.length === 0 ? (
        <p className="admin-journal-media__empty">
          No media attached to this entry yet.
        </p>
      ) : (
        <div className="admin-journal-media__list">
          {attachedMedia.map((item, index) => {
            const Icon = getIcon(item.media.type);

            return (
              <div className="admin-journal-media__item" key={item.mediaId}>
                <div className="admin-journal-media__preview">
                  {item.media.type === "IMAGE" ? (
                    <img src={item.media.url} alt={item.media.altText || ""} />
                  ) : item.media.type === "VIDEO" ? (
                    <video src={item.media.url} controls preload="metadata" />
                  ) : (
                    <Icon size={24} />
                  )}
                </div>

                <div className="admin-journal-media__info">
                  <strong>
                    {item.media.altText ||
                      item.media.caption ||
                      item.media.type}
                  </strong>

                  <span>{item.role}</span>
                </div>

                <div className="admin-journal-media__actions">
                  <button
                    type="button"
                    aria-label="Move media up"
                    disabled={index === 0}
                    onClick={() => handleMove(index, -1)}
                  >
                    <ArrowUp size={17} />
                  </button>

                  <button
                    type="button"
                    aria-label="Move media down"
                    disabled={index === attachedMedia.length - 1}
                    onClick={() => handleMove(index, 1)}
                  >
                    <ArrowDown size={17} />
                  </button>

                  <button
                    type="button"
                    aria-label="Detach media"
                    onClick={() => handleRemove(item.mediaId)}
                  >
                    <X size={17} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default JournalMediaManager;
