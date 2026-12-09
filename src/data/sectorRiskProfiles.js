// Sector risk profiles used by prioritiseRisks()
// Weight scale (1-3) for each NIST CSF 2.0 category:
//   2 = cross-sector baseline
//   3 = sector-specific evidence (a DBIR 2025 top pattern, actor or data type for the sector,
//       or an explicit duty in a sector-specific regulation)
//   1 = reserved for evidence of below-baseline relevance (no source found, so not used)
// Asset criticality (1-3):
//   3 = asset named by a sector-specific regime or the sector's most-breached data type
//   2 = asset protected by cross-sector law or a secondary breached data type
//   1 = supporting asset

export const SOURCES = {
  IBM24: {
    ref: 'IBM Security (2024) Cost of a Data Breach Report 2024. Armonk, NY: IBM.',
    url: 'https://www.ibm.com/reports/data-breach',
  },
  DBIR25: {
    ref: 'Verizon (2025) 2025 Data Breach Investigations Report: Executive Summary (industry highlights).',
    url: 'https://www.verizon.com/business/resources/reports/dbir/',
  },
  CSF2: {
    ref: 'NIST (2024) The NIST Cybersecurity Framework (CSF) 2.0. NIST CSWP 29.',
    url: 'https://doi.org/10.6028/NIST.CSWP.29',
  },
  UKGDPR: {
    ref: 'UK General Data Protection Regulation, Articles 9 (special category data), 32 (security) and 33 (72-hour breach notification).',
    url: 'https://www.legislation.gov.uk/eur/2016/679/contents',
  },
  NIS2: {
    ref: 'Directive (EU) 2022/2555 (NIS2), Article 21 (risk-management measures) and Article 23 (reporting).',
    url: 'https://eur-lex.europa.eu/eli/dir/2022/2555/oj',
  },
  DSPT: {
    ref: 'NHS England (2024) Data Security and Protection Toolkit, CAF-aligned from September 2024.',
    url: 'https://www.dsptoolkit.nhs.uk/',
  },
  HIPAA: {
    ref: 'HIPAA Security Rule, 45 CFR Part 164 Subpart C (including §164.308(a)(7) contingency plan).',
    url: 'https://www.ecfr.gov/current/title-45/subtitle-A/subchapter-C/part-164/subpart-C',
  },
  CHC24: {
    ref: 'Witty, A. (2024) Testimony to the US Senate Finance Committee on the Change Healthcare cyber attack, 1 May 2024.',
    url: 'https://www.finance.senate.gov/hearings/hacking-americas-health-care-assessing-the-change-healthcare-cyber-attack-and-whats-next',
  },
  DORA: {
    ref: 'Regulation (EU) 2022/2554 (DORA), Articles 5-6 (governance, ICT risk framework), 8-14 (identification, protection, detection, response, backup, learning), 24-27 (testing), 28-30 (ICT third-party risk).',
    url: 'https://eur-lex.europa.eu/eli/reg/2022/2554/oj',
  },
  RTS301: {
    ref: 'Commission Delegated Regulation (EU) 2025/301: initial notification of a major ICT incident within 4 hours of classification and 24 hours of awareness.',
    url: 'https://eur-lex.europa.eu/eli/reg_del/2025/301/oj',
  },
  FCA: {
    ref: 'FCA (2021) PS21/3 Building operational resilience: important business services and impact tolerances.',
    url: 'https://www.fca.org.uk/publications/policy-statements/ps21-3-building-operational-resilience',
  },
  PCIDSS: {
    ref: 'PCI Security Standards Council (2024) PCI DSS v4.0.1 (Requirements 3, 6, 10 and 11).',
    url: 'https://www.pcisecuritystandards.org/document_library/',
  },
  GAO18: {
    ref: 'GAO (2018) Data Protection: Actions Taken by Equifax and Federal Agencies in Response to the 2017 Breach. GAO-18-559.',
    url: 'https://www.gao.gov/products/gao-18-559',
  },
  OCC20: {
    ref: 'OCC (2020) OCC Assesses $80 Million Civil Money Penalty Against Capital One. News Release 2020-101.',
    url: 'https://www.occ.gov/news-issuances/news-releases/2020/nr-occ-2020-101.html',
  },
  MS25: {
    ref: 'Marks and Spencer Group plc (2025) Full Year Results for the 52 Weeks Ended 29 March 2025, 21 May 2025 (cyber incident impact c.£300m).',
    url: 'https://corporate.marksandspencer.com/media/press-releases/full-year-results-52-weeks-ended-29-march-2025',
  },
  SOC2: {
    ref: 'AICPA (2017, revised 2022) Trust Services Criteria, CC6 (logical access) and CC7 (system operations).',
    url: 'https://www.aicpa-cima.com/resources/download/2017-trust-services-criteria-with-revised-points-of-focus-2022',
  },
  TSA: {
    ref: 'Telecommunications (Security) Act 2021 and Electronic Communications (Security Measures) Regulations 2022 (SI 2022/933), in force 1 October 2022.',
    url: 'https://www.legislation.gov.uk/uksi/2022/933/contents',
  },
  TMO21: {
    ref: 'T-Mobile US, Inc. (2022) Form 8-K: agreement to settle the class action over the 2021 cyberattack ($350M), 22 July 2022.',
    url: 'https://www.sec.gov/Archives/edgar/data/1283699/000119312522200065/d790999d8k.htm',
  },
}

export const CSF_CATEGORIES = {
  'GV.OC': { fn: 'GV', name: 'Organizational Context' },
  'GV.RM': { fn: 'GV', name: 'Risk Management Strategy' },
  'GV.RR': { fn: 'GV', name: 'Roles, Responsibilities and Authorities' },
  'GV.PO': { fn: 'GV', name: 'Policy' },
  'GV.OV': { fn: 'GV', name: 'Oversight' },
  'GV.SC': { fn: 'GV', name: 'Cybersecurity Supply Chain Risk Management' },
  'ID.AM': { fn: 'ID', name: 'Asset Management' },
  'ID.RA': { fn: 'ID', name: 'Risk Assessment' },
  'ID.IM': { fn: 'ID', name: 'Improvement' },
  'PR.AA': { fn: 'PR', name: 'Identity Management, Authentication and Access Control' },
  'PR.AT': { fn: 'PR', name: 'Awareness and Training' },
  'PR.DS': { fn: 'PR', name: 'Data Security' },
  'PR.PS': { fn: 'PR', name: 'Platform Security' },
  'PR.IR': { fn: 'PR', name: 'Technology Infrastructure Resilience' },
  'DE.CM': { fn: 'DE', name: 'Continuous Monitoring' },
  'DE.AE': { fn: 'DE', name: 'Adverse Event Analysis' },
  'RS.MA': { fn: 'RS', name: 'Incident Management' },
  'RS.AN': { fn: 'RS', name: 'Incident Analysis' },
  'RS.CO': { fn: 'RS', name: 'Incident Response Reporting and Communication' },
  'RS.MI': { fn: 'RS', name: 'Incident Mitigation' },
  'RC.RP': { fn: 'RC', name: 'Incident Recovery Plan Execution' },
  'RC.CO': { fn: 'RC', name: 'Incident Recovery Communication' },
}

// CSF 2.0 category each question tests (ID3 sits under Identify in the tool; CSF 2.0 places supply chain in GV.SC)
export const QUESTION_CATEGORIES = {
  GV1: 'GV.PO', GV2: 'GV.RR', GV3: 'GV.OV', GV4: 'GV.RM',
  ID1: 'ID.AM', ID2: 'ID.RA', ID3: 'GV.SC', ID4: 'ID.RA',
  PR1: 'PR.AA', PR2: 'PR.DS', PR3: 'PR.AT', PR4: 'PR.PS',
  DE1: 'DE.CM', DE2: 'DE.AE', DE3: 'DE.AE', DE4: 'ID.IM',
  RS1: 'RS.MA', RS2: 'RS.CO', RS3: 'RS.MA', RS4: 'RS.AN',
  RC1: 'RC.RP', RC2: 'RC.RP', RC3: 'RC.RP', RC4: 'ID.IM',
}

// Categories that govern every asset; they take the sector's highest asset criticality
export const CROSS_CUTTING = ['GV.OC', 'GV.RM', 'GV.RR', 'GV.PO', 'GV.OV', 'ID.RA']

const w = (weight, why, ...source) => ({ weight, why, source })

const BASELINE_WHY = 'cross-sector baseline: System Intrusion is the top breach pattern in every sector covered, and UK GDPR Art 32 requires appropriate security everywhere'

function withBaseline(overrides) {
  const out = {}
  for (const code of Object.keys(CSF_CATEGORIES)) {
    out[code] = overrides[code] || w(2, BASELINE_WHY, 'DBIR25', 'UKGDPR', 'CSF2')
  }
  return out
}

export const SECTOR_RISK_PROFILES = {
  Healthcare: {
    evidence: {
      breachCostUSDm: 9.77,
      dbirIndustry: 'Healthcare (NAICS 62)',
      topPatterns: 'System Intrusion, Everything Else, Miscellaneous Errors (74% of breaches)',
      dataCompromised: 'Medical 45%, Personal 40%, Internal 32%',
      actors: 'External 67%, Internal 30%',
      source: ['IBM24', 'DBIR25'],
    },
    assets: [
      {
        id: 'patient_records', name: 'electronic patient records', criticality: 3,
        protectedBy: ['PR.DS', 'PR.AA', 'PR.AT', 'ID.AM', 'DE.CM', 'DE.AE', 'RS.CO'],
        why: 'medical data is compromised in 45% of healthcare breaches and is special category data under UK GDPR Art 9',
        source: ['DBIR25', 'UKGDPR'],
      },
      {
        id: 'clinical_services', name: 'clinical and care-delivery systems', criticality: 3,
        protectedBy: ['RC.RP', 'RC.CO', 'RS.MA', 'RS.MI', 'RS.AN', 'PR.PS', 'PR.IR', 'ID.IM'],
        why: 'ransomware-led System Intrusion is the top healthcare pattern and stops care delivery; NHS bodies must assure these systems through the CAF-aligned DSPT',
        source: ['DBIR25', 'DSPT', 'CHC24'],
      },
      {
        id: 'supplier_links', name: 'supplier and partner connections (claims, pharmacy, labs)', criticality: 2,
        protectedBy: ['GV.SC'],
        why: 'the 2024 Change Healthcare attack on one supplier disrupted claims and pharmacy services nationally',
        source: ['CHC24'],
      },
    ],
    categoryWeights: withBaseline({
      'PR.DS': w(3, 'medical (45%) and personal (40%) data are the most compromised data types, health data is special category data, and healthcare has the highest breach cost ($9.77M)', 'DBIR25', 'UKGDPR', 'IBM24'),
      'PR.AT': w(3, 'Miscellaneous Errors such as misdelivery is a top-three healthcare breach pattern', 'DBIR25'),
      'PR.AA': w(3, 'internal actors cause 30% of healthcare breaches, the highest share of the sectors covered, and Change Healthcare was entered with stolen credentials on a portal without MFA', 'DBIR25', 'CHC24'),
      'GV.SC': w(3, 'one supplier compromise (Change Healthcare) disrupted care nationally, and NIS2 Art 21 and the CAF-aligned DSPT require supply-chain security', 'CHC24', 'NIS2', 'DSPT'),
      'RC.RP': w(3, 'ransomware-led System Intrusion is the top healthcare pattern, and NIS2 Art 21 and the HIPAA contingency-plan rule require continuity and backup arrangements', 'DBIR25', 'NIS2', 'HIPAA'),
    }),
    regulations: [
      { id: 'UKGDPR', name: 'UK GDPR (special category health data)', scope: 'All organisations processing patient data', source: ['UKGDPR'] },
      { id: 'DSPT', name: 'NHS Data Security and Protection Toolkit (CAF-aligned)', scope: 'Organisations with access to NHS patient data and systems', source: ['DSPT'] },
      { id: 'NIS2', name: 'NIS2 Directive (EU) 2022/2555', scope: 'EU healthcare providers above size thresholds', source: ['NIS2'] },
      { id: 'HIPAA', name: 'HIPAA Security Rule', scope: 'US covered entities and business associates', source: ['HIPAA'] },
    ],
  },

  Finance: {
    evidence: {
      breachCostUSDm: 6.08,
      dbirIndustry: 'Financial and Insurance (NAICS 52)',
      topPatterns: 'System Intrusion, Social Engineering, Basic Web Application Attacks (74% of breaches)',
      dataCompromised: 'Personal 54%, Other 44%, Internal 35%, Credentials 22%',
      actors: 'External 78%, Internal 22%',
      source: ['IBM24', 'DBIR25'],
    },
    assets: [
      {
        id: 'payment_services', name: 'payment and transaction systems', criticality: 3,
        protectedBy: ['RC.RP', 'RC.CO', 'RS.MA', 'RS.MI', 'RS.AN', 'RS.CO', 'PR.PS', 'PR.IR', 'DE.CM', 'DE.AE', 'ID.AM', 'ID.IM'],
        why: 'payments are critical or important functions under DORA and important business services under FCA PS21/3',
        source: ['DORA', 'FCA'],
      },
      {
        id: 'customer_data', name: 'customer personal, account and card data', criticality: 3,
        protectedBy: ['PR.DS', 'PR.AA', 'DE.CM'],
        why: 'personal data is compromised in 54% of finance breaches and cardholder data falls under PCI DSS',
        source: ['DBIR25', 'PCIDSS'],
      },
      {
        id: 'credentials', name: 'customer and staff credentials', criticality: 2,
        protectedBy: ['PR.AA', 'PR.AT'],
        why: 'credentials are compromised in 22% of finance breaches',
        source: ['DBIR25'],
      },
      {
        id: 'ict_providers', name: 'critical ICT third-party providers (cloud, core banking, processors)', criticality: 3,
        protectedBy: ['GV.SC'],
        why: 'DORA Chapter V regulates ICT third-party risk, and Capital One was fined for weak risk controls over its cloud migration',
        source: ['DORA', 'OCC20'],
      },
    ],
    categoryWeights: withBaseline({
      'GV.RM': w(3, 'DORA Art 6 requires a documented ICT risk management framework', 'DORA'),
      'GV.OV': w(3, 'DORA Art 5 makes the management body ultimately responsible for ICT risk, and FCA PS21/3 requires board-approved impact tolerances', 'DORA', 'FCA'),
      'GV.SC': w(3, 'DORA Arts 28-30 regulate ICT third-party risk, and Capital One was penalised for cloud risk-management failures', 'DORA', 'OCC20'),
      'ID.AM': w(3, 'DORA Art 8 requires identification and mapping of ICT assets supporting critical functions', 'DORA'),
      'ID.IM': w(3, 'DORA Arts 24-27 require resilience testing, including threat-led penetration testing for significant firms', 'DORA'),
      'PR.AA': w(3, 'Social Engineering and Basic Web Application Attacks, which mostly use stolen credentials, are top-three finance patterns', 'DBIR25'),
      'PR.AT': w(3, 'Social Engineering is a top-three finance breach pattern', 'DBIR25'),
      'PR.DS': w(3, 'personal data is compromised in 54% of finance breaches and banks holding card data must meet PCI DSS', 'DBIR25', 'PCIDSS'),
      'PR.PS': w(3, 'Basic Web Application Attacks are a top-three finance pattern, Equifax was breached through an unpatched web application, and DORA Art 9 requires protection and prevention controls', 'DBIR25', 'GAO18', 'DORA'),
      'DE.CM': w(3, 'DORA Art 10 requires mechanisms to promptly detect anomalous activity', 'DORA'),
      'RS.CO': w(3, 'DORA requires initial notification of a major ICT incident within 4 hours of classification', 'DORA', 'RTS301'),
      'RC.RP': w(3, 'DORA Arts 11-12 require ICT business continuity and backup policies, and FCA PS21/3 requires staying within impact tolerances', 'DORA', 'FCA'),
    }),
    regulations: [
      { id: 'DORA', name: 'DORA Regulation (EU) 2022/2554', scope: 'EU financial entities, applies from 17 January 2025', source: ['DORA', 'RTS301'] },
      { id: 'FCA', name: 'FCA PS21/3 Operational Resilience', scope: 'UK banks, insurers and FCA-regulated firms', source: ['FCA'] },
      { id: 'PCIDSS', name: 'PCI DSS v4.0.1', scope: 'Entities that store, process or transmit cardholder data', source: ['PCIDSS'] },
      { id: 'UKGDPR', name: 'UK GDPR', scope: 'All organisations processing customer personal data', source: ['UKGDPR'] },
    ],
  },

  Retail: {
    evidence: {
      breachCostUSDm: 3.48,
      dbirIndustry: 'Retail (NAICS 44-45)',
      topPatterns: 'System Intrusion, Social Engineering, Basic Web Application Attacks (93% of breaches)',
      dataCompromised: 'Internal 65%, Other 30%, Credentials 26%, Payment card 12%',
      actors: 'External 96%, Internal 3%',
      source: ['IBM24', 'DBIR25'],
    },
    assets: [
      {
        id: 'payment_card', name: 'payment card data at tills and online checkout', criticality: 3,
        protectedBy: ['PR.DS', 'PR.PS', 'DE.CM', 'DE.AE', 'ID.AM'],
        why: 'PCI DSS applies to every merchant that stores, processes or transmits cardholder data',
        source: ['PCIDSS', 'DBIR25'],
      },
      {
        id: 'trading_ops', name: 'e-commerce platform and store trading', criticality: 3,
        protectedBy: ['RC.RP', 'RC.CO', 'RS.MA', 'RS.MI', 'RS.AN', 'RS.CO', 'PR.IR', 'ID.IM'],
        why: 'the 2025 Marks & Spencer incident halted online orders, with an estimated £300M hit to operating profit',
        source: ['MS25'],
      },
      {
        id: 'customer_accounts', name: 'customer accounts and loyalty data', criticality: 2,
        protectedBy: ['PR.AA', 'PR.AT', 'PR.DS'],
        why: 'credentials are compromised in 26% of retail breaches and customer data is covered by UK GDPR',
        source: ['DBIR25', 'UKGDPR'],
      },
      {
        id: 'suppliers', name: 'suppliers and outsourced IT services', criticality: 2,
        protectedBy: ['GV.SC'],
        why: 'third-party involvement in breaches doubled to 30% across all sectors',
        source: ['DBIR25'],
      },
    ],
    categoryWeights: withBaseline({
      'PR.AA': w(3, 'Social Engineering and Basic Web Application Attacks are top-three retail patterns and credentials are compromised in 26% of breaches', 'DBIR25'),
      'PR.AT': w(3, 'Social Engineering is a top-three retail breach pattern', 'DBIR25'),
      'PR.DS': w(3, 'PCI DSS Requirement 3 requires protection of stored account data', 'PCIDSS'),
      'PR.PS': w(3, 'Basic Web Application Attacks on e-commerce sites are a top-three retail pattern, and PCI DSS Requirement 6 requires secure systems and software', 'DBIR25', 'PCIDSS'),
      'DE.CM': w(3, 'PCI DSS Requirements 10 and 11 require logging, monitoring and regular security testing', 'PCIDSS'),
      'RC.RP': w(3, 'the 2025 Marks & Spencer incident showed that slow recovery of online trading costs hundreds of millions', 'MS25'),
    }),
    regulations: [
      { id: 'PCIDSS', name: 'PCI DSS v4.0.1', scope: 'All merchants accepting card payments', source: ['PCIDSS'] },
      { id: 'UKGDPR', name: 'UK GDPR', scope: 'All organisations processing customer personal data', source: ['UKGDPR'] },
    ],
  },

  Technology: {
    evidence: {
      breachCostUSDm: 5.45,
      dbirIndustry: 'Information (NAICS 51)',
      topPatterns: 'System Intrusion, Basic Web Application Attacks, Social Engineering (82% of breaches)',
      dataCompromised: 'Other 62%, Internal 51%, Personal 37%, Secrets 27%',
      actors: 'External 83%, Internal 17%',
      source: ['IBM24', 'DBIR25'],
    },
    assets: [
      {
        id: 'customer_platforms', name: 'customer data held in your products and cloud services', criticality: 3,
        protectedBy: ['PR.DS', 'PR.AA', 'DE.CM', 'DE.AE', 'RS.CO'],
        why: 'processors of customer data carry UK GDPR Art 28 and SOC 2 obligations, and personal data is compromised in 37% of breaches in this sector',
        source: ['UKGDPR', 'SOC2', 'DBIR25'],
      },
      {
        id: 'source_secrets', name: 'source code, API keys and other secrets', criticality: 3,
        protectedBy: ['PR.AA', 'PR.AT', 'PR.DS', 'ID.AM'],
        why: 'secrets are compromised in 27% of breaches in the Information sector',
        source: ['DBIR25'],
      },
      {
        id: 'production_services', name: 'production infrastructure and service availability', criticality: 2,
        protectedBy: ['PR.PS', 'PR.IR', 'RC.RP', 'RC.CO', 'RS.MA', 'RS.MI', 'RS.AN', 'ID.IM'],
        why: 'SOC 2 system-operations criteria require monitoring and recovery of production systems',
        source: ['SOC2'],
      },
      {
        id: 'software_supply_chain', name: 'software supply chain (dependencies, build pipeline, vendors)', criticality: 3,
        protectedBy: ['GV.SC'],
        why: 'third-party involvement in breaches doubled to 30%, and NIS2 Art 21 requires supply-chain security',
        source: ['DBIR25', 'NIS2'],
      },
    ],
    categoryWeights: withBaseline({
      'PR.AA': w(3, 'Basic Web Application Attacks and Social Engineering are top-three patterns, and secrets are compromised in 27% of breaches', 'DBIR25'),
      'PR.AT': w(3, 'Social Engineering is a top-three breach pattern in the Information sector', 'DBIR25'),
      'PR.DS': w(3, 'secrets (27%) and personal data (37%) are frequently compromised, and SOC 2 and UK GDPR Art 28 bind processors', 'DBIR25', 'SOC2', 'UKGDPR'),
      'PR.PS': w(3, 'Basic Web Application Attacks are a top-three pattern and vulnerability exploitation rose to 20% of breaches', 'DBIR25'),
      'GV.SC': w(3, 'third-party involvement in breaches doubled to 30%, and NIS2 Art 21 requires supply-chain security', 'DBIR25', 'NIS2'),
      'DE.CM': w(3, 'SOC 2 criterion CC7 requires monitoring of system components for anomalies', 'SOC2'),
    }),
    regulations: [
      { id: 'UKGDPR', name: 'UK GDPR (controller and processor duties)', scope: 'All organisations processing personal data', source: ['UKGDPR'] },
      { id: 'SOC2', name: 'SOC 2 (AICPA Trust Services Criteria)', scope: 'Service organisations reporting to customers', source: ['SOC2'] },
      { id: 'NIS2', name: 'NIS2 Directive (EU) 2022/2555', scope: 'EU digital providers and ICT service management above size thresholds', source: ['NIS2'] },
    ],
  },

  Telecommunications: {
    evidence: {
      breachCostUSDm: 4.09,
      dbirIndustry: 'Information (NAICS 51)',
      topPatterns: 'System Intrusion, Basic Web Application Attacks, Social Engineering (82% of breaches)',
      dataCompromised: 'Other 62%, Internal 51%, Personal 37%, Secrets 27%',
      actors: 'External 83%, Internal 17%',
      source: ['IBM24', 'DBIR25'],
    },
    assets: [
      {
        id: 'network_core', name: 'core network and service availability', criticality: 3,
        protectedBy: ['PR.PS', 'PR.IR', 'DE.CM', 'DE.AE', 'RC.RP', 'RC.CO', 'RS.MA', 'RS.MI', 'RS.AN', 'RS.CO', 'ID.AM', 'ID.IM'],
        why: 'the Telecommunications (Security) Act 2021 places legal security duties on public network providers, enforced by Ofcom',
        source: ['TSA', 'NIS2'],
      },
      {
        id: 'subscriber_data', name: 'subscriber personal data and call records', criticality: 3,
        protectedBy: ['PR.DS', 'PR.AA'],
        why: 'the 2021 T-Mobile US breach affected more than 76 million US residents and led to a $350M settlement',
        source: ['TMO21', 'UKGDPR'],
      },
      {
        id: 'customer_identity', name: 'customer account identity (SIM swap and number porting)', criticality: 2,
        protectedBy: ['PR.AA', 'PR.AT'],
        why: 'Social Engineering is a top-three pattern in the Information sector and targets account takeover',
        source: ['DBIR25'],
      },
      {
        id: 'network_suppliers', name: 'network equipment and managed-service suppliers', criticality: 3,
        protectedBy: ['GV.SC'],
        why: 'the 2022 Security Measures Regulations set supplier security duties for public telecoms providers',
        source: ['TSA'],
      },
    ],
    categoryWeights: withBaseline({
      'PR.PS': w(3, 'the 2022 Security Measures Regulations set duties for network design and protection, and Basic Web Application Attacks are a top-three pattern', 'TSA', 'DBIR25'),
      'DE.CM': w(3, 'the 2022 Security Measures Regulations require monitoring and analysis of network activity', 'TSA'),
      'GV.SC': w(3, 'the 2022 Security Measures Regulations set supplier security duties for public telecoms providers', 'TSA'),
      'PR.AA': w(3, 'Social Engineering and stolen credentials drive account takeover and SIM swapping, and Basic Web Application Attacks are a top-three pattern', 'DBIR25'),
      'PR.DS': w(3, 'the 2021 T-Mobile US breach affected more than 76 million US residents and led to a $350M settlement', 'TMO21', 'UKGDPR'),
      'RS.CO': w(3, 'the Telecommunications (Security) Act 2021 requires providers to report security compromises to Ofcom', 'TSA'),
      'RC.RP': w(3, 'NIS2 Art 21 requires business continuity for digital infrastructure, and the 2021 Act covers availability of public networks', 'NIS2', 'TSA'),
    }),
    regulations: [
      { id: 'TSA', name: 'Telecommunications (Security) Act 2021 and 2022 Security Measures Regulations', scope: 'UK public telecoms providers (Ofcom)', source: ['TSA'] },
      { id: 'NIS2', name: 'NIS2 Directive (EU) 2022/2555', scope: 'EU electronic communications providers', source: ['NIS2'] },
      { id: 'UKGDPR', name: 'UK GDPR', scope: 'All organisations processing subscriber personal data', source: ['UKGDPR'] },
    ],
  },
}

// Function weight = highest category weight within the function
export function getFunctionWeights(sector) {
  const profile = SECTOR_RISK_PROFILES[sector]
  if (!profile) return {}
  const out = {}
  for (const [code, meta] of Object.entries(CSF_CATEGORIES)) {
    const cw = profile.categoryWeights[code]
    const cur = out[meta.fn]
    if (!cur || cw.weight > cur.weight) {
      out[meta.fn] = { weight: cw.weight, setBy: [code], source: [...cw.source] }
    } else if (cw.weight === cur.weight) {
      cur.setBy.push(code)
      for (const s of cw.source) if (!cur.source.includes(s)) cur.source.push(s)
    }
  }
  return out
}

export function sourcesFor(sector) {
  const profile = SECTOR_RISK_PROFILES[sector]
  if (!profile) return []
  const keys = new Set(profile.evidence.source)
  for (const a of profile.assets) a.source.forEach(k => keys.add(k))
  for (const c of Object.values(profile.categoryWeights)) c.source.forEach(k => keys.add(k))
  for (const r of profile.regulations) r.source.forEach(k => keys.add(k))
  return [...keys].map(k => ({ key: k, ...SOURCES[k] })).sort((a, b) => a.ref.localeCompare(b.ref))
}
