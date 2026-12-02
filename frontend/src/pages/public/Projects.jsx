import { useEffect, useState } from "react";
import { ArrowUpRight, Code2, ExternalLink, LoaderCircle } from "lucide-react";

import { publicProjectApi } from "../../services/publicProjectService.js";
import "./Projects.css";

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const response = await publicProjectApi.getAll();
        setProjects(response.projects || []);
      } catch (error) {
        setError(error.message || "Unable to load projects.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchProjects();
  }, []);

  if (isLoading) {
    return (
      <div className="public-projects__state">
        <LoaderCircle size={26} className="public-projects__spinner" />
        <p>Loading projects...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="public-projects__state">
        <h2>Something went wrong.</h2>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <main className="public-projects">
      {/* INTRODUCTION */}
      <section className="public-projects__intro">
        <span className="public-projects__eyebrow">SELECTED WORK</span>

        <h1>
          Building things
          <br />
          <em>that matter.</em>
        </h1>

        <p>
          A collection of digital products, experiments and solutions developed
          through curiosity, problem-solving and a commitment to building useful
          things.
        </p>

        <div className="public-projects__count">
          <span>{String(projects.length).padStart(2, "0")}</span>
          <span>PROJECTS</span>
        </div>
      </section>

      {/* ALL PROJECTS */}
      <section className="public-projects__section">
        <div className="public-projects__section-heading">
          <div>
            <span className="public-projects__eyebrow">ALL PROJECTS</span>
            <h2>Selected projects.</h2>
          </div>

          <span className="public-projects__section-count">
            {String(projects.length).padStart(2, "0")} PROJECTS
          </span>
        </div>

        {projects.length === 0 ? (
          <div className="public-projects__empty">
            <h3>Something is taking shape.</h3>
            <p>
              Projects will appear here as they are completed and published.
            </p>
          </div>
        ) : (
          <div className="public-projects__grid">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
};

// PROJECT CARD
const ProjectCard = ({ project }) => {
  const coverMedia =
    project.media?.find((item) => item.role === "COVER")?.media ||
    project.media?.find((item) => item.role === "HERO")?.media ||
    project.media?.find((item) => item.media?.type === "IMAGE")?.media;

  return (
    <article className="project-card">
      <a
        href={`/projects/${project.slug}`}
        className="project-card__image"
        aria-label={`View ${project.title} project`}
      >
        {coverMedia?.url ? (
          <img
            src={coverMedia.url}
            alt={coverMedia.altText || `${project.title} preview`}
            loading="lazy"
          />
        ) : (
          <div className="project-card__image-placeholder">
            <span>{project.title}</span>
          </div>
        )}
      </a>

      <div className="project-card__content">
        {project.categories?.length > 0 && (
          <div className="project-card__categories">
            {project.categories.map(({ category }) => (
              <span key={category.slug}>{category.name}</span>
            ))}
          </div>
        )}

        <h3>{project.title}</h3>

        <p className="project-card__description">{project.description}</p>

        {project.technologies?.length > 0 && (
          <div className="project-card__technologies">
            {project.technologies.map((technology) => (
              <span key={technology}>{technology}</span>
            ))}
          </div>
        )}

        <div className="project-card__footer">
          <a
            href={`/projects/${project.slug}`}
            className="project-card__details"
          >
            Explore project
            <ArrowUpRight size={17} />
          </a>

          <div className="project-card__external-links">
            {project.repositoryUrl && (
              <a
                href={project.repositoryUrl}
                target="_blank"
                rel="noreferrer"
                aria-label={`${project.title} repository`}
              >
                <Code2 size={18} />
              </a>
            )}

            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                aria-label={`${project.title} live website`}
              >
                <ExternalLink size={18} />
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};

export default Projects;
