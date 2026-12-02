import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ExternalLink, Code2 } from "lucide-react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";

import { publicProjectApi } from "../../services/publicProjectService.js";
import "./ProjectDetails.css";

const SectionContent = ({ content }) => {
  const editor = useEditor({
    extensions: [StarterKit],
    content: content || {
      type: "doc",
      content: [{ type: "paragraph" }],
    },
    editable: false,
  });

  useEffect(() => {
    if (!editor) return;

    editor.commands.setContent(
      content || {
        type: "doc",
        content: [{ type: "paragraph" }],
      },
    );
  }, [editor, content]);

  if (!editor) return null;

  return (
    <EditorContent
      editor={editor}
      className="project-details__section-content"
    />
  );
};

const ProjectDetails = () => {
  const { slug } = useParams();

  const [project, setProject] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProject = async () => {
      try {
        setIsLoading(true);
        setError("");

        const response = await publicProjectApi.getBySlug(slug);

        setProject(response.project);
      } catch (error) {
        setError(
          error.status === 404
            ? "This project could not be found."
            : "Unable to load this project.",
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchProject();
  }, [slug]);

  if (isLoading) {
    return (
      <main className="project-details">
        <p className="project-details__status">Loading project...</p>
      </main>
    );
  }

  if (error || !project) {
    return (
      <main className="project-details">
        <p className="project-details__status">
          {error || "This project could not be found."}
        </p>

        <Link to="/projects" className="project-details__back">
          <ArrowLeft size={16} />
          Back to projects
        </Link>
      </main>
    );
  }

  const coverMedia =
    project.media?.find((item) => item.role === "COVER") ||
    project.media?.find((item) => item.role === "HERO") ||
    project.media?.find((item) => item.media.type === "IMAGE");

  const cover = coverMedia?.media;

  const sections = project.caseStudy?.sections || [];

  return (
    <main className="project-details">
      <Link to="/projects" className="project-details__back">
        <ArrowLeft size={16} />
        Back to projects
      </Link>

      <header className="project-details__header">
        <p className="project-details__eyebrow">PROJECT CASE STUDY</p>

        <h1>{project.title}</h1>

        <p className="project-details__description">{project.description}</p>

        {project.categories?.length > 0 && (
          <div className="project-details__categories">
            {project.categories.map(({ category }) => (
              <span key={category.slug}>{category.name}</span>
            ))}
          </div>
        )}
      </header>

      {cover && (
        <figure className="project-details__cover">
          <img src={cover.url} alt={cover.altText || project.title} />

          {cover.caption && <figcaption>{cover.caption}</figcaption>}
        </figure>
      )}

      <div className="project-details__layout">
        <aside className="project-details__sidebar">
          <div className="project-details__meta">
            <h2>Technologies</h2>

            <div className="project-details__technologies">
              {project.technologies?.map((technology) => (
                <span key={technology}>{technology}</span>
              ))}
            </div>
          </div>

          {(project.repositoryUrl || project.liveUrl) && (
            <div className="project-details__meta">
              <h2>Project links</h2>

              {project.liveUrl && (
                <a href={project.liveUrl} target="_blank" rel="noreferrer">
                  <ExternalLink size={16} />
                  Live project
                </a>
              )}

              {project.repositoryUrl && (
                <a
                  href={project.repositoryUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  <Code2 size={16} />
                  Source code
                </a>
              )}
            </div>
          )}
        </aside>

        <article className="project-details__case-study">
          {sections.length > 0 ? (
            sections.map((section) => (
              <section className="project-details__section" key={section.id}>
                <h2>{section.title}</h2>

                <SectionContent content={section.content} />

                {section.media?.length > 0 && (
                  <div className="project-details__section-media">
                    {section.media.map((item) => {
                      const media = item.media;

                      return (
                        <figure key={media.id}>
                          {media.type === "IMAGE" && (
                            <img src={media.url} alt={media.altText || ""} />
                          )}

                          {media.caption && (
                            <figcaption>{media.caption}</figcaption>
                          )}
                        </figure>
                      );
                    })}
                  </div>
                )}
              </section>
            ))
          ) : (
            <p className="project-details__status">
              The case study for this project is coming soon.
            </p>
          )}
        </article>
      </div>
    </main>
  );
};

export default ProjectDetails;
