import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [experience, setExperience] = useState("all");
  const [workplace, setWorkplace] = useState("all");
  const [company, setCompany] = useState("all");
  const [location, setLocation] = useState("all");
  const [showSaved, setShowSaved] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState("default");
const jobsPerPage = 10;

const [savedJobs, setSavedJobs] = useState(() => {
  try {
    const storedJobs = localStorage.getItem("devscoutSavedJobs");
    const parsedJobs = JSON.parse(storedJobs || "[]");

    return Array.isArray(parsedJobs) ? parsedJobs : [];
  } catch {
    return [];
  }
});

  useEffect(() => {
    async function fetchJobs() {
      try {
        const response = await fetch("/api/jobs");

        if (!response.ok) {
          throw new Error("Failed to fetch jobs");
        }

        const data = await response.json();
        setJobs(data);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    }

    fetchJobs();
  }, []);

  useEffect(() => {
  try {
    localStorage.setItem(
      "devscoutSavedJobs",
      JSON.stringify(savedJobs)
    );
  } catch (error) {
    console.error("Unable to store saved jobs:", error);
  }
}, [savedJobs]);

function toggleSaveJob(job) {
  setSavedJobs((previousJobs) => {
    const isSaved = previousJobs.some(
      (savedJob) => savedJob.id === job.id
    );

    if (isSaved) {
      return previousJobs.filter(
        (savedJob) => savedJob.id !== job.id
      );
    }

    return [...previousJobs, job];
  });
}

  // Dashboard statistics

  const entryLevelJobs = jobs.filter(
    (job) => job.experienceLevel === "entry",
  ).length;

  const remoteJobs = jobs.filter(
    (job) => job.workplaceType === "remote",
  ).length;

  const employerCount = new Set(jobs.map((job) => job.company)).size;

  // Dynamic company options

  const companyOptions = [
  ...new Set(
    (showSaved ? savedJobs : jobs).map((job) => job.company)
  ),
].sort();

  // Job filtering

  const westMichiganCities = [
    "grand rapids",
    "grand haven",
    "holland",
    "muskegon",
    "spring lake",
    "zeeland",
    "grandville",
    "wyoming",
    "kentwood",
    "hudsonville",
    "jenison",
    "allendale",
    "walker",
    "rockford",
    "ada",
    "coopersville",
    "norton shores",
    "west olive",
  ];

  const displayedJobs = showSaved ? savedJobs : jobs;

const filteredJobs = displayedJobs.filter((job) => {
    const searchTerm = search.trim().toLowerCase();

    const matchesSearch =
      job.title.toLowerCase().includes(searchTerm) ||
      job.company.toLowerCase().includes(searchTerm) ||
      (job.location || "").toLowerCase().includes(searchTerm);

    const matchesExperience =
      experience === "all" ||
      job.experienceLevel === experience ||
      (experience === "early-career" &&
        ["entry", "unspecified"].includes(job.experienceLevel));

    const matchesWorkplace =
      workplace === "all" || job.workplaceType === workplace;

    const matchesCompany = company === "all" || job.company === company;

    const jobLocation =
      `${job.location || ""} ${job.title || ""}`.toLowerCase();

    const isMichigan =
      jobLocation.includes("michigan") || /\bmi\b/.test(jobLocation);

    const isWestMichigan =
      isMichigan &&
      westMichiganCities.some((city) => jobLocation.includes(city));

    const matchesLocation =
      location === "all" ||
      (location === "west-michigan" && isWestMichigan) ||
      (location === "michigan" && isMichigan) ||
      (location === "remote" && job.workplaceType === "remote");

    return (
      matchesSearch &&
      matchesExperience &&
      matchesWorkplace &&
      matchesCompany &&
      matchesLocation
    );
  });

  // Job sorting

const experienceOrder = {
  entry: 0,
  unspecified: 1,
  mid: 2,
  senior: 3,
};

const sortedJobs = [...filteredJobs].sort((a, b) => {
  if (sortBy === "entry") {
    return (
      (experienceOrder[a.experienceLevel] ?? 4) -
      (experienceOrder[b.experienceLevel] ?? 4)
    );
  }

  if (sortBy === "company") {
    return a.company.localeCompare(b.company);
  }

  if (sortBy === "title") {
    return a.title.localeCompare(b.title);
  }

  return 0;
});
// Pagination

const totalPages = Math.max(
  1,
  Math.ceil(filteredJobs.length / jobsPerPage)
);

const activePage = Math.min(currentPage, totalPages);

const startIndex = (activePage - 1) * jobsPerPage;

const paginatedJobs = sortedJobs.slice(
  startIndex,
  startIndex + jobsPerPage
);

useEffect(() => {
  setCurrentPage(1);
}, [
  search,
  experience,
  workplace,
  company,
  location,
  showSaved,
  sortBy,
]);
  return (
    <main className="app">
      {/* Navigation */}

      <header className="navbar">
        <div className="nav-container">
          <a href="/" className="logo">
            Dev<span>Scout</span>
          </a>

          <span className="nav-tagline">
            Your next opportunity starts here.
          </span>
        </div>
      </header>

      {/* Hero */}

      <section className="hero">
        <div className="hero-content">
          <span className="eyebrow">A SMARTER JOB SEARCH</span>

          <h1>Discover your next opportunity.</h1>

          <p>
            Explore Michigan and remote developer positions, sourced directly
            from employers.
          </p>
        </div>
      </section>

      {/* Statistics */}

      <section className="stats-container">
        <div className="stat-card">
          <p>Total Jobs</p>
          <h2>{jobs.length}</h2>
        </div>

        <div className="stat-card">
          <p>Entry Level</p>
          <h2>{entryLevelJobs}</h2>
        </div>

        <div className="stat-card">
          <p>Remote Jobs</p>
          <h2>{remoteJobs}</h2>
        </div>

        <div className="stat-card">
          <p>Hiring Employers</p>
          <h2>{employerCount}</h2>
        </div>
      </section>

      {/* Opportunities dashboard */}

      <section className="opportunities">
        {/* Filter sidebar */}

        <aside className="filter-sidebar">
          <div className="filter-heading">
            <h2>Filters</h2>

            <button
              className="clear-btn"
              onClick={() => {
                setSearch("");
                setExperience("all");
                setWorkplace("all");
                setCompany("all");
                setLocation("all");
              }}
            >
              Clear All
            </button>
          </div>

          {/* Experience filter */}

          <div className="filter-group">
            <label htmlFor="experience">Experience Level</label>

            <select
              id="experience"
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
            >
              <option value="all">All Experience Levels</option>
              <option value="early-career">Entry Level & Unspecified</option>
              <option value="entry">Entry Level</option>
              <option value="mid">Mid Level</option>
              <option value="senior">Senior Level</option>
              <option value="unspecified">Unspecified</option>
            </select>
          </div>

          {/* Workplace filter */}

          <div className="filter-group">
            <label htmlFor="workplace">Workplace</label>

            <select
              id="workplace"
              value={workplace}
              onChange={(e) => setWorkplace(e.target.value)}
            >
              <option value="all">All Workplaces</option>
              <option value="remote">Remote</option>
              <option value="hybrid">Hybrid</option>
              <option value="onsite">On-site</option>
              <option value="unspecified">Unspecified</option>
            </select>
          </div>

          {/* Company filter */}

          <div className="filter-group">
            <label htmlFor="company">Company</label>

            <select
              id="company"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
            >
              <option value="all">All Companies</option>

              {companyOptions.map((companyName) => (
                <option key={companyName} value={companyName}>
                  {companyName}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="location">Location</label>

            <select
              id="location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            >
              <option value="all">All Locations</option>
              <option value="west-michigan">West Michigan</option>
              <option value="michigan">All Michigan</option>
              <option value="remote">Remote</option>
            </select>
          </div>
        </aside>

        {/* Results panel */}

        <div className="results-panel">
          <div className="section-heading">
  <h2>
    {showSaved ? "Saved Opportunities" : "Explore Opportunities"}
  </h2>

  <div className="results-actions">
    <p>{filteredJobs.length} jobs found</p>

    <button
      className={`saved-toggle ${showSaved ? "active" : ""}`}
      aria-pressed={showSaved}
      onClick={() => {
        setShowSaved(!showSaved);
        setSearch("");
        setExperience("all");
        setWorkplace("all");
        setCompany("all");
        setLocation("all");
      }}
    >
      {showSaved
        ? "← All Jobs"
        : `♡ Saved Jobs (${savedJobs.length})`}
    </button>
  </div>
</div>

          {/* Search bar */}

          <input
            className="search-input"
            type="search"
            aria-label="Search jobs"
            placeholder="Search job titles, companies or locations..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="sort-container">
  <label htmlFor="sort">Sort by:</label>

  <select
    id="sort"
    value={sortBy}
    onChange={(e) => setSortBy(e.target.value)}
  >
    <option value="default">Default Order</option>
    <option value="entry">Entry Level First</option>
    <option value="company">Company (A–Z)</option>
    <option value="title">Job Title (A–Z)</option>
  </select>
</div>

          {loading && <p>Scouting for jobs...</p>}

          {error && <p className="error-message">{error}</p>}

        {(showSaved || (!loading && !error)) &&
  filteredJobs.length === 0 && (
    <div className="empty-state">
      <span className="empty-icon">
        {showSaved && savedJobs.length === 0 ? "♡" : "⌕"}
      </span>

      <h3>
        {showSaved && savedJobs.length === 0
          ? "No saved jobs yet"
          : "No matching jobs found"}
      </h3>

      <p>
        {showSaved && savedJobs.length === 0
          ? "Save opportunities you're interested in and find them here."
          : "Try adjusting your search or filters to discover more opportunities."}
      </p>

      <button
        className="empty-btn"
        onClick={() => {
          setSearch("");
          setExperience("all");
          setWorkplace("all");
          setCompany("all");
          setLocation("all");

          if (showSaved && savedJobs.length === 0) {
            setShowSaved(false);
          }
        }}
      >
        {showSaved && savedJobs.length === 0
          ? "Explore Jobs"
          : "Clear Filters"}
      </button>
    </div>
  )}


          {/* Job cards */}

          <div className="jobs-container">
           {paginatedJobs.map((job) => (
              <article className="job-card" key={`${job.company}-${job.id}`}>
                <h2>{job.title}</h2>
                <h3>{job.company}</h3>

                <p className="job-location">{job.location}</p>

                <div className="job-footer">
                  <div className="job-tags">
                    <span className={`tag ${job.experienceLevel}`}>
                      {job.experienceLevel === "entry"
                        ? "Entry Level"
                        : job.experienceLevel}
                    </span>

                    <span className={`tag ${job.workplaceType}`}>
                      {job.workplaceType}
                    </span>
                  </div>

                 <div className="job-actions">
  <button
    className={`save-btn ${
      savedJobs.some((savedJob) => savedJob.id === job.id)
        ? "is-saved"
        : ""
    }`}
    onClick={() => toggleSaveJob(job)}
    aria-pressed={savedJobs.some(
      (savedJob) => savedJob.id === job.id
    )}
  >
    {savedJobs.some((savedJob) => savedJob.id === job.id)
      ? "✓ Saved"
      : "♡ Save"}
  </button>

  <a
    className="apply-btn"
    href={job.applyUrl}
    target="_blank"
    rel="noopener noreferrer"
  >
    Apply Now ↗
  </a>
</div>
                </div>
              </article>
            ))}
          </div>

          {/* Pagination controls */}

          {filteredJobs.length > 0 && (
            <div className="pagination-container">
              <p className="pagination-info">
                Showing {startIndex + 1}–
                {Math.min(
                  startIndex + jobsPerPage,
                  filteredJobs.length
                )}{" "}
                of {filteredJobs.length} jobs
              </p>

              {totalPages > 1 && (
                <nav
                  className="pagination"
                  aria-label="Job results pages"
                >
                  <button
                    onClick={() => setCurrentPage(activePage - 1)}
                    disabled={activePage === 1}
                  >
                    ← Previous
                  </button>

                  {Array.from(
                    { length: totalPages },
                    (_, index) => index + 1
                  ).map((page) => (
                    <button
                      key={page}
                      className={activePage === page ? "active" : ""}
                      aria-current={activePage === page ? "page" : undefined}
                      onClick={() => setCurrentPage(page)}
                    >
                      {page}
                    </button>
                  ))}

                  <button
                    onClick={() => setCurrentPage(activePage + 1)}
                    disabled={activePage === totalPages}
                  >
                    Next →
                  </button>
                </nav>
              )}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default App;
