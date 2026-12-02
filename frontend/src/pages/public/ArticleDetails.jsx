import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  Clock3,
  BookOpen,
} from "lucide-react";

import ContentLikeButton from "../../components/public/ContentLikeButton.jsx";

import { publicArticleApi } from "../../services/publicArticleService.js";
import "./ArticleDetails.css";

const formatDate = (date) => {
  if (!date) return "";

  return new Date(date).toLocaleDateString("en", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const renderMarks = (text, marks = []) => {
  return marks.reduce((content, mark, index) => {
    const key = `${mark.type}-${index}`;

    switch (mark.type) {
      case "bold":
        return <strong key={key}>{content}</strong>;

      case "italic":
        return <em key={key}>{content}</em>;

      case "underline":
        return <u key={key}>{content}</u>;

      case "strike":
        return <s key={key}>{content}</s>;

      case "code":
        return <code key={key}>{content}</code>;

      case "link":
        return (
          <a
            key={key}
            href={mark.attrs?.href}
            target="_blank"
            rel="noopener noreferrer"
          >
            {content}
          </a>
        );

      default:
        return content;
    }
  }, text);
};

const renderNode = (node, index = 0) => {
  if (!node) return null;

  const key = `${node.type}-${index}`;

  if (node.type === "text") {
    return renderMarks(node.text || "", node.marks);
  }

  const children = node.content?.map((child, childIndex) =>
    renderNode(child, childIndex),
  );

  switch (node.type) {
    case "doc":
      return <div key={key}>{children}</div>;

    case "paragraph":
      return <p key={key}>{children}</p>;

    case "heading": {
      const level = Math.min(Math.max(node.attrs?.level || 2, 1), 6);
      const Heading = `h${level}`;

      return <Heading key={key}>{children}</Heading>;
    }

    case "bulletList":
      return <ul key={key}>{children}</ul>;

    case "orderedList":
      return <ol key={key}>{children}</ol>;

    case "listItem":
      return <li key={key}>{children}</li>;

    case "blockquote":
      return <blockquote key={key}>{children}</blockquote>;

    case "codeBlock":
      return (
        <pre key={key}>
          <code>{children}</code>
        </pre>
      );

    case "hardBreak":
      return <br key={key} />;

    case "horizontalRule":
      return <hr key={key} />;

    case "image":
      return (
        <img key={key} src={node.attrs?.src} alt={node.attrs?.alt || ""} />
      );

    default:
      return children || null;
  }
};

const ArticleDetails = () => {
  const { slug } = useParams();

  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isLiking, setIsLiking] = useState(false);
  const [likeError, setLikeError] = useState("");

  useEffect(() => {
    const fetchArticle = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await publicArticleApi.getBySlug(slug);
        setArticle(data.article);
      } catch (err) {
        setError(err.message || "Unable to load this article.");
      } finally {
        setLoading(false);
      }
    };

    fetchArticle();
  }, [slug]);

  if (loading) {
    return (
      <main className="article-details-page">
        <p className="article-details-state">
          Preparing your reading experience...
        </p>
      </main>
    );
  }

  if (error || !article) {
    return (
      <main className="article-details-page">
        <div className="article-details-not-found">
          <BookOpen size={36} />

          <h1>Article not found</h1>

          <p>{error || "This article may no longer be available."}</p>

          <Link to="/articles">Return to Articles</Link>
        </div>
      </main>
    );
  }

  const cover =
    article.media?.find((item) => item.role === "COVER") ||
    article.media?.find((item) => item.role === "HERO") ||
    article.media?.find((item) => item.media?.type === "IMAGE");

  const gallery = (article.media || []).filter(
    (item) =>
      item.media?.type === "IMAGE" && item.media?.url !== cover?.media?.url,
  );

  const handleLike = async () => {
    if (isLiking || article?.isLiked) return;

    try {
      setIsLiking(true);
      setLikeError("");

      const data = await publicArticleApi.like(slug);

      setArticle((previous) => ({
        ...previous,
        likeCount: data.likeCount,
        isLiked: data.isLiked,
      }));
    } catch (error) {
      setLikeError(error.message || "Unable to like this article.");
    } finally {
      setIsLiking(false);
    }
  };

  return (
    <main className="article-details-page">
      <article className="article-details">
        <div className="article-details-container">
          <Link to="/articles" className="article-back-link">
            <ArrowLeft size={17} />
            Back to Articles
          </Link>

          <header className="article-details-header">
            <span className="article-details-eyebrow">TECHNICAL ARTICLE</span>

            <h1>{article.title}</h1>

            {article.subtitle && (
              <p className="article-details-subtitle">{article.subtitle}</p>
            )}

            <div className="article-details-meta">
              {article.publishedAt && (
                <span>
                  <CalendarDays size={15} />
                  {formatDate(article.publishedAt)}
                </span>
              )}

              {article.readingTimeMinutes && (
                <span>
                  <Clock3 size={15} />
                  {article.readingTimeMinutes} min read
                </span>
              )}
            </div>

            {article.categories?.length > 0 && (
              <div className="article-details-categories">
                {article.categories.map(({ category }) => (
                  <span key={category.id}>{category.name}</span>
                ))}
              </div>
            )}
          </header>

          {cover?.media?.url && (
            <figure className="article-details-cover">
              <img
                src={cover.media.url}
                alt={cover.media.altText || article.title}
              />

              {cover.media.caption && (
                <figcaption>{cover.media.caption}</figcaption>
              )}
            </figure>
          )}

          {article.excerpt && (
            <div className="article-details-excerpt">{article.excerpt}</div>
          )}

          <div className="article-details-content">
            {renderNode(article.content)}
          </div>

          {gallery.length > 0 && (
            <div className="article-details-gallery">
              {gallery.map((item) => (
                <figure key={item.media.id}>
                  <img src={item.media.url} alt={item.media.altText || ""} />

                  {item.media.caption && (
                    <figcaption>{item.media.caption}</figcaption>
                  )}
                </figure>
              ))}
            </div>
          )}

          <div className="article-like-section">
            <p>Enjoyed this article?</p>

            <ContentLikeButton
              count={article.likeCount || 0}
              isLiked={article.isLiked}
              isLiking={isLiking}
              onLike={handleLike}
            />

            {likeError && <small>{likeError}</small>}
          </div>

          {article.project && (
            <section className="article-related-project">
              <span>RELATED PROJECT</span>

              <h3>{article.project.title}</h3>

              <Link to={`/projects/${article.project.slug}`}>
                Explore the project
                <ArrowUpRight size={17} />
              </Link>
            </section>
          )}

          <footer className="article-details-footer">
            <p>Keep learning. Keep building. Keep exploring.</p>

            <Link to="/articles">
              <ArrowLeft size={16} />
              Explore more articles
            </Link>
          </footer>
        </div>
      </article>
    </main>
  );
};

export default ArticleDetails;
