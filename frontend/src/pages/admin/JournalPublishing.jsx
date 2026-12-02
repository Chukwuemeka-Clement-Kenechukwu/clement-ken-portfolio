import { useState } from "react";
import { journalApi } from "../../services/journalService.js";
import "./JournalPublishing.css";

const JournalPublishing = ({ journal, onUpdated }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const updateStatus = async (status) => {
    try {
      setError("");
      setSuccess("");
      setIsSubmitting(true);

      const data = await journalApi.update(journal.id, { status });

      onUpdated(data.journal);

      const messages = {
        PUBLISHED: "Journal entry published successfully.",
        DRAFT: "Journal entry returned to draft.",
        ARCHIVED: "Journal entry archived successfully.",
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
          <p>Manage the visibility of this journal entry.</p>
        </div>

        <span
          className={`journal-publishing__status journal-publishing__status--${journal.status?.toLowerCase()}`}
        >
          {journal.status}
        </span>
      </div>

      {journal.status === "PUBLISHED" && journal.publishedAt && (
        <p className="journal-publishing__date">
          Published on {formatDate(journal.publishedAt)}
        </p>
      )}

      {journal.status === "DRAFT" && (
        <p className="journal-publishing__description">
          This entry is saved privately. Visitors cannot see it until you
          publish it.
        </p>
      )}

      {journal.status === "ARCHIVED" && (
        <p className="journal-publishing__description">
          This entry is archived and is not visible on the public Journal.
        </p>
      )}

      {journal.status === "SCHEDULED" && (
        <p className="journal-publishing__description">
          This entry is marked as scheduled. Automatic scheduled publishing has
          not been configured yet.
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
        {journal.status !== "PUBLISHED" && (
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => updateStatus("PUBLISHED")}
          >
            {isSubmitting ? "Updating..." : "Publish now"}
          </button>
        )}

        {journal.status !== "DRAFT" && (
          <button
            type="button"
            className="journal-publishing__secondary"
            disabled={isSubmitting}
            onClick={() => updateStatus("DRAFT")}
          >
            Return to draft
          </button>
        )}

        {journal.status !== "ARCHIVED" && (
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

export default JournalPublishing;
