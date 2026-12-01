
export async function fetchLeverJobs(company) {
  const response = await fetch(
    `https://api.lever.co/v0/postings/${company.boardToken}?mode=json`
  );

  if (!response.ok) {
    throw new Error("Failed to fetch Lever jobs");
  }

  const data = await response.json();

  return data.map((job) => ({
    id: `${company.id}-${job.id}`,
    title: job.text,
    company: company.name,
    location: job.categories?.location || "Not specified",
    applyUrl: job.applyUrl || job.hostedUrl,
    updatedAt: null,
    source: company.platform,
    workplaceType: job.workplaceType || "unspecified",
    description: [
      job.descriptionPlain || job.description || "",
      ...(job.lists || []).map(
        (list) => `${list.text || ""} ${list.content || ""}`
      ),
      job.additionalPlain || job.additional || "",
    ].join(" "),
  }));
}
