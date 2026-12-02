import "./admin-dashboard.css";

const AdminDashboard = () => {
  return (
    <div className="admin-dashboard">
      <section className="admin-dashboard__welcome">
        <span className="admin-dashboard__eyebrow">YOUR WORKSPACE</span>

        <h2>Good to have you back.</h2>

        <p>
          Manage your projects, publish your thoughts and keep your portfolio up
          to date.
        </p>
      </section>

      <section className="admin-dashboard__section">
        <div className="admin-dashboard__section-heading">
          <div>
            <span>CONTENT MANAGEMENT</span>
            <h2>Your publishing space</h2>
          </div>
        </div>

        <div className="admin-dashboard__cards">
          <article className="admin-dashboard__card">
            <span>01</span>
            <h3>Projects</h3>

            <p>
              Present your work, document your process and manage your project
              case studies.
            </p>
          </article>
          <article className="admin-dashboard__card">
            <span>02</span>
            <h3>Journal</h3>

            <p>
              Write and publish reflections about life, society and personal
              growth
            </p>
          </article>
          <article className="admin-dashboard__card">
            <span>03</span>
            <h3>Technical Articles</h3>

            <p>
              Share technical knowledge, development experience and engineering
              insights.
            </p>
          </article>
        </div>
      </section>
    </div>
  );
};

export default AdminDashboard;
