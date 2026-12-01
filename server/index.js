import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import process from "node:process";

import { companies } from "./companies.js";

import {
  isDeveloperJob,
  getExperienceLevel,
  isRelevantLocation,
  getWorkplaceType,
  deduplicateJobs,
} from "./jobFilters.js";

import { fetchGreenhouseJobs } from "./providers/greenhouse.js";
import { fetchLeverJobs } from "./providers/lever.js";
import { fetchAshbyJobs } from "./providers/ashby.js";
import { fetchWorkdayJobs } from "./providers/workday.js";
import { fetchSmartRecruitersJobs } from "./providers/smartrecruiters.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

let cachedJobs = null;
let lastFetched = 0;
let pendingFetch = null;

const CACHE_DURATION = 15 * 60 * 1000;
const BATCH_SIZE = 5;

app.use(cors());
app.use(express.json());

// Provider registry
const providers = {
  greenhouse: fetchGreenhouseJobs,
  lever: fetchLeverJobs,
  ashby: fetchAshbyJobs,
  workday: fetchWorkdayJobs,
  smartrecruiters: fetchSmartRecruitersJobs,
};

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    status: "success",
    message: "DevScout backend is running!",
  });
});

// Fetch jobs from an individual employer
async function fetchCompanyJobs(company) {
  try {
    const provider = providers[company.platform];

    if (!provider) {
      console.warn(`Unsupported provider: ${company.platform}`);
      return [];
    }

    return await provider(company);
  } catch (error) {
    console.error(
      `Error fetching ${company.name}:`,
      error.message
    );

    return [];
  }
}

// Fetch and process jobs from all employers
async function fetchAllJobs() {
  const startTime = Date.now();
  const allJobs = [];

  // Fetch employers concurrently in small batches
  for (let i = 0; i < companies.length; i += BATCH_SIZE) {
    const batch = companies.slice(i, i + BATCH_SIZE);

    const results = await Promise.all(
      batch.map(fetchCompanyJobs)
    );

    allJobs.push(...results.flat());
  }

  const filteredJobs = deduplicateJobs(
    allJobs
      .filter(isDeveloperJob)
      .filter(isRelevantLocation)
      .map((job) => ({
        ...job,
        experienceLevel: getExperienceLevel(
          job.title,
          job.description
        ),
        workplaceType: getWorkplaceType(job),
      }))
  );

  cachedJobs = filteredJobs;
  lastFetched = Date.now();

  console.log("Job fetch complete:", {
    employers: companies.length,
    rawJobs: allJobs.length,
    relevantJobs: filteredJobs.length,
    entryLevel: filteredJobs.filter(
      (job) => job.experienceLevel === "entry"
    ).length,
    remote: filteredJobs.filter(
      (job) => job.workplaceType === "remote"
    ).length,
    duration: `${((Date.now() - startTime) / 1000).toFixed(2)}s`,
  });

  return filteredJobs;
}

// Jobs API with caching and request deduplication
app.get("/api/jobs", async (req, res) => {
  try {
    if (
      cachedJobs !== null &&
      Date.now() - lastFetched < CACHE_DURATION
    ) {
      console.log("Returning cached jobs");
      return res.json(cachedJobs);
    }

    if (!pendingFetch) {
      console.log("Starting fresh job fetch");

      pendingFetch = fetchAllJobs().finally(() => {
        pendingFetch = null;
      });
    }

    const jobs = await pendingFetch;

    return res.json(jobs);
  } catch (error) {
    console.error("Jobs API error:", error.message);

    // Return previously cached jobs if available
    if (cachedJobs !== null) {
      return res.json(cachedJobs);
    }

    return res.status(500).json({
      error: "Failed to retrieve jobs",
    });
  }
});

// Start local development server
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`DevScout server running on port ${PORT}`);
  });
}

// Export Express app for deployment
export default app;