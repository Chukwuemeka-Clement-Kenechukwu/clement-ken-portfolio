import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowUpRight, Code2, BookOpen } from "lucide-react";

import { publicProjectApi } from "../../services/publicProjectService.js";
import { publicArticleApi } from "../../services/publicArticleService.js";
import { publicJournalApi } from "../../services/publicJournalService.js";
import { publicHomepageApi } from "../../services/publicHomepageService.js";

import "./Home.css";

const defaultHomepage = {
  introHeading: "I build digital experiences with purpose.",
  introText:
    "I'm a full-stack developer interested in building useful products, solving real problems, and exploring the ideas that make technology meaningful.",
  showFeaturedProjects: true,
  showLatestJournal: true,
  showTechnicalArticles: true,
};

const Home = () => {
  const [projects, setProjects] = useState([]);
  const [articles, setArticles] = useState([]);
  const [entries, setEntries] = useState([]);
  const [homepage, setHomepage] = useState(defaultHomepage);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadHomepage = async () => {
      const results = await Promise.allSettled([
        publicProjectApi.getAll(),
        publicArticleApi.getAll(),
        publicJournalApi.getAll(),
        publicHomepageApi.get(),
      ]);

      if (results[0].status === "fulfilled") {
        setProjects(results[0].value.projects || []);
      }

      if (results[1].status === "fulfilled") {
        setArticles(results[1].value.articles || []);
      }

      if (results[2].status === "fulfilled") {
        setEntries(results[2].value.entries || []);
      }

      if (results[3].status === "fulfilled") {
        setHomepage({
          ...defaultHomepage,
          ...results[3].value.homepage,
        });
      }

      setIsLoading(false);
    };

    loadHomepage();
  }, []);

  const featuredProjects = projects
    .filter((project) => project.featured)
    .slice(0, 3);

  const latestArticles = articles.slice(0, 3);
  const latestEntries = entries.slice(0, 2);

  const heading = homepage.introHeading?.trim()
    ? homepage.introHeading
    : defaultHomepage.introHeading;

  const description = homepage.introText?.trim()
    ? homepage.introText
    : defaultHomepage.introText;

  return (
    <main className="home-page">
      {/* HERO */}
      <section className="home-hero">
        <div className="home-hero__inner">
          <span className="home-eyebrow">
            SOFTWARE DEVELOPER · PROBLEM SOLVER · CREATOR
          </span>

          <h1>{heading}</h1>

          <p className="home-hero__description">{description}</p>

          <div className="home-hero__actions">
            <Link to="/projects" className="home-button home-button--primary">
              Explore my work
              <ArrowUpRight size={18} />
            </Link>

            <Link to="/contact" className="home-button home-button--secondary">
              Get in touch
            </Link>
          </div>

          <a href="#home-work" className="home-scroll">
            <span>SCROLL TO EXPLORE</span>
            <ArrowDown size={16} />
          </a>
        </div>

        <div className="home-hero__index">
          <span>01</span>
          <span>PORTFOLIO / 2026</span>
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="home-introduction" id="home-work">
        <div>
          <span className="home-eyebrow">A LITTLE ABOUT MY WORK</span>
          <h2>
            Beyond writing code,
            <br />
            <em>building solutions.</em>
          </h2>
        </div>

        <div className="home-introduction__text">
          <p>
            I approach development as more than a technical exercise. Every
            useful product begins with understanding a problem, thinking through
            a solution, and turning an idea into something people can actually
            use.
          </p>

          <Link to="/about" className="home-text-link">
            More about me <ArrowUpRight size={17} />
          </Link>
        </div>
      </section>

      {/* PROJECTS */}
      {homepage.showFeaturedProjects && (
        <section className="home-section home-projects">
          <div className="home-section__heading">
            <div>
              <span className="home-eyebrow">SELECTED WORK</span>
              <h2>Things I've built.</h2>
            </div>

            <Link to="/projects" className="home-text-link">
              All projects <ArrowUpRight size={17} />
            </Link>
          </div>

          {isLoading ? (
            <p className="home-state">Loading projects...</p>
          ) : featuredProjects.length === 0 ? (
            <div className="home-empty">
              <p>New projects are taking shape. Check back soon.</p>
            </div>
          ) : (
            <div className="home-project-grid">
              {featuredProjects.map((project) => {
                const cover =
                  project.media?.find((item) => item.role === "COVER")?.media ||
                  project.media?.find((item) => item.role === "HERO")?.media ||
                  project.media?.find((item) => item.media?.type === "IMAGE")
                    ?.media;

                return (
                  <article className="home-project-card" key={project.id}>
                    <Link
                      to={`/projects/${project.slug}`}
                      className="home-project-card__image"
                    >
                      {cover?.url ? (
                        <img
                          src={cover.url}
                          alt={cover.altText || project.title}
                        />
                      ) : (
                        <div className="home-image-placeholder">
                          <Code2 size={35} />
                        </div>
                      )}
                    </Link>

                    <div className="home-project-card__body">
                      <span className="home-card-label">FEATURED PROJECT</span>

                      <h3>{project.title}</h3>
                      <p>{project.description}</p>

                      <Link
                        to={`/projects/${project.slug}`}
                        className="home-text-link"
                      >
                        Explore project <ArrowUpRight size={17} />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* ARTICLES */}
      {homepage.showTechnicalArticles && (
        <section className="home-section home-writing">
          <div className="home-section__heading">
            <div>
              <span className="home-eyebrow">THOUGHTS & KNOWLEDGE</span>
              <h2>Notes from the process.</h2>
            </div>

            <Link to="/articles" className="home-text-link">
              All articles <ArrowUpRight size={17} />
            </Link>
          </div>

          {isLoading ? (
            <p className="home-state">Loading articles...</p>
          ) : latestArticles.length === 0 ? (
            <div className="home-empty">
              <p>Technical articles will appear here as they are published.</p>
            </div>
          ) : (
            <div className="home-article-list">
              {latestArticles.map((article, index) => (
                <Link
                  to={`/articles/${article.slug}`}
                  className="home-article-row"
                  key={article.id}
                >
                  <span className="home-article-number">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <div>
                    <span className="home-card-label">
                      {article.readingTimeMinutes
                        ? `${article.readingTimeMinutes} MIN READ`
                        : "TECHNICAL ARTICLE"}
                    </span>

                    <h3>{article.title}</h3>
                    <p>{article.excerpt || article.subtitle}</p>
                  </div>

                  <ArrowUpRight className="home-article-arrow" size={21} />
                </Link>
              ))}
            </div>
          )}
        </section>
      )}

      {/* JOURNAL */}
      {homepage.showLatestJournal && (
        <section className="home-section home-journal">
          <div className="home-section__heading">
            <div>
              <span className="home-eyebrow">BEYOND TECHNOLOGY</span>
              <h2>Words and reflections.</h2>
            </div>

            <Link to="/journal" className="home-text-link">
              Visit the journal <ArrowUpRight size={17} />
            </Link>
          </div>

          {isLoading ? (
            <p className="home-state">Loading journal...</p>
          ) : latestEntries.length === 0 ? (
            <div className="home-empty">
              <p>Personal writing and reflections will appear here.</p>
            </div>
          ) : (
            <div className="home-journal-grid">
              {latestEntries.map((entry) => (
                <article className="home-journal-card" key={entry.id}>
                  <BookOpen size={21} strokeWidth={1.4} />

                  <span className="home-card-label">{entry.writingType}</span>

                  <h3>{entry.title || "Untitled"}</h3>

                  <p>
                    {entry.excerpt || "A personal reflection from the journal."}
                  </p>

                  <Link
                    to={`/journal/${entry.slug}`}
                    className="home-text-link"
                  >
                    Read entry <ArrowUpRight size={17} />
                  </Link>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* CONTACT */}
      <section className="home-contact">
        <span className="home-eyebrow">HAVE SOMETHING IN MIND?</span>

        <h2>
          Let's build something
          <br />
          <em>meaningful.</em>
        </h2>

        <p>
          Have a project, an opportunity, or an idea worth exploring? I'd be
          glad to hear from you.
        </p>

        <Link to="/contact" className="home-button home-button--light">
          Start a conversation <ArrowUpRight size={18} />
        </Link>
      </section>
    </main>
  );
};

export default Home;
