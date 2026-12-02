import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { articleApi } from "../../services/articleService.js";
import { categoryApi } from "../../services/categoryService.js";
import ArticleMediaManager from "./ArticleMediaManager.jsx";
import ArticlePublishing from "./ArticlePublishing.jsx";
import "./NewArticle.css";

const emptyContent = {
  type: "doc",
  content: [
    {
      type: "paragraph",
    },
  ],
};

const EditArticle = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    subtitle: "",
    excerpt: "",
  });

  const [article, setArticle] = useState(null);
  const [categories, setCategories] = useState([]);
  const [selectedCategoryIds, setSelectedCategoryIds] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const editor = useEditor({
    extensions: [StarterKit],
    content: emptyContent,
  });

  // Fetch the article
  useEffect(() => {
    const fetchArticle = async () => {
      try {
        setError("");

        const data = await articleApi.getById(id);

        setArticle(data.article);
        setSelectedCategoryIds(
          data.article.categories.map((item) => item.category.id),
        );

        setFormData({
          title: data.article.title || "",
          slug: data.article.slug || "",
          subtitle: data.article.subtitle || "",
          excerpt: data.article.excerpt || "",
        });
      } catch (error) {
        setError(error.message || "Failed to load article.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchArticle();
  }, [id]);

  // Fetch available article categories.
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await categoryApi.getAll();
        setCategories(data.categories || []);
      } catch (error) {
        setError(error.message || "Failed to load categories.");
      }
    };

    fetchCategories();
  }, []);

  // Load saved content into Tiptap after the article is fetched
  useEffect(() => {
    if (editor && article?.content) {
      editor.commands.setContent(article.content);
    }
  }, [editor, article]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleCategoryChange = (categoryId) => {
    setSelectedCategoryIds((previous) =>
      previous.includes(categoryId)
        ? previous.filter((id) => id !== categoryId)
        : [...previous, categoryId],
    );
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!editor) return;

    const content = editor.getJSON();

    if (!editor.getText().trim()) {
      setError("Article content cannot be empty.");
      return;
    }

    const articleData = {
      ...formData,
      content,
      categoryIds: selectedCategoryIds,
      status: article.status,
    };

    try {
      setError("");
      setIsSubmitting(true);

      await articleApi.update(id, articleData);

      navigate("/admin/articles");
    } catch (error) {
      setError(error.message || "Failed to update article.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <p>Loading article...</p>;
  }

  if (!article) {
    return (
      <div className="admin-new-article">
        <p className="admin-new-article__error">
          {error || "Article not found."}
        </p>

        <button type="button" onClick={() => navigate("/admin/articles")}>
          Back to articles
        </button>
      </div>
    );
  }

  if (!editor) {
    return <p>Loading editor...</p>;
  }

  return (
    <div className="admin-new-article">
      <header className="admin-new-article__heading">
        <div>
          <span>CONTENT MANAGEMENT / ARTICLES</span>
          <h2>Edit article</h2>
          <p>Update your article and save your changes.</p>
        </div>

        <button type="button" onClick={() => navigate("/admin/articles")}>
          Back to articles
        </button>
      </header>

      <form className="admin-new-article__form" onSubmit={handleSubmit}>
        <section className="admin-new-article__section">
          <div className="admin-new-article__section-heading">
            <h3>Basic information</h3>
            <p>Update your article information.</p>
          </div>

          <div className="admin-new-article__field">
            <label htmlFor="article-title">Article title</label>

            <input
              id="article-title"
              name="title"
              type="text"
              value={formData.title}
              onChange={handleChange}
              required
            />
          </div>

          <div className="admin-new-article__field">
            <label htmlFor="article-slug">URL slug</label>

            <input
              id="article-slug"
              name="slug"
              type="text"
              value={formData.slug}
              onChange={handleChange}
              required
            />

            <small>Your article URL: /articles/{formData.slug}</small>
          </div>

          <div className="admin-new-article__field">
            <label htmlFor="article-subtitle">Subtitle</label>

            <input
              id="article-subtitle"
              name="subtitle"
              type="text"
              value={formData.subtitle}
              onChange={handleChange}
            />
          </div>

          <div className="admin-new-article__field">
            <label htmlFor="article-excerpt">Excerpt</label>

            <textarea
              id="article-excerpt"
              name="excerpt"
              value={formData.excerpt}
              onChange={handleChange}
              rows={4}
            />
          </div>
        </section>

        <ArticlePublishing article={article} onUpdated={setArticle} />

        <section className="admin-new-article__section">
          <div className="admin-new-article__section-heading">
            <h3>Categories</h3>
            <p>Select one or more categories for this article.</p>
          </div>

          {categories.length === 0 ? (
            <p>No categories available. Create categories first.</p>
          ) : (
            <div className="admin-new-article__categories">
              {categories.map((category) => (
                <label
                  key={category.id}
                  className="admin-new-article__category"
                >
                  <input
                    type="checkbox"
                    checked={selectedCategoryIds.includes(category.id)}
                    onChange={() => handleCategoryChange(category.id)}
                  />

                  <span>{category.name}</span>
                </label>
              ))}
            </div>
          )}
        </section>

        <section className="admin-new-article__section">
          <div className="admin-new-article__section-heading">
            <h3>Article content</h3>
            <p>Edit and format the body of your article.</p>
          </div>

          <div className="admin-new-article__editor">
            <div className="admin-new-article__toolbar">
              <button
                type="button"
                onClick={() => editor.chain().focus().toggleBold().run()}
                className={editor.isActive("bold") ? "is-active" : ""}
              >
                Bold
              </button>

              <button
                type="button"
                onClick={() => editor.chain().focus().toggleItalic().run()}
                className={editor.isActive("italic") ? "is-active" : ""}
              >
                Italic
              </button>

              <button
                type="button"
                onClick={() =>
                  editor.chain().focus().toggleHeading({ level: 2 }).run()
                }
                className={
                  editor.isActive("heading", { level: 2 }) ? "is-active" : ""
                }
              >
                H2
              </button>

              <button
                type="button"
                onClick={() =>
                  editor.chain().focus().toggleHeading({ level: 3 }).run()
                }
                className={
                  editor.isActive("heading", { level: 3 }) ? "is-active" : ""
                }
              >
                H3
              </button>

              <button
                type="button"
                onClick={() => editor.chain().focus().toggleBulletList().run()}
                className={editor.isActive("bulletList") ? "is-active" : ""}
              >
                Bullets
              </button>

              <button
                type="button"
                onClick={() => editor.chain().focus().toggleOrderedList().run()}
                className={editor.isActive("orderedList") ? "is-active" : ""}
              >
                Numbered
              </button>

              <button
                type="button"
                onClick={() => editor.chain().focus().toggleBlockquote().run()}
                className={editor.isActive("blockquote") ? "is-active" : ""}
              >
                Quote
              </button>
            </div>

            <EditorContent
              editor={editor}
              className="admin-new-article__editor-content"
            />
          </div>
        </section>
        {article && <ArticleMediaManager articleId={article.id} />}

        {error && (
          <p className="admin-new-article__error" role="alert">
            {error}
          </p>
        )}

        <div className="admin-new-article__actions">
          <button
            type="button"
            className="admin-new-article__cancel"
            onClick={() => navigate("/admin/articles")}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="admin-new-article__submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Updating..." : "Save changes"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditArticle;
