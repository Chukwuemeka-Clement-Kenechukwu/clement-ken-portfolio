import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Clock3 } from "lucide-react";

import { publicArticleApi } from "../../services/publicArticleService.js";
import "./Articles.css";

const getCover = (article) => {
  const media = article.media || [];

  const cover = media.find(
    (item) => item.role === "COVER" || item.role === "HERO",
  );

  return cover?.media?.url || media[0]?.media?.url || null;
};

const getCategories = (article) =>
  article.categories?.map((item) => item.category?.name).filter(Boolean) || [];

const Articles = () => {
  const [articles, setArticles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadArticles = async () => {
      try {
        const response = await publicArticleApi.getAll();
        setArticles(response.articles || []);
      } catch (err) {
        setError(err.message || "Unable to load articles.");
      } finally {
        setIsLoading(false);
      }
    };

    loadArticles();
  }, []);

  return (
    <main className="articles-page">
      <section className="articles-intro">
        <span className="articles-eyebrow">THOUGHTS & KNOWLEDGE</span>

        <h1>
          Ideas worth
          <br />
          <em>exploring.</em>
        </h1>

        <p>
          Notes on technology, software development, problem-solving, and the
          lessons that come with building things that matter.
        </p>
      </section>

      <section className="articles-content">
        <div className="articles-section-heading">
          <div>
            <span className="articles-eyebrow">THE LIBRARY</span>
            <h2>Technical articles</h2>
          </div>

          <span className="articles-count">
            {articles.length.toString().padStart(2, "0")} ARTICLES
          </span>
        </div>

        {isLoading ? (
          <p className="articles-message">Loading articles...</p>
        ) : error ? (
          <p className="articles-message articles-error">{error}</p>
        ) : articles.length === 0 ? (
          <div className="articles-empty">
            <h3>Nothing published here yet.</h3>
            <p>New technical articles and insights will appear here.</p>
          </div>
        ) : (
          <div className="articles-grid">
            {articles.map((article) => {
              const cover = getCover(article);
              const categories = getCategories(article);

              return (
                <article className="article-card" key={article.id}>
                  <Link
                    to={`/articles/${article.slug}`}
                    className="article-card-image"
                  >
                    {cover ? (
                      <img src={cover} alt={article.title} />
                    ) : (
                      <div className="article-image-placeholder">
                        <span>ARTICLE</span>
                      </div>
                    )}
                  </Link>

                  <div className="article-card-body">
                    <div className="article-card-meta">
                      <span>
                        {new Date(article.publishedAt).toLocaleDateString(
                          "en",
                          {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          },
                        )}
                      </span>

                      {article.readingTimeMinutes && (
                        <span className="article-reading-time">
                          <Clock3 size={14} />
                          {article.readingTimeMinutes} min read
                        </span>
                      )}
                    </div>

                    <h3>
                      <Link to={`/articles/${article.slug}`}>
                        {article.title}
                      </Link>
                    </h3>

                    {article.subtitle && (
                      <p className="article-subtitle">{article.subtitle}</p>
                    )}

                    <p className="article-excerpt">
                      {article.excerpt || "Explore this article."}
                    </p>

                    {categories.length > 0 && (
                      <div className="article-categories">
                        {categories.map((category) => (
                          <span key={category}>{category}</span>
                        ))}
                      </div>
                    )}

                    <Link
                      to={`/articles/${article.slug}`}
                      className="article-read-link"
                    >
                      Read article <ArrowUpRight size={16} />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
};

export default Articles;
