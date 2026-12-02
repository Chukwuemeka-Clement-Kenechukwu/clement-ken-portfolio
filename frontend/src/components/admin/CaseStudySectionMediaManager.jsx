import { useCallback, useEffect, useState } from "react";
import { caseStudyApi } from "../../services/caseStudyService.js";
import { mediaApi } from "../../services/mediaService.js";
import { ArrowLeft, ArrowRight, X } from "lucide-react";

const CaseStudySectionMediaManager = ({ sectionId }) => {
  const [sectionMedia, setSectionMedia] = useState([]);
  const [libraryMedia, setLibraryMedia] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAttaching, setIsAttaching] = useState(false);
  const [error, setError] = useState("");
  const [reorderingMediaId, setReorderingMediaId] = useState(null);

  const fetchMedia = useCallback(async () => {
    try {
      setError("");

      const [sectionResponse, libraryResponse] = await Promise.all([
        caseStudyApi.getSectionMedia(sectionId),
        mediaApi.getAll(),
      ]);

      setSectionMedia(sectionResponse.media);

      // Only images can be attached to case study sections for now.
      setLibraryMedia(
        libraryResponse.media.filter((item) => item.type === "IMAGE"),
      );
    } catch (error) {
      setError(error.message || "Failed to load section media.");
    } finally {
      setIsLoading(false);
    }
  }, [sectionId]);

  useEffect(() => {
    const loadMedia = async () => {
      await fetchMedia();
    };

    loadMedia();
  }, [fetchMedia]);

  // Attach an existing image from the Media Library.
  const handleAttachMedia = async (mediaId) => {
    try {
      setIsAttaching(true);
      setError("");

      await caseStudyApi.attachMedia(sectionId, mediaId);

      await fetchMedia();
    } catch (error) {
      setError(error.message || "Failed to attach image.");
    } finally {
      setIsAttaching(false);
    }
  };

  const handleReorderMedia = async (mediaId, direction) => {
    try {
      setReorderingMediaId(mediaId);
      setError("");

      await caseStudyApi.reorderSectionMedia(sectionId, mediaId, direction);

      await fetchMedia();
    } catch (error) {
      setError(error.message || "Failed to reorder image.");
    } finally {
      setReorderingMediaId(null);
    }
  };

  // Remove an image from this section without deleting the original asset.
  const handleRemoveMedia = async (mediaId) => {
    const confirmed = window.confirm(
      "Remove this image from the section? The original will remain in the Media Library.",
    );

    if (!confirmed) return;

    try {
      setError("");

      await caseStudyApi.removeMedia(sectionId, mediaId);

      await fetchMedia();
    } catch (error) {
      setError(error.message || "Failed to remove image.");
    }
  };

  if (isLoading) {
    return <p>Loading section images...</p>;
  }

  return (
    <div className="admin-case-study-section-media">
      {error && <p role="alert">{error}</p>}

      <h6>Section images</h6>

      {sectionMedia.length > 0 ? (
        <div className="admin-case-study-section-media__grid">
          {sectionMedia.map((item, index) => (
            <div key={item.mediaId}>
              <img
                src={item.media.url}
                alt={item.media.altText || item.media.caption || ""}
                width="120"
              />

              <div className="admin-case-study-section-media__actions">
                <button
                  type="button"
                  onClick={() => handleReorderMedia(item.mediaId, "LEFT")}
                  disabled={index === 0 || reorderingMediaId !== null}
                  aria-label="Move image left"
                  title="Move left"
                >
                  <ArrowLeft size={16} />
                </button>

                <button
                  type="button"
                  onClick={() => handleReorderMedia(item.mediaId, "RIGHT")}
                  disabled={
                    index === sectionMedia.length - 1 ||
                    reorderingMediaId !== null
                  }
                  aria-label="Move image right"
                  title="Move right"
                >
                  <ArrowRight size={16} />
                </button>

                <button
                  type="button"
                  onClick={() => handleRemoveMedia(item.mediaId)}
                  disabled={reorderingMediaId !== null}
                  aria-label="Remove image"
                  title="Remove image"
                >
                  <X size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p>No images attached to this section yet.</p>
      )}

      <details className="admin-case-study-section-media__library">
        <summary>+ Choose from Media Library</summary>

        {libraryMedia.length === 0 ? (
          <p>No images available in the Media Library.</p>
        ) : (
          <div className="admin-case-study-section-media__library-grid">
            {libraryMedia.map((item) => {
              const isAttached = sectionMedia.some(
                (attached) => attached.mediaId === item.id,
              );

              return (
                <div key={item.id}>
                  <img
                    src={item.url}
                    alt={item.altText || item.caption || ""}
                    width="100"
                  />

                  <button
                    type="button"
                    onClick={() => handleAttachMedia(item.id)}
                    disabled={isAttached || isAttaching}
                  >
                    {isAttached
                      ? "Already attached"
                      : isAttaching
                        ? "Attaching..."
                        : "Attach image"}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </details>
    </div>
  );
};

export default CaseStudySectionMediaManager;
