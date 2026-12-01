
export async function fetchWorkdayJobs(company) {
  const response = await fetch(company.apiUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    signal: AbortSignal.timeout(10000),
    body: JSON.stringify({
      appliedFacets: {},
      limit: 20,
      offset: 0,
      searchText: "software",
    }),
  });

  if (!response.ok) {
    throw new Error(
      `Workday request failed: ${response.status}`
    );
  }

  const data = await response.json();

  console.log(
    `${company.name} (Workday): ${data.total} total matching jobs`
  );

  return (data.jobPostings || []).map((job) => ({
    id: `${company.id}-${job.externalPath}`,
    title: job.title,
    company: company.name,
    location: job.locationsText || "Not specified",
    applyUrl: `${company.careerUrl}${job.externalPath}`,
    updatedAt: null,
    source: company.platform,
    workplaceType: "unspecified",
    description: "",
  }));
}
