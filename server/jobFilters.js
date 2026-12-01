
const developerKeywords = [
  "software engineer",
  "software developer",
  "frontend",
  "front end",
  "front-end",
  "full stack",
  "full-stack",
  "fullstack",
  "web developer",
  "web engineer",
  "application developer",
  "application engineer",
  "react developer",
  "javascript developer",
  "ui developer",
  "backend developer",
  "backend engineer",
  "programmer",
];

export function isDeveloperJob(job) {
  const title = job.title.toLowerCase();

  const excludedKeywords =
    /\b(intern|internship|internships|co-op|coop)\b/;

  if (excludedKeywords.test(title)) {
    return false;
  }

  return developerKeywords.some((keyword) =>
    title.includes(keyword)
  );
}

// Experience classification
// Experience classification
export function getExperienceLevel(title, description = "") {
  const normalizedTitle = (title || "").toLowerCase();

  const normalizedDescription = (description || "")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/<\/(?:li|p|div|h[1-6])>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&ndash;|&mdash;|–|—/gi, "-")
    .toLowerCase();

  // Senior-level titles
  if (
    /\b(senior|sr|lead|principal|staff|architect|manager|director)\b/.test(
      normalizedTitle
    ) ||
    /\b(engineer|developer)\s+(iii|iv|v|3|4|5)\b/.test(
      normalizedTitle
    )
  ) {
    return "senior";
  }

  // Mid-level titles
  if (
    /\b(mid[- ]level|intermediate)\b/.test(normalizedTitle) ||
    /\b(engineer|developer)\s+(ii|2)\b/.test(normalizedTitle)
  ) {
    return "mid";
  }

  // Entry-level titles
  if (
    /\b(junior|jr|associate|entry[- ]level|graduate|accelerator|apprentice|apprenticeship|early[- ]career)\b/.test(
      normalizedTitle
    ) ||
    /\b(engineer|developer)\s+(i|1)\b/.test(normalizedTitle)
  ) {
    return "entry";
  }

  // Separate description into qualification statements
  const statements = normalizedDescription
    .split(/[\n;.!?]+/)
    .map((statement) => statement.trim())
    .filter(Boolean);

  const requiredYears = [];

  let preferredSection = false;

  for (const statement of statements) {
    // Identify preferred qualification sections
    if (
      /^(preferred qualifications|preferred skills|nice to have|bonus points|desired qualifications)/.test(
        statement
      )
    ) {
      preferredSection = true;
    }

    // Identify required qualification sections
    if (
      /^(required qualifications|minimum qualifications|requirements|basic qualifications|what you bring)/.test(
        statement
      )
    ) {
      preferredSection = false;
    }

    // Skip clearly preferred experience
    if (
      preferredSection ||
      /\b(preferred|nice to have|bonus|a plus|desirable)\b/.test(
        statement
      )
    ) {
      continue;
    }

    const matches = [
      ...statement.matchAll(
        /\b(\d+)\s*(?:(?:-|to)\s*\d+)?\s*\+?\s*years?\s*(?:of\s+)?(?:[\w-]+\s+){0,5}?(?:experience|working|developing|building|programming|coding)\b/g
      ),
    ];

    for (const match of matches) {
      requiredYears.push(Number(match[1]));
    }
  }

  // Classify based on experience requirements
  if (requiredYears.length > 0) {
    const years = Math.max(...requiredYears);

    if (years >= 5) {
      return "senior";
    }

    if (years >= 3) {
      return "mid";
    }

    return "entry";
  }

  // Additional early-career indicators
  if (
    /\b(recent graduates encouraged|no prior experience required|no professional experience required|new graduates welcome|no experience required|entry[- ]level candidates|early[- ]career developers|recent graduates welcome|new grads welcome)\b/.test(
      normalizedDescription
    )
  ) {
    return "entry";
  }

  return "unspecified";
}

// Michigan cities
const michiganCities = [
  "grand rapids",
  "grand haven",
  "holland",
  "muskegon",
  "spring lake",
  "zeeland",
  "ann arbor",
  "detroit",
  "plymouth",
  "troy",
  "southfield",
  "farmington hills",
  "auburn hills",
  "novi",
  "royal oak",
  "lansing",
  "east lansing",
  "kalamazoo",
  "battle creek",
  "flint",
  "saginaw",
  "traverse city",
  "benton harbor",
  "st. joseph",
  "warren",
  "dearborn",
  "sterling heights",
  "livonia",
];

// Remote geographic eligibility
export function isEligibleRemoteLocation(job) {
  const location = (job.location || "").toLowerCase();

  // Locations that potentially include US applicants
  const eligibleRegions =
    /\b(united states|usa|us|u\.s\.?|worldwide|global|north america|americas|michigan)\b/;

  if (eligibleRegions.test(location)) {
    return true;
  }

  // International locations outside the US
  const internationalRegions =
    /\b(canada|united kingdom|uk|poland|czechia|czech republic|israel|germany|france|spain|india|australia|china|japan|taiwan|europe|emea|apac|asia|latin america|latam|south america)\b/;

  if (internationalRegions.test(location)) {
    return false;
  }

  // Retain ambiguous locations for manual review
  return true;
}
// Location filtering
// Location filtering
export function isRelevantLocation(job) {
  const location = (job.location || "").toLowerCase();
  const title = (job.title || "").toLowerCase();
  const company = (job.company || "").toLowerCase();
  const workplace = getWorkplaceType(job);

  const isMichigan =
    location.includes("michigan") ||
    /\bmi\b/.test(location) ||
    michiganCities.some((city) => location.trim() === city);

  const isRemote = workplace === "remote";

  // Speechify includes geographic information in job titles
  if (company === "speechify") {
    const isUSPosting =
      /\b(usa|united states|u\.s\.a\.)\b/.test(title);

    return isUSPosting && (isMichigan || isRemote);
  }

  // Check geographic eligibility for remote jobs
  if (isRemote) {
    return isEligibleRemoteLocation(job);
  }

  // Keep Michigan-based positions
  return isMichigan;
}


// Workplace classification
export function getWorkplaceType(job) {
  const location = (job.location || "").toLowerCase();
  const workplace = (job.workplaceType || "")
    .toLowerCase()
    .trim();

  // Prioritize employer-provided workplace type
  if (workplace === "hybrid") {
    return "hybrid";
  }

  if (workplace === "remote") {
    return "remote";
  }

  if (
    workplace === "on-site" ||
    workplace === "onsite" ||
    workplace === "on site"
  ) {
    return "onsite";
  }

  // Fall back to location information
  if (location.includes("hybrid")) {
    return "hybrid";
  }

  if (
    location.includes("remote") ||
    /\bhome[\s-]+based\b/.test(location)
  ) {
    return "remote";
  }

  if (
    location.includes("on-site") ||
    location.includes("onsite") ||
    location.includes("on site")
  ) {
    return "onsite";
  }

  return "unspecified";
}

export function deduplicateJobs(jobs) {
  const uniqueJobs = new Map();

  for (const job of jobs) {
    if (
      job.company === "Speechify" &&
      job.workplaceType === "remote"
    ) {
      const baseTitle = job.title
        .replace(/\s+[-–—]\s+[^,]+,\s*[A-Z]{2},\s*USA$/i, "")
        .trim();

      const key = `speechify-${baseTitle.toLowerCase()}`;

      const existing = uniqueJobs.get(key);

      const isMichigan = /,\s*MI,\s*USA$/i.test(job.title);

      if (!existing || isMichigan) {
        uniqueJobs.set(key, job);
      }
    } else {
      uniqueJobs.set(`${job.company}-${job.id}`, job);
    }
  }

  return [...uniqueJobs.values()];
}
