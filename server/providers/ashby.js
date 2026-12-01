
export async function fetchAshbyJobs(company) {
  const response = await fetch(
    `https://api.ashbyhq.com/posting-api/job-board/${company.boardToken}`
  );

  if (!response.ok) {
    throw new Error("Failed to fetch Ashby jobs");
  }

  const data = await response.json();
  console.log(
  `${company.name} (Ashby): ${data.jobs.length} jobs retrieved`
);

  return data.jobs
    .filter((job) => job.isListed !== false)
    .map((job) => ({
      id: `${company.id}-${job.id || job.jobUrl}`,
      title: job.title,
      company: company.name,
      location: job.location || "Not specified",
      applyUrl: job.applyUrl || job.jobUrl,
      updatedAt: null,
      source: company.platform,
      workplaceType:
        job.workplaceType?.toLowerCase() ||
        (job.isRemote ? "remote" : "unspecified"),
      description: job.descriptionPlain || job.descriptionHtml || "",
    }));
}
