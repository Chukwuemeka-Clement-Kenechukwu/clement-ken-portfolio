import { useState } from "react";
import { articleApi } from "../../services/articleService.js";
import "./JournalPublishing.css";

const ArticlePublishing = ({ article, onUpdated }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const updateStatus = async (status) => {
    try {
      setError("");
      setSuccess("");
      setIsSubmitting(true);

      const data = await articleApi.update(article.id, { status });

      onUpdated(data.article);

      const messages = {
        PUBLISHED: "Article published successfully.",
        DRAFT: "Article returned to draft.",
        ARCHIVED: "Article archived successfully.",
      };

      setSuccess(messages[status]);
    } catch (err) {
      setError(err.message || "Unable to update publishing status.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleDateString("en", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  return (
    <section className="journal-publishing">
      <div className="journal-publishing__heading">
        <div>
          <span>PUBLICATION</span>
          <h3>Publishing controls</h3>
          <p>Manage the visibility of this article.</p>
        </div>

        <span
          className={`journal-publishing__status journal-publishing__status--${article.status?.toLowerCase()}`}
        >
          {article.status}
        </span>
      </div>

      {article.status === "PUBLISHED" && article.publishedAt && (
        <p className="journal-publishing__date">
          Published on {formatDate(article.publishedAt)}
        </p>
      )}

      {article.status === "DRAFT" && (
        <p className="journal-publishing__description">
          This article is saved privately. Visitors cannot see it until you
          publish it.
        </p>
      )}

      {article.status === "ARCHIVED" && (
        <p className="journal-publishing__description">
          This article is archived and is not visible to the public.
        </p>
      )}

      {article.status === "SCHEDULED" && (
        <p className="journal-publishing__description">
          This article is marked as scheduled. Automatic scheduled publishing
          has not been configured yet.
        </p>
      )}

      {error && (
        <p className="journal-publishing__message journal-publishing__error">
          {error}
        </p>
      )}

      {success && (
        <p className="journal-publishing__message journal-publishing__success">
          {success}
        </p>
      )}

      <div className="journal-publishing__actions">
        {article.status !== "PUBLISHED" && (
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => updateStatus("PUBLISHED")}
          >
            {isSubmitting ? "Updating..." : "Publish now"}
          </button>
        )}

        {article.status !== "DRAFT" && (
          <button
            type="button"
            className="journal-publishing__secondary"
            disabled={isSubmitting}
            onClick={() => updateStatus("DRAFT")}
          >
            Return to draft
          </button>
        )}

        {article.status !== "ARCHIVED" && (
          <button
            type="button"
            className="journal-publishing__archive"
            disabled={isSubmitting}
            onClick={() => updateStatus("ARCHIVED")}
          >
            Archive
          </button>
        )}
      </div>
    </section>
  );
};

export default ArticlePublishing;
