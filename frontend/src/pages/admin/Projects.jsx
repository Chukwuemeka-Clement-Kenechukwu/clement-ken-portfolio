import { useEffect, useState } from "react";
import { projectApi } from "../../services/projectService.js";
import { useNavigate } from "react-router-dom";
import "./Projects.css";

const Projects = () => {
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingProjectId, setDeletingProjectId] = useState(null);
  const [actionError, setActionError] = useState("");
  const [projectToDelete, setProjectToDelete] = useState(null);
  const [expandedDescriptions, setExpandedDescriptions] = useState([]);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const data = await projectApi.getAll();

        setProjects(data.projects);
      } catch (error) {
        setError(error.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProjects();
  }, []);

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const handleDelete = async () => {
    if (!projectToDelete) return;

    const projectId = projectToDelete.id;

    setActionError("");
    setDeletingProjectId(projectId);

    try {
      await projectApi.remove(projectId);

      setProjects((previousProjects) =>
        previousProjects.filter((item) => item.id !== projectId),
      );

      setProjectToDelete(null);
    } catch (error) {
      setActionError(error.message);
    } finally {
      setDeletingProjectId(null);
    }
  };

  const toggleDescription = (projectId) => {
    setExpandedDescriptions((previous) =>
      previous.includes(projectId)
        ? previous.filter((id) => id !== projectId)
        : [...previous, projectId],
    );
  };

  return (
    <div className="admin-projects">
      <section className="admin-projects__heading">
        <div>
          <span>CONTENT MANAGEMENT</span>
          <h2>Projects</h2>
          <p>
            Manage your projects, document your work and share your development
            journey.
          </p>
        </div>

        <button type="button" onClick={() => navigate("/admin/projects/new")}>
          + New Project
        </button>
      </section>

      <section className="admin-projects__content">
        <div className="admin-projects__content-heading">
          <div>
            <h3>Your projects</h3>
            <p>
              {projects.length} {projects.length === 1 ? "project" : "projects"}{" "}
              in your workspace
            </p>
          </div>
        </div>

        {isLoading && <p>Loading projects...</p>}

        {error && <p role="alert">{error}</p>}
        {actionError && <p role="alert">{actionError}</p>}

        {!isLoading && !error && projects.length === 0 && (
          <div className="admin-projects__empty">
            <h3>No projects yet</h3>
            <p>
              Your projects will appear here once you add them to your
              workspace.
            </p>

            <button
              type="button"
              onClick={() => navigate("/admin/projects/new")}
            >
              Create your first project
            </button>
          </div>
        )}

        {!isLoading && !error && projects.length > 0 && (
          <div className="admin-projects__list">
            {projects.map((project) => (
              <article className="admin-projects__card" key={project.id}>
                <div className="admin-projects__card-top">
                  <div>
                    <h3>{project.title}</h3>

                    <span className="admin-projects__slug">
                      /{project.slug}
                    </span>
                  </div>

                  <div className="admin-projects__badges">
                    <span
                      className={`admin-projects__status admin-projects__status--${project.status.toLowerCase()}`}
                    >
                      {project.status}
                    </span>

                    {project.featured && (
                      <span className="admin-projects__featured">Featured</span>
                    )}
                  </div>
                </div>

                <div className="admin-projects__description-wrapper">
                  <p
                    className={`admin-projects__description ${
                      expandedDescriptions.includes(project.id)
                        ? "admin-projects__description--expanded"
                        : ""
                    }`}
                  >
                    {project.description}
                  </p>

                  {project.description.length > 120 && (
                    <button
                      type="button"
                      className="admin-projects__description-toggle"
                      onClick={() => toggleDescription(project.id)}
                    >
                      {expandedDescriptions.includes(project.id)
                        ? "Show less"
                        : "Read more"}
                    </button>
                  )}
                </div>

                <div className="admin-projects__technologies">
                  {project.technologies.map((technology) => (
                    <span key={technology}>{technology}</span>
                  ))}
                </div>

                <div className="admin-projects__card-footer">
                  <span>Last updated: {formatDate(project.updatedAt)}</span>

                  <div>
                    <button
                      type="button"
                      onClick={() =>
                        navigate(`/admin/projects/${project.id}/edit`)
                      }
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => setProjectToDelete(project)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {projectToDelete && (
        <div
          className="admin-projects__modal-overlay"
          onClick={() => {
            if (!deletingProjectId) {
              setProjectToDelete(null);
              setActionError("");
            }
          }}
        >
          <div
            className="admin-projects__modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-projects__modal-icon">!</div>

            <h3 id="delete-modal-title">Delete project?</h3>

            <p>
              Are you sure you want to delete{" "}
              <strong>{projectToDelete.title}</strong>? This action cannot be
              undone.
            </p>

            {actionError && (
              <p className="admin-projects__modal-error" role="alert">
                {actionError}
              </p>
            )}

            <div className="admin-projects__modal-actions">
              <button
                type="button"
                onClick={() => {
                  setProjectToDelete(null);
                  setActionError("");
                }}
                disabled={Boolean(deletingProjectId)}
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDelete}
                disabled={Boolean(deletingProjectId)}
              >
                {deletingProjectId ? "Deleting..." : "Delete project"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Projects;
