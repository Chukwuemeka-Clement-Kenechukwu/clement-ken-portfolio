import { useState } from "react";
import { projectApi } from "../../services/projectService.js";
import "./ProjectPublishing.css";

const ProjectPublishing = ({ project, onUpdated }) => {
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleStatusChange = async (status) => {
    setError("");
    setSuccess("");
    setIsUpdating(true);

    const updateData = {
      status,
      ...(status === "PUBLISHED"
        ? {
            publishedAt: new Date().toISOString(),
            scheduledAt: null,
          }
        : {
            publishedAt: null,
            scheduledAt: null,
          }),
    };

    try {
      const data = await projectApi.update(project.id, updateData);

      onUpdated(data.project);

      const messages = {
        PUBLISHED: "Project published successfully.",
        DRAFT: "Project saved as draft.",
        ARCHIVED: "Project archived successfully.",
      };

      setSuccess(messages[status]);
    } catch (error) {
      setError(error.message);
    } finally {
      setIsUpdating(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleString("en-US", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  return (
    <section className="project-publishing">
      <div className="project-publishing__status">
        <div>
          <span>CURRENT STATUS</span>

          <h3>{project.status}</h3>
        </div>

        <span
          className={`project-publishing__badge project-publishing__badge--${project.status.toLowerCase()}`}
        >
          {project.status}
        </span>
      </div>

      {project.status === "PUBLISHED" && project.publishedAt && (
        <p className="project-publishing__date">
          Published on {formatDate(project.publishedAt)}
        </p>
      )}

      <p className="project-publishing__description">
        {project.status === "DRAFT" &&
          "This project is saved privately. Visitors cannot see it on your portfolio."}

        {project.status === "PUBLISHED" &&
          "This project is live on your public portfolio."}

        {project.status === "ARCHIVED" &&
          "This project is archived and hidden from your public portfolio."}

        {project.status === "SCHEDULED" &&
          "This project has a scheduled publication status. Automatic publishing is not configured yet."}
      </p>

      {error && (
        <p className="project-publishing__message project-publishing__message--error">
          {error}
        </p>
      )}

      {success && (
        <p className="project-publishing__message project-publishing__message--success">
          {success}
        </p>
      )}

      <div className="project-publishing__actions">
        {project.status !== "PUBLISHED" && (
          <button
            type="button"
            onClick={() => handleStatusChange("PUBLISHED")}
            disabled={isUpdating}
          >
            {isUpdating ? "Updating..." : "Publish project"}
          </button>
        )}

        {project.status !== "DRAFT" && (
          <button
            type="button"
            onClick={() => handleStatusChange("DRAFT")}
            disabled={isUpdating}
          >
            {isUpdating ? "Updating..." : "Return to draft"}
          </button>
        )}

        {project.status !== "ARCHIVED" && (
          <button
            type="button"
            onClick={() => handleStatusChange("ARCHIVED")}
            disabled={isUpdating}
          >
            {isUpdating ? "Updating..." : "Archive project"}
          </button>
        )}
      </div>
    </section>
  );
};

export default ProjectPublishing;
