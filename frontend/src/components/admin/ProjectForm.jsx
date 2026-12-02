import { useState } from "react";
import "./ProjectForm.css";

const ProjectForm = ({
  initialValues,
  onSubmit,
  isSubmitting,
  error,
  submitLabel,
}) => {
  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    description: "",
    technologies: [],
    repositoryUrl: "",
    liveUrl: "",
    featured: false,
    ...initialValues,
  });

  const [technologyInput, setTechnologyInput] = useState("");

  // Handle regular input changes
  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Generate a slug from the project title
  const generateSlug = (title) => {
    return title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  };

  // Handle project title changes
  const handleTitleChange = (event) => {
    const title = event.target.value;

    setFormData((previousData) => ({
      ...previousData,
      title,
      slug: generateSlug(title),
    }));
  };

  // Add a technology
  const addTechnology = () => {
    const technology = technologyInput.trim();

    if (!technology) return;

    const alreadyExists = formData.technologies.some(
      (item) => item.toLowerCase() === technology.toLowerCase(),
    );

    if (alreadyExists) return;

    setFormData((previousData) => ({
      ...previousData,
      technologies: [...previousData.technologies, technology],
    }));

    setTechnologyInput("");
  };

  // Remove a technology
  const removeTechnology = (technologyToRemove) => {
    setFormData((previousData) => ({
      ...previousData,
      technologies: previousData.technologies.filter(
        (technology) => technology !== technologyToRemove,
      ),
    }));
  };

  // Submit form data to the parent component
  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit(formData);
  };

  return (
    <form className="admin-new-project__form" onSubmit={handleSubmit}>
      {error && <p role="alert">{error}</p>}

      {/* Basic project information */}
      <section>
        <h3>Project information</h3>

        <div>
          <label htmlFor="title">Project title</label>
          <input
            id="title"
            name="title"
            type="text"
            value={formData.title}
            onChange={handleTitleChange}
            placeholder="e.g Weather Dashboard"
            required
          />
        </div>

        <div>
          <label htmlFor="slug">Project slug</label>
          <input
            id="slug"
            name="slug"
            type="text"
            value={formData.slug}
            onChange={handleChange}
            placeholder="e.g weather-dashboard"
            required
          />
        </div>

        <div>
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Describe what this project does..."
            rows="5"
            required
          />
        </div>
      </section>

      {/* Technologies */}
      <section>
        <h3>Technologies</h3>

        <div>
          <input
            type="text"
            value={technologyInput}
            onChange={(event) => setTechnologyInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                addTechnology();
              }
            }}
            placeholder="Enter a technology"
          />

          <button type="button" onClick={addTechnology}>
            Add
          </button>
        </div>

        <div>
          {formData.technologies.map((technology) => (
            <span key={technology}>
              {technology}

              <button
                type="button"
                onClick={() => removeTechnology(technology)}
                aria-label={`Remove ${technology}`}
              >
                x
              </button>
            </span>
          ))}
        </div>
      </section>

      {/* Project links */}
      <section>
        <h3>Project links</h3>

        <div>
          <label htmlFor="repositoryUrl">Repository URL</label>
          <input
            id="repositoryUrl"
            name="repositoryUrl"
            type="url"
            value={formData.repositoryUrl}
            onChange={handleChange}
            placeholder="https://github.com/username/project"
          />
        </div>

        <div>
          <label htmlFor="liveUrl">Live project URL</label>
          <input
            id="liveUrl"
            name="liveUrl"
            type="url"
            value={formData.liveUrl}
            onChange={handleChange}
            placeholder="https://example.com"
          />
        </div>
      </section>

      {/* Featured project */}
      <section>
        <label>
          <input
            name="featured"
            type="checkbox"
            checked={formData.featured}
            onChange={handleChange}
          />
          Feature this project on my portfolio
        </label>
      </section>

      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Saving project..." : submitLabel}
      </button>
    </form>
  );
};

export default ProjectForm;
