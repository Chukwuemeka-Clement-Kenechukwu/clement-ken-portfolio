import { useCallback, useEffect, useState } from "react";
import { ChevronUp, ChevronDown } from "lucide-react";

import { mediaApi } from "../../services/mediaService.js";
import { projectMediaApi } from "../../services/projectMediaService.js";

import "./ProjectMediaManager.css";

const ProjectMediaManager = ({ projectId }) => {
  const [projectMedia, setProjectMedia] = useState([]);
  const [libraryMedia, setLibraryMedia] = useState([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isLibraryLoading, setIsLibraryLoading] = useState(false);

  const [showLibrary, setShowLibrary] = useState(false);

  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");

  const [attachingMediaId, setAttachingMediaId] = useState(null);
  const [detachingMediaId, setDetachingMediaId] = useState(null);

  const [updatingMediaId, setUpdatingMediaId] = useState(null);
  const [reorderingMediaId, setReorderingMediaId] = useState(null);

  // Retrieve media already attached to the project.
  const fetchProjectMedia = useCallback(async () => {
    try {
      const response = await projectMediaApi.getAll(projectId);

      setProjectMedia(response.media);
    } catch (error) {
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    const loadProjectMedia = async () => {
      await fetchProjectMedia();
    };

    loadProjectMedia();
  }, [fetchProjectMedia]);

  // Retrieve available media from the Media Library.
  const fetchLibraryMedia = async () => {
    try {
      setIsLibraryLoading(true);
      setActionError("");

      const response = await mediaApi.getAll();

      setLibraryMedia(response.media);
      setShowLibrary(true);
    } catch (error) {
      setActionError(error.message);
    } finally {
      setIsLibraryLoading(false);
    }
  };

  // Attach an existing media asset to the project.
  const handleAttachMedia = async (mediaId) => {
    try {
      setAttachingMediaId(mediaId);
      setActionError("");

      const response = await projectMediaApi.attach(projectId, {
        mediaId,
        role: "GALLERY",
      });

      setProjectMedia((previousMedia) => [
        ...previousMedia,
        response.projectMedia,
      ]);
    } catch (error) {
      setActionError(error.message);
    } finally {
      setAttachingMediaId(null);
    }
  };

  // Detach media from the project without deleting it from the library.
  const handleDetachMedia = async (mediaId) => {
    const confirmed = window.confirm(
      "Remove this media from the project? It will remain in your Media Library.",
    );

    if (!confirmed) return;

    try {
      setDetachingMediaId(mediaId);
      setActionError("");

      await projectMediaApi.remove(projectId, mediaId);

      setProjectMedia((previousMedia) =>
        previousMedia.filter((item) => item.mediaId !== mediaId),
      );
    } catch (error) {
      setActionError(error.message);
    } finally {
      setDetachingMediaId(null);
    }
  };

  // Update the role assigned to an attached media asset.
  const handleRoleChange = async (mediaId, role) => {
    try {
      setUpdatingMediaId(mediaId);
      setActionError("");

      await projectMediaApi.update(projectId, mediaId, { role });

      setProjectMedia((previousMedia) =>
        previousMedia.map((item) =>
          item.mediaId === mediaId ? { ...item, role } : item,
        ),
      );
    } catch (error) {
      setActionError(error.message);
    } finally {
      setUpdatingMediaId(null);
    }
  };

  // Change the display order of attached media.
  const handleMoveMedia = async (mediaId, direction) => {
    const currentIndex = projectMedia.findIndex(
      (item) => item.mediaId === mediaId,
    );

    if (currentIndex === -1) return;

    const targetIndex =
      direction === "up" ? currentIndex - 1 : currentIndex + 1;

    // Prevent moving beyond the first or last position.
    if (targetIndex < 0 || targetIndex >= projectMedia.length) return;

    const currentMedia = projectMedia[currentIndex];
    const targetMedia = projectMedia[targetIndex];

    try {
      setReorderingMediaId(mediaId);
      setActionError("");

      // Swap their positions in the database.
      await projectMediaApi.update(projectId, currentMedia.mediaId, {
        position: targetMedia.position,
      });

      await projectMediaApi.update(projectId, targetMedia.mediaId, {
        position: currentMedia.position,
      });

      // Update the displayed order.
      setProjectMedia((previousMedia) => {
        const updatedMedia = [...previousMedia];

        [updatedMedia[currentIndex], updatedMedia[targetIndex]] = [
          updatedMedia[targetIndex],
          updatedMedia[currentIndex],
        ];

        return updatedMedia;
      });
    } catch (error) {
      setActionError(error.message);

      // Reload from the database in case only one update succeeded.
      await fetchProjectMedia();
    } finally {
      setReorderingMediaId(null);
    }
  };

  // Check whether an asset is already attached.
  const isMediaAttached = (mediaId) => {
    return projectMedia.some((item) => item.mediaId === mediaId);
  };

  return (
    <section className="admin-project-media">
      <div className="admin-project-media__heading">
        <div>
          <h3>Project media</h3>
          <p>
            Manage the images, videos and other media associated with this
            project.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchLibraryMedia}
          disabled={isLibraryLoading}
        >
          {isLibraryLoading ? "Loading library..." : "Add media"}
        </button>
      </div>

      {error && <p role="alert">{error}</p>}
      {actionError && <p role="alert">{actionError}</p>}

      {/* Attached project media */}
      <div className="admin-project-media__attached">
        <h4>Attached media ({projectMedia.length})</h4>

        {isLoading && <p>Loading project media...</p>}

        {!isLoading && projectMedia.length === 0 && (
          <p>No media has been attached to this project yet.</p>
        )}

        {!isLoading && projectMedia.length > 0 && (
          <div className="admin-project-media__grid">
            {projectMedia.map((item) => (
              <article className="admin-project-media__card" key={item.mediaId}>
                {item.media.type === "IMAGE" && (
                  <img
                    src={item.media.url}
                    alt={item.media.altText || "Project media"}
                  />
                )}

                {item.media.type === "VIDEO" && (
                  <video src={item.media.url} controls preload="metadata" />
                )}

                {item.media.type === "AUDIO" && (
                  <audio src={item.media.url} controls preload="metadata" />
                )}

                {item.media.type === "DOCUMENT" && (
                  <a href={item.media.url} target="_blank" rel="noreferrer">
                    Open document
                  </a>
                )}

                <div>
                  <label
                    className="admin-project-media__role-label"
                    htmlFor={`media-role-${item.mediaId}`}
                  >
                    Media role
                  </label>

                  <select
                    id={`media-role-${item.mediaId}`}
                    value={item.role}
                    disabled={updatingMediaId === item.mediaId}
                    onChange={(event) =>
                      handleRoleChange(item.mediaId, event.target.value)
                    }
                  >
                    <option value="COVER">Cover</option>
                    <option value="HERO">Hero</option>
                    <option value="GALLERY">Gallery</option>
                    <option value="INLINE">Inline</option>
                  </select>

                  <p>{item.media.caption || "No caption"}</p>

                  <div className="admin-project-media__ordering">
                    <button
                      type="button"
                      aria-label="Move media up"
                      title="Move up"
                      disabled={
                        reorderingMediaId !== null ||
                        projectMedia.findIndex(
                          (media) => media.mediaId === item.mediaId,
                        ) === 0
                      }
                      onClick={() => handleMoveMedia(item.mediaId, "up")}
                    >
                      <ChevronUp size={18} />
                    </button>

                    <button
                      type="button"
                      aria-label="Move media down"
                      title="Move down"
                      disabled={
                        reorderingMediaId !== null ||
                        projectMedia.findIndex(
                          (media) => media.mediaId === item.mediaId,
                        ) ===
                          projectMedia.length - 1
                      }
                      onClick={() => handleMoveMedia(item.mediaId, "down")}
                    >
                      <ChevronDown size={18} />
                    </button>
                  </div>

                  <button
                    type="button"
                    className="admin-project-media__detach"
                    disabled={detachingMediaId === item.mediaId}
                    onClick={() => handleDetachMedia(item.mediaId)}
                  >
                    {detachingMediaId === item.mediaId
                      ? "Removing..."
                      : "Remove from project"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Media Library selection */}
      {showLibrary && (
        <div className="admin-project-media__library">
          <div className="admin-project-media__library-heading">
            <h4>Select from Media Library</h4>

            <button type="button" onClick={() => setShowLibrary(false)}>
              Close
            </button>
          </div>

          {libraryMedia.length === 0 && <p>Your Media Library is empty.</p>}

          <div className="admin-project-media__grid">
            {libraryMedia.map((media) => {
              const alreadyAttached = isMediaAttached(media.id);

              return (
                <article className="admin-project-media__card" key={media.id}>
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

                  {media.type === "DOCUMENT" && (
                    <a href={media.url} target="_blank" rel="noreferrer">
                      Open document
                    </a>
                  )}

                  <div>
                    <span>{media.type}</span>

                    <p>{media.caption || "No caption"}</p>

                    <button
                      type="button"
                      disabled={
                        alreadyAttached || attachingMediaId === media.id
                      }
                      onClick={() => handleAttachMedia(media.id)}
                    >
                      {alreadyAttached
                        ? "Already attached"
                        : attachingMediaId === media.id
                          ? "Attaching..."
                          : "Attach to project"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};

export default ProjectMediaManager;
