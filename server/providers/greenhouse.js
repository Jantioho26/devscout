
export async function fetchGreenhouseJobs(company) {
  const response = await fetch(
    `https://boards-api.greenhouse.io/v1/boards/${company.boardToken}/jobs?content=true`
  );

  if (!response.ok) {
    throw new Error("Failed to fetch Greenhouse jobs");
  }

  const data = await response.json();

  return data.jobs.map((job) => ({
    id: `${company.id}-${job.id}`,
    title: job.title,
    company: company.name,
    location: job.location?.name || "Not specified",
    applyUrl: job.absolute_url,
    updatedAt: job.updated_at,
    source: company.platform,
    workplaceType: "unspecified",
    description: job.content || "",
  }));
}
