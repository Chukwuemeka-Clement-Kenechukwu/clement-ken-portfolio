import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { articleApi } from "../../services/articleService.js";
import { categoryApi } from "../../services/categoryService.js";
import "./NewArticle.css";

const emptyContent = {
  type: "doc",
  content: [
    {
      type: "paragraph",
    },
  ],
};

const NewArticle = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    subtitle: "",
    excerpt: "",
  });

  const [categories, setCategories] = useState([]);
  const [selectedCategoryIds, setSelectedCategoryIds] = useState([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Fetch available article categories.
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await categoryApi.getAll();
        setCategories(data.categories || []);
      } catch (error) {
        setError(error.message || "Failed to load categories.");
      } finally {
        setIsLoadingCategories(false);
      }
    };

    fetchCategories();
  }, []);

  const editor = useEditor({
    extensions: [StarterKit],
    content: emptyContent,
  });

  const generateSlug = (value) => {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
      ...(name === "title" && !previous.slug
        ? { slug: generateSlug(value) }
        : {}),
    }));
  };

  // Add or remove a category from the selection.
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

    const hasContent = content.content?.some(
      (node) =>
        node.type !== "paragraph" ||
        node.content?.some((item) => item.text?.trim()),
    );

    if (!hasContent) {
      setError("Article content cannot be empty.");
      return;
    }

    const articleData = {
      ...formData,
      content,
      categoryIds: selectedCategoryIds,
      status: "DRAFT",
    };

    try {
      setError("");
      setIsSubmitting(true);

      await articleApi.create(articleData);

      navigate("/admin/articles");
    } catch (error) {
      setError(error.message || "Failed to create article.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!editor) {
    return <p>Loading editor...</p>;
  }

  return (
    <div className="admin-new-article">
      <header className="admin-new-article__heading">
        <div>
          <span>CONTENT MANAGEMENT / ARTICLES</span>
          <h2>Write a new article</h2>
          <p>Create and save a technical article to your workspace.</p>
        </div>

        <button type="button" onClick={() => navigate("/admin/articles")}>
          Back to articles
        </button>
      </header>

      <form className="admin-new-article__form" onSubmit={handleSubmit}>
        <section className="admin-new-article__section">
          <div className="admin-new-article__section-heading">
            <h3>Basic information</h3>
            <p>Introduce your article.</p>
          </div>

          <div className="admin-new-article__field">
            <label htmlFor="article-title">Article title</label>

            <input
              id="article-title"
              name="title"
              type="text"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g. Understanding REST APIs"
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
              placeholder="understanding-rest-apis"
              required
            />

            <small>
              Your article URL: /articles/{formData.slug || "article-slug"}
            </small>
          </div>

          <div className="admin-new-article__field">
            <label htmlFor="article-subtitle">Subtitle</label>

            <input
              id="article-subtitle"
              name="subtitle"
              type="text"
              value={formData.subtitle}
              onChange={handleChange}
              placeholder="A short introduction to your article"
            />
          </div>

          <div className="admin-new-article__field">
            <label htmlFor="article-excerpt">Excerpt</label>

            <textarea
              id="article-excerpt"
              name="excerpt"
              value={formData.excerpt}
              onChange={handleChange}
              placeholder="Write a short summary that introduces the article."
              rows={4}
            />
          </div>
        </section>

        {/* Article categories */}
        <section className="admin-new-article__section">
          <div className="admin-new-article__section-heading">
            <h3>Categories</h3>
            <p>Select one or more categories for this article.</p>
          </div>

          {isLoadingCategories ? (
            <p>Loading categories...</p>
          ) : categories.length === 0 ? (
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
            <p>Write and format the body of your article.</p>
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

        {error && (
          <p className="admin-new-article__error" role="alert">
            {error}
          </p>
        )}

        <div className="admin-new-article__actions">
          <button type="button" onClick={() => navigate("/admin/articles")}>
            Cancel
          </button>

          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : "Save as draft"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default NewArticle;
