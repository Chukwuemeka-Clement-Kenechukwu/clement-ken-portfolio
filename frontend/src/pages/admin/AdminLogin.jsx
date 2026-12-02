import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, LockKeyhole, ArrowRight } from "lucide-react";
import { useAuth } from "../../context/useAuth.js";
import "./admin-login.css";

const AdminLogin = () => {
  const { login } = useAuth();

  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSucces] = useState("");

  // Update form field
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));

    setError("");
    setSucces("");
  };

  // Submit administrator credentials.
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.email.trim() || !formData.password) {
      setError("Please enter your email and password.");
      return;
    }

    // console.log({
    //   hasEmail: Boolean(formData.email.trim()),
    //   hasPassword: Boolean(formData.password),
    // });

    try {
      setIsLoading(true);

      await login({
        email: formData.email.trim(),
        password: formData.password,
      });
      setSucces("Login successful. Welcome back");

      navigate("/admin", { replace: true });
    } catch (error) {
      setError(error.message || "Unable to log in. Please try again");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="admin-login">
      <section className="admin-login__visual">
        <div className="admin-login__brand">
          <span className="admin-login__brand-mark">P.</span>
          <span>Portfolio Studio</span>
        </div>

        <div className="admin-login__visual-content">
          <span className="admin-login__eyebrow">PERSONAL WORKSPACE</span>

          <h1>
            Ideas become
            <br />
            <span>something real.</span>
          </h1>

          <p>
            A private space for creating, managing and publishing projects,
            articles and reflections.
          </p>
        </div>

        <div className="admin-login__visual-footer">
          <span>DESIGN · THINK · BUILD · PUBLISH</span>
        </div>
      </section>
      <section className="admin-login__form-section">
        <div className="admin-login__form-container">
          <div className="admin-login__icon">
            <LockKeyhole size={22} />
          </div>

          <span className="admin-login__eyebrow">ADMINISTRATOR ACCESS</span>

          <h2>Welcome back.</h2>

          <p className="admin-login__description">
            Sign in to access your private workspace.
          </p>

          <form onSubmit={handleSubmit}>
            <div className="admin-login__field">
              <label htmlFor="email">Email address</label>

              <input
                type="email"
                id="email"
                name="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
                autoComplete="username"
                required
              />
            </div>

            <div className="admin-login__field">
              <label htmlFor="password">Password</label>

              <div className="admin-login__password-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className="admin-login__password-toggle"
                  onClick={() => setShowPassword((previous) => !previous)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            {error && (
              <p className="admin-login__message admin-login__message--error">
                {error}
              </p>
            )}

            {success && (
              <p className="admin-login__message admin-login__message--success">
                {success}
              </p>
            )}

            <button
              type="submit"
              className="admin-login__submit"
              disabled={isLoading}
            >
              <span>{isLoading ? "Signing in..." : "Sign in"}</span>
              {!isLoading && <ArrowRight size={18} />}
            </button>
          </form>

          <p className="admin-login__security-note">
            <LockKeyhole size={13} />
            Protected adminstrator environment
          </p>
        </div>
      </section>
    </main>
  );
};

export default AdminLogin;
