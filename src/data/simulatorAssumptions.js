// Default assumptions for the breach cost simulator. Money is in US$ millions, as in the sources.
// Each value is either sourced or labelled as an assumption; all can be changed in the app.

export const SIM_SOURCES = {
  SOPHOS24: {
    short: 'Sophos (2024) The State of Ransomware 2024',
    ref: 'Sophos (2024) The State of Ransomware 2024. Survey of 5,000 IT/cybersecurity leaders, organisations with 100-5,000 employees.',
    url: 'https://www.sophos.com/en-us/content/state-of-ransomware-2024',
  },
  SOPHOSHC24: {
    short: 'Sophos (2024) The State of Ransomware in Healthcare 2024',
    ref: 'Sophos (2024) The State of Ransomware in Healthcare 2024. 402 healthcare respondents, organisations with 100-5,000 employees.',
    url: 'https://www.sophos.com/en-us/blog/the-state-of-ransomware-in-healthcare-2024',
  },
  IBM24: {
    short: 'IBM Security (2024) Cost of a Data Breach Report 2024',
    ref: 'IBM Security (2024) Cost of a Data Breach Report 2024 (breaches of 2,100-113,000 records; mega breaches reported separately).',
    url: 'https://www.ibm.com/reports/data-breach',
  },
  CSBS25: {
    short: 'DSIT (2025) Cyber Security Breaches Survey 2025',
    ref: 'DSIT (2025) Cyber Security Breaches Survey 2025. UK official statistics.',
    url: 'https://www.gov.uk/government/statistics/cyber-security-breaches-survey-2025/cyber-security-breaches-survey-2025',
  },
  ASSUMPTION: {
    short: 'Design assumption',
    ref: 'Design assumption for this tool: no published estimate was found. Change it in the simulator if you have better data.',
    url: null,
  },
}

export const SCENARIOS = {
  ransomware: {
    label: 'Ransomware attack',
    likelihoodFunctions: ['ID', 'PR', 'DE'],
    impactFunctions: ['DE', 'RS', 'RC'],
    note: 'Cost excludes any ransom paid.',
  },
  dataBreach: {
    label: 'Data breach',
    likelihoodFunctions: ['ID', 'PR'],
    impactFunctions: ['PR', 'DE', 'RS'],
    note: 'Cost covers detection, notification, response and lost business.',
  },
}

// Cost of one incident for a typical (Tier 2) organisation
export const BASE_COST_USDM = {
  ransomware: {
    Healthcare: { value: 2.57, source: 'SOPHOSHC24', basis: 'mean recovery cost in healthcare, excluding ransom' },
    default: { value: 2.73, source: 'SOPHOS24', basis: 'mean recovery cost across sectors, excluding ransom' },
  },
  dataBreach: {
    Healthcare: { value: 9.77, source: 'IBM24', basis: 'average healthcare breach cost' },
    Finance: { value: 6.08, source: 'IBM24', basis: 'average financial-sector breach cost' },
    Technology: { value: 5.45, source: 'IBM24', basis: 'average technology breach cost' },
    Telecommunications: { value: 4.09, source: 'IBM24', basis: 'average communications breach cost' },
    Retail: { value: 3.48, source: 'IBM24', basis: 'average retail breach cost' },
    default: { value: 4.88, source: 'IBM24', basis: 'global average breach cost' },
  },
}

// Annual likelihood of the incident for a typical (Tier 2) organisation; null = no reliable published rate
export const BASE_LIKELIHOOD = {
  ransomware: {
    Healthcare: { value: 0.67, source: 'SOPHOSHC24', basis: 'healthcare organisations hit by ransomware in the last year' },
    default: { value: 0.59, source: 'SOPHOS24', basis: 'organisations hit by ransomware in the last year' },
    small: { value: 0.01, source: 'CSBS25', basis: 'UK businesses reporting a ransomware crime (mostly micro and small firms)' },
  },
  dataBreach: {
    default: { value: null, source: 'ASSUMPTION', basis: 'no reliable published annual rate for breaches of this size; enter your own' },
  },
}

export const UK_SURVEY_RANSOMWARE_RATE = 0.01

// Organisation size: the profile's three bands
export const SIZE_FACTORS = {
  'Small (under 50 employees)': {
    value: 0.68, source: 'IBM24', basis: 'IBM 2024: organisations under 500 employees averaged $3.31M against $4.88M overall',
    warning: 'Organisations under 50 employees are below the survey ranges; treat these figures as very rough.',
  },
  'Medium (50 to 250 employees)': {
    value: 0.68, source: 'IBM24', basis: 'IBM 2024: organisations under 500 employees averaged $3.31M against $4.88M overall',
  },
  'Large (over 250 employees)': { value: 1.0, source: 'IBM24', basis: 'the survey averages are dominated by larger organisations' },
}

// Size factor applies to data breaches; the Sophos ransomware surveys already cover 100-5,000 employees
export const RANSOMWARE_SIZE_FROM_SURVEY = true

export const SCALE_FACTORS = {
  typical: { value: 1, label: 'Typical (2,100 to 113,000 records)', source: 'IBM24', basis: 'range of breaches in the IBM sample' },
  mega: { value: 9, label: 'Mega breach (1 to 10 million records)', source: 'IBM24', basis: 'IBM 2024: 1M-10M record breaches cost nearly 9 times the $4.88M average' },
}

// Cost multiplier by tier for the scenario's impact functions. Tier 1 to Tier 4 spans about 18%,
// the gap IBM 2024 found between weak and strong practice: training $5.10M vs $4.15M,
// attacker-disclosed vs internally detected $5.53M vs $4.55M, ransomware without vs with law enforcement $5.37M vs $4.38M.
export const IMPACT_BY_TIER = {
  values: { 1: 1.09, 2: 1.0, 3: 0.95, 4: 0.9 },
  source: 'IBM24',
  basis: 'calibrated so Tier 4 costs about 18% less than Tier 1, matching IBM 2024 paired comparisons',
}

// Likelihood multiplier by tier for the scenario's likelihood functions
export const LIKELIHOOD_BY_TIER = {
  values: { 1: 1.3, 2: 1.0, 3: 0.75, 4: 0.55 },
  source: 'ASSUMPTION',
  basis: 'direction supported by Sophos 2024 (exploited vulnerabilities 32% and compromised credentials 29% of ransomware root causes), size assumed',
}

export const RANGE = {
  low: 0.5,
  high: 2.0,
  source: 'ASSUMPTION',
  basis: 'plausible range around the central estimate, in the style of FAIR minimum and maximum values',
}

export const MAX_LIKELIHOOD = 0.95
