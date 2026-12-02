import { useCallback, useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X, Save } from "lucide-react";

import { categoryApi } from "../../services/categoryService.js";
import "./Categories.css";

const Categories = () => {
  const [categoryType, setCategoryType] = useState("ARTICLE");
  const [categories, setCategories] = useState([]);

  const [formData, setFormData] = useState({
    name: "",
    slug: "",
  });

  const [editingId, setEditingId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const isJournal = categoryType === "JOURNAL";

  const contentLabel = isJournal ? "journal entries" : "technical articles";

  const pageTitle = isJournal ? "Journal Categories" : "Article Categories";

  // Generate a URL-friendly slug from a category name.
  const generateSlug = (value) => {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  };

  // Fetch categories for the selected content type.
  const fetchCategories = useCallback(async () => {
    try {
      setIsLoading(true);
      setError("");

      const data = await categoryApi.getAll(categoryType);

      setCategories(data.categories || []);
    } catch (error) {
      setCategories([]);
      setError(error.message || "Failed to load categories.");
    } finally {
      setIsLoading(false);
    }
  }, [categoryType]);

  useEffect(() => {
    const loadCategories = async () => {
      await fetchCategories();
    };

    loadCategories();
  }, [fetchCategories]);

  // Switch between Article and Journal categories.
  const handleTypeChange = (type) => {
    if (type === categoryType) return;

    setCategoryType(type);
    setCategories([]);
    setFormData({
      name: "",
      slug: "",
    });
    setEditingId(null);
    setError("");
    setSuccess("");
  };

  // Handle form input changes.
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => {
      if (name === "name") {
        return {
          ...previous,
          name: value,
          slug: editingId ? previous.slug : generateSlug(value),
        };
      }

      return {
        ...previous,
        [name]: value,
      };
    });
  };

  // Reset the form.
  const resetForm = () => {
    setFormData({
      name: "",
      slug: "",
    });

    setEditingId(null);
    setError("");
  };

  // Load a category into the form for editing.
  const handleEdit = (category) => {
    setFormData({
      name: category.name,
      slug: category.slug,
    });

    setEditingId(category.id);
    setError("");
    setSuccess("");
  };

  // Create or update a category.
  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    const name = formData.name.trim();
    const slug = formData.slug.trim();

    if (!name || !slug) {
      setError("Category name and slug are required.");
      return;
    }

    try {
      setIsSubmitting(true);

      if (editingId) {
        await categoryApi.update(editingId, {
          name,
          slug,
        });

        resetForm();

        setSuccess("Category updated successfully.");
      } else {
        await categoryApi.create({
          name,
          slug,
          type: categoryType,
        });

        resetForm();

        setSuccess("Category created successfully.");
      }

      await fetchCategories();
    } catch (error) {
      setError(error.message || "Something went wrong.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete a category.
  const handleDelete = async (category) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${category.name}"?`,
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await categoryApi.remove(category.id);

      setCategories((previous) =>
        previous.filter((item) => item.id !== category.id),
      );

      if (editingId === category.id) {
        resetForm();
      }

      setSuccess("Category deleted successfully.");
    } catch (error) {
      setError(error.message || "Failed to delete category.");
    }
  };

  return (
    <section className="admin-categories">
      <div className="admin-categories__heading">
        <div>
          <span className="admin-categories__eyebrow">
            CONTENT ORGANIZATION
          </span>

          <h1>{pageTitle}</h1>

          <p>Organize your {contentLabel} into reusable categories.</p>
        </div>

        <span className="admin-categories__count">
          {categories.length}{" "}
          {categories.length === 1 ? "category" : "categories"}
        </span>
      </div>

      <div
        className="admin-categories__type-switch"
        role="tablist"
        aria-label="Category content type"
      >
        <button
          type="button"
          role="tab"
          aria-selected={categoryType === "ARTICLE"}
          className={
            categoryType === "ARTICLE"
              ? "admin-categories__type-button admin-categories__type-button--active"
              : "admin-categories__type-button"
          }
          onClick={() => handleTypeChange("ARTICLE")}
        >
          Technical Articles
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={categoryType === "JOURNAL"}
          className={
            categoryType === "JOURNAL"
              ? "admin-categories__type-button admin-categories__type-button--active"
              : "admin-categories__type-button"
          }
          onClick={() => handleTypeChange("JOURNAL")}
        >
          Journal
        </button>
      </div>

      <div className="admin-categories__layout">
        <form className="admin-categories__form" onSubmit={handleSubmit}>
          <div className="admin-categories__form-heading">
            <div>
              <h2>{editingId ? "Edit category" : "Create category"}</h2>

              <p>
                {editingId
                  ? "Update the category details."
                  : `Add a category for organizing your ${contentLabel}.`}
              </p>
            </div>
          </div>

          {error && (
            <div className="admin-categories__message admin-categories__message--error">
              {error}
            </div>
          )}

          {success && (
            <div className="admin-categories__message admin-categories__message--success">
              {success}
            </div>
          )}

          <div className="admin-categories__field">
            <label htmlFor="category-name">Category name</label>

            <input
              id="category-name"
              type="text"
              name="name"
              placeholder={isJournal ? "e.g. Reflections" : "e.g. JavaScript"}
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="admin-categories__field">
            <label htmlFor="category-slug">Category slug</label>

            <input
              id="category-slug"
              type="text"
              name="slug"
              placeholder={isJournal ? "e.g. reflections" : "e.g. javascript"}
              value={formData.slug}
              onChange={handleChange}
              required
            />

            <small>Used in URLs and category references.</small>
          </div>

          <div className="admin-categories__form-actions">
            <button
              type="submit"
              className="admin-categories__save"
              disabled={isSubmitting}
            >
              {editingId ? <Save size={16} /> : <Plus size={16} />}

              {isSubmitting
                ? "Saving..."
                : editingId
                  ? "Update category"
                  : "Create category"}
            </button>

            {editingId && (
              <button
                type="button"
                className="admin-categories__cancel"
                onClick={() => {
                  resetForm();
                  setSuccess("");
                }}
              >
                <X size={16} />
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="admin-categories__list">
          <div className="admin-categories__list-heading">
            <div>
              <h2>All categories</h2>
              <p>
                Your available {isJournal ? "Journal" : "article"} categories.
              </p>
            </div>
          </div>

          {isLoading ? (
            <div className="admin-categories__empty">Loading categories...</div>
          ) : error && categories.length === 0 ? (
            <div className="admin-categories__empty">
              <p>Unable to load categories.</p>
              <span>{error}</span>
            </div>
          ) : categories.length === 0 ? (
            <div className="admin-categories__empty">
              <p>No categories yet.</p>
              <span>Create your first category to get started.</span>
            </div>
          ) : (
            <div className="admin-categories__items">
              {categories.map((category) => (
                <div className="admin-categories__item" key={category.id}>
                  <div className="admin-categories__item-info">
                    <h3>{category.name}</h3>
                    <span>/{category.slug}</span>
                  </div>

                  <div className="admin-categories__item-actions">
                    <button
                      type="button"
                      aria-label={`Edit ${category.name}`}
                      title="Edit category"
                      onClick={() => handleEdit(category)}
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      type="button"
                      aria-label={`Delete ${category.name}`}
                      title="Delete category"
                      onClick={() => handleDelete(category)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default Categories;
