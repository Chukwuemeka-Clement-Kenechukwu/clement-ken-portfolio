import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { projectApi } from "../../services/projectService.js";
import ProjectForm from "../../components/admin/ProjectForm.jsx";
import ProjectMediaManager from "../../components/admin/ProjectMediaManager.jsx";
import CaseStudyManager from "../../components/admin/CaseStudyManager.jsx";
import ProjectPublishing from "../../components/admin/ProjectPublishing.jsx";
import "./EditProject.css";

const EditProject = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const [project, setProject] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProject = async () => {
      try {
        const data = await projectApi.getById(id);
        setProject(data.project);
      } catch (error) {
        setError(error.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProject();
  }, [id]);

  const handleSubmit = async (formData) => {
    setError("");
    setIsSubmitting(true);

    try {
      await projectApi.update(id, formData);
      navigate("/admin/projects");
    } catch (error) {
      setError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <p>Loading project...</p>;
  }

  if (!project) {
    return (
      <div className="admin-edit-project">
        <p role="alert">{error || "Project not found."}</p>

        <button type="button" onClick={() => navigate("/admin/projects")}>
          Back to projects
        </button>
      </div>
    );
  }

  const initialValues = {
    title: project.title || "",
    slug: project.slug || "",
    description: project.description || "",
    technologies: project.technologies || [],
    repositoryUrl: project.repositoryUrl || "",
    liveUrl: project.liveUrl || "",
    featured: project.featured || false,
  };

  const handleProjectUpdated = (updatedProject) => {
    setProject(updatedProject);
  };

  return (
    <div className="admin-new-project">
      <section className="admin-new-project__heading">
        <button type="button" onClick={() => navigate("/admin/projects")}>
          ← Back to projects
        </button>

        <span>CONTENT MANAGEMENT</span>

        <h2>Edit project</h2>

        <p>Update your project information and portfolio details.</p>
      </section>

      <div className="admin-project-editor__content">
        <section className="admin-project-editor__information">
          <div className="admin-project-editor__section-heading">
            <span>01 — PROJECT INFORMATION</span>
            <h3>Project details</h3>
            <p>
              Manage the title, description, technologies and links displayed on
              your portfolio.
            </p>
          </div>

          <ProjectForm
            initialValues={initialValues}
            onSubmit={handleSubmit}
            isSubmitting={isSubmitting}
            error={error}
            submitLabel="Save changes"
          />
        </section>

        <section className="admin-project-editor__media">
          <div className="admin-project-editor__section-heading">
            <span>02 — PROJECT ASSETS</span>
            <h3>Visual materials</h3>
            <p>
              Select and organize the images, videos and other media associated
              with this project.
            </p>
          </div>

          <ProjectMediaManager projectId={id} />
        </section>

        <section className="admin-project-editor__case-study">
          <div className="admin-project-editor__section-heading">
            <span>03 — CASE STUDY</span>
            <h3>Project story</h3>
            <p>
              Document the problem, research, decisions, implementation, and
              outcomes behind this project.
            </p>
          </div>

          <CaseStudyManager projectId={id} />
        </section>

        <section className="admin-project-editor__publishing">
          <div className="admin-project-editor__section-heading">
            <span>04 — PUBLISHING</span>

            <h3>Publishing controls</h3>

            <p>
              Control the visibility and publication status of this project.
            </p>
          </div>

          <ProjectPublishing
            project={project}
            onUpdated={handleProjectUpdated}
          />
        </section>
      </div>
    </div>
  );
};

export default EditProject;
