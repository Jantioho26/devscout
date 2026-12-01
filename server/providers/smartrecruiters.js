
import {
  isDeveloperJob,
  isRelevantLocation,
} from "../jobFilters.js";

export async function fetchSmartRecruitersJobs(company) {
  const allJobs = [];
  const limit = 100;
  let offset = 0;

  while (true) {
    const response = await fetch(
      `https://api.smartrecruiters.com/v1/companies/${company.boardToken}/postings?limit=${limit}&offset=${offset}&country=us`
    );

    if (!response.ok) {
      throw new Error(
        `SmartRecruiters request failed: ${response.status}`
      );
    }

    const data = await response.json();
    const jobs = data.content || [];

    allJobs.push(...jobs);

    if (
      jobs.length < limit ||
      allJobs.length >= data.totalFound
    ) {
      break;
    }

    offset += limit;
  }

  console.log(
    `${company.name}: ${allJobs.length} US jobs retrieved`
  );

  const relevantJobs = allJobs
    .map((job) => ({
      id: `${company.id}-${job.id}`,
      postingId: job.id,
      title: job.name,
      company: company.name,
      location:
        [job.location?.city, job.location?.region]
          .filter(Boolean)
          .join(", ") || "Not specified",
      applyUrl: `https://jobs.smartrecruiters.com/${company.boardToken}/${job.id}`,
      updatedAt: job.releasedDate,
      source: company.platform,
      workplaceType: job.location?.remote
        ? "remote"
        : "unspecified",
    }))
    .filter(
      (job) => isDeveloperJob(job) && isRelevantLocation(job)
    );

  console.log(
    `${company.name}: ${relevantJobs.length} relevant jobs`
  );

  for (const job of relevantJobs) {
    job.description = "";

    try {
      const response = await fetch(
        `https://api.smartrecruiters.com/v1/companies/${company.boardToken}/postings/${job.postingId}`
      );

      if (response.ok) {
        const details = await response.json();
        const sections = details.jobAd?.sections || {};

        job.description = Object.values(sections)
          .map((section) => section?.text || "")
          .join(" ");
      } else {
        console.warn(
          `Description unavailable: ${job.title}`
        );
      }
    } catch (error) {
      console.warn(
        `Could not fetch description: ${job.title}`
      );
    }
  }

  return relevantJobs;
}
