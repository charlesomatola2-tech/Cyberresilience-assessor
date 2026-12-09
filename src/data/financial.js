// Sector-Specific Financial Resilience Data
// Breach costs: IBM (2024) Figure 3, cost by industry (Telecommunications uses the Communications figure).
// Detection time: IBM (2024) global mean time to identify (194 days); IBM does not publish it by industry.
// Sources:
//   IBM Security (2024) Cost of a Data Breach Report 2024. Armonk: IBM Corporation.
//   Verizon (2025) Data Breach Investigations Report 2025. Basking Ridge: Verizon Business.
//   ENISA (2024) ENISA Threat Landscape 2024. Athens: European Union Agency for Cybersecurity.

export const FINANCIAL_DATA = {
  Finance: {
    avgBreachCost: '$6.08M',
    avgBreachCostRaw: 6.08,
    avgDetectionDays: 194,
    regulatoryFineRange: '$1M to $575M',
    commonAttackVectors: 'Phishing, credential theft, business email compromise',
    typicalRecoveryTime: '6 to 24 months',
    notableIncidents: [
      { id: 'equifax-2017', org: 'Equifax',     year: 2017, cost: '$1.4B',  impact: 'Data on 147M customers exposed', score: 8,  tier: 'Partial', tiers: { GV: 1, ID: 1, PR: 1, DE: 1, RS: 2, RC: 2 } },
      { id: 'capital-one-2019', org: 'Capital One', year: 2019, cost: '$190M',  impact: 'Cloud misconfiguration, 106M records', score: 12, tier: 'Risk Informed', tiers: { GV: 2, ID: 2, PR: 1, DE: 2, RS: 2, RC: 3 } },
    ],
    sources: [
      'IBM Security Cost of a Data Breach Report (2024)',
      'Verizon DBIR (2025)',
      'FTC and SEC enforcement records',
    ],
  },

  Healthcare: {
    avgBreachCost: '$9.77M',
    avgBreachCostRaw: 9.77,
    avgDetectionDays: 194,
    regulatoryFineRange: '$100K to $16M (HIPAA penalties)',
    commonAttackVectors: 'Ransomware, third-party compromise, social engineering',
    typicalRecoveryTime: '9 to 36 months',
    notableIncidents: [
      { id: 'change-healthcare-2024', org: 'Change Healthcare', year: 2024, cost: '$2.45B+', impact: 'Ransomware, disrupted US healthcare billing', score: 7,  tier: 'Partial', tiers: { GV: 1, ID: 1, PR: 1, DE: 1, RS: 1, RC: 2 } },
    ],
    sources: [
      'IBM Security Cost of a Data Breach Report (2024) — Healthcare highest cost for 14 consecutive years',
      'Verizon DBIR (2025)',
      'HHS Office for Civil Rights enforcement records',
    ],
  },

  Retail: {
    avgBreachCost: '$3.48M',
    avgBreachCostRaw: 3.48,
    avgDetectionDays: 194,
    regulatoryFineRange: '$50K to $18.5M',
    commonAttackVectors: 'Web application attacks, POS malware, phishing',
    typicalRecoveryTime: '4 to 18 months',
    notableIncidents: [
      { id: 'marks-spencer-2025', org: 'Marks & Spencer', year: 2025, cost: 'Est. £300M', impact: 'Cyber incident disrupting online operations', score: 11, tier: 'Risk Informed', tiers: { GV: 2, ID: 2, PR: 2, DE: 1, RS: 2, RC: 2 } },
    ],
    sources: [
      'IBM Security Cost of a Data Breach Report (2024)',
      'Verizon DBIR (2025)',
      'ICO enforcement records (UK)',
    ],
  },

  Technology: {
    avgBreachCost: '$5.45M',
    avgBreachCostRaw: 5.45,
    avgDetectionDays: 194,
    regulatoryFineRange: '$100K to $1.3B',
    commonAttackVectors: 'Social engineering, supply chain attacks, credential theft',
    typicalRecoveryTime: '6 to 24 months',
    notableIncidents: [],
    sources: [
      'IBM Security Cost of a Data Breach Report (2024)',
      'Verizon DBIR (2025)',
      'ENISA Threat Landscape (2024)',
    ],
  },

  Telecommunications: {
    avgBreachCost: '$4.09M',
    avgBreachCostRaw: 4.09,
    avgDetectionDays: 194,
    regulatoryFineRange: '$500K to $200M',
    commonAttackVectors: 'SIM swapping, insider threats, supply chain compromise',
    typicalRecoveryTime: '6 to 18 months',
    notableIncidents: [
      { id: 't-mobile-2021', org: 'T-Mobile US', year: 2021, cost: '$350M', impact: 'Class action settlement, 76M records breached', score: 8,  tier: 'Partial', tiers: { GV: 1, ID: 1, PR: 1, DE: 1, RS: 2, RC: 2 } },
    ],
    sources: [
      'IBM Security Cost of a Data Breach Report (2024)',
      'Verizon DBIR (2025)',
      'FCC enforcement records',
    ],
  },
}

// Global benchmark figures (IBM Security, 2024)
export const GLOBAL_BENCHMARKS = {
  avgGlobalBreachCost: '$4.88M',
  avgDetectionTime: '194 days',
  avgContainmentTime: '64 days',
  avgTotalLifecycle: '258 days',
  aiAutomationSaving: '$2.22M',
  year: 2024,
  source: 'IBM Security Cost of a Data Breach Report (2024)',
}
