import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { projectApi } from "../../services/projectService.js";
import ProjectForm from "../../components/admin/ProjectForm.jsx";

const NewProject = () => {
  const navigate = useNavigate();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const initialValues = {
    title: "",
    slug: "",
    description: "",
    technologies: [],
    repositoryUrl: "",
    liveUrl: "",
    featured: false,
  };

  const handleSubmit = async (formData) => {
    setError("");
    setIsSubmitting(true);

    try {
      await projectApi.create({
        ...formData,
        status: "DRAFT",
      });

      navigate("/admin/projects");
    } catch (error) {
      setError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="admin-new-project">
      <section className="admin-new-project__heading">
        <button type="button" onClick={() => navigate("/admin/projects")}>
          ← Back to projects
        </button>

        <span>CONTENT MANAGEMENT</span>

        <h2>Create a new project</h2>

        <p>Add a project to your portfolio and document the work behind it.</p>
      </section>

      <ProjectForm
        initialValues={initialValues}
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting}
        error={error}
        submitLabel="Create project"
      />
    </div>
  );
};

export default NewProject;
