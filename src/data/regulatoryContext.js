// Regulatory & Compliance Context Data
// Maps NIST CSF 2.0 functions to sector-specific standards and requirements
//
// SCOPE:  Financial Services, Healthcare, Retail, Technology, Telecommunications
// OUT OF SCOPE (roadmap): Defence (CMMC), Energy/OT (IEC 62443)
//
// Sources:
//   NIST (2024) Cybersecurity Framework 2.0. Gaithersburg: NIST.
//   ISO/IEC 27001:2022. Geneva: International Organization for Standardization.
//   DORA Regulation (EU) 2022/2554. Official Journal of the European Union.
//   NIS2 Directive (EU) 2022/2555. Official Journal of the European Union.
//   NCSC (2021) Cyber Assessment Framework v3.1. London: NCSC.
//   PCI Security Standards Council (2022) PCI-DSS v4.0. Wakefield: PCI SSC.
//   FCA (2021) PS21/3 Operational Resilience. London: FCA.
//   HIPAA Security Rule, 45 CFR Part 164.
//   SOC 2 Trust Services Criteria (TSC). AICPA, 2017 (updated 2022).
//   UK GDPR, Data Protection Act 2018.

export const REGULATORY_MAP = {

  Finance: {
    standards: [
      {
        id: 'DORA',
        name: 'DORA (Digital Operational Resilience Act)',
        badge: 'EU Mandatory',
        badgeColor: '#dc2626',
        description: 'EU Regulation 2022/2554 on ICT risk management for financial entities. In force from January 2025, it requires financial entities to manage ICT risk, test digital resilience, and report major ICT-related incidents.',
        scope: 'EU-regulated financial entities: banks, investment firms, insurers, payment institutions, crypto-asset service providers.',
        functions: {
          GV: 'Art. 5-6: Governance arrangements; ICT risk management framework; board accountability and documented ICT strategy.',
          ID: 'Art. 8: Identification of ICT assets and third-party dependencies; Art. 11: Business continuity planning and impact assessment.',
          PR: 'Art. 9: Protection and prevention controls; Art. 10: Detection of anomalous activities; encryption and access management.',
          DE: 'Art. 10: Detection of anomalous ICT activities; logging and monitoring of all transactions.',
          RS: 'Art. 17-20: ICT-related incident classification, management, reporting. Major incidents: notify competent authority within 4 hours of classification.',
          RC: 'Art. 11-12: Recovery plans; backup policies; restoration of ICT systems and data within agreed recovery time objectives.',
        },
      },
      {
        id: 'FCA',
        name: 'FCA Operational Resilience (PS21/3)',
        badge: 'UK Mandatory',
        badgeColor: '#b45309',
        description: 'FCA Policy Statement PS21/3 requires UK-regulated financial firms to identify important business services, set impact tolerances, and prove they can remain within those tolerances by 31 March 2025.',
        scope: 'FCA-authorised firms in the UK: banks, insurers, investment firms, payment service providers.',
        functions: {
          GV: 'Board-level accountability for operational resilience; designation of important business services and ownership by named senior manager.',
          ID: 'Mapping and documenting all people, processes, technology, facilities and third parties underpinning each important business service.',
          PR: 'Setting and remaining within impact tolerances for each important business service during disruption scenarios.',
          DE: 'Scenario testing to identify vulnerabilities; annual self-assessment of resilience posture submitted to FCA.',
          RS: 'Response plans tested against impact tolerances; evidence that disruption can be kept within defined bounds.',
          RC: 'Lessons-learned process after disruption; continuous improvement of resilience strategies post-incident.',
        },
      },
      {
        id: 'PCIDSS',
        name: 'PCI-DSS v4.0',
        badge: 'Industry Mandatory',
        badgeColor: '#6d28d9',
        description: 'Payment Card Industry Data Security Standard version 4.0 (March 2022). Mandatory for all entities that store, process or transmit payment card data.',
        scope: 'Any financial institution accepting, processing or transmitting payment card data.',
        functions: {
          GV: 'Req. 12: Support information security with organisational policies, documented roles and responsibilities, and security awareness programme.',
          ID: 'Req. 12.3: Targeted risk analysis for each requirement. Req. 9: Physical access controls protecting cardholder data environments.',
          PR: 'Req. 1-8: Secure network configuration; protect cardholder data at rest and in transit; vulnerability management; strong access controls.',
          DE: 'Req. 10: Audit logs for all access to system components. Req. 11: Penetration testing, intrusion detection/prevention systems.',
          RS: 'Req. 12.10: Documented incident response plan; tested at least once per year; immediate response capability.',
          RC: 'Req. 12.10.5: Defined escalation and restoration procedures. Evidence of recovery testing and lessons-learned integration.',
        },
      },
      {
        id: 'ISO27001',
        name: 'ISO/IEC 27001:2022',
        badge: 'Best Practice',
        badgeColor: '#0891b2',
        description: 'International standard specifying requirements for an information security management system (ISMS). Third-party certification demonstrates a systematic approach to managing information security risk.',
        scope: 'Financial organisations of all sizes seeking certification or demonstrating security governance to clients and regulators.',
        functions: {
          GV: 'Clause 5 - Leadership and commitment; 6.1 - Information security risk treatment; 9 - Performance evaluation and management review.',
          ID: 'Annex A.5 - Organisational controls including asset management and information classification.',
          PR: 'Annex A.8 - Technology controls: access management, cryptography, network security. A.6 - People controls.',
          DE: 'Clause 9.1 - Monitoring and measurement; Annex A.8.16 - Monitoring activities; A.8.15 - Logging.',
          RS: 'Annex A.5.26 - Response to information security incidents; A.5.27 - Learning from incidents.',
          RC: 'Annex A.5.29 - Information security during disruption; A.5.30 - ICT readiness for business continuity.',
        },
      },
    ],
  },

  Healthcare: {
    standards: [
      {
        id: 'HIPAA',
        name: 'HIPAA Security Rule',
        badge: 'US Mandatory',
        badgeColor: '#dc2626',
        description: 'US federal law (45 CFR Part 164) protecting electronically protected health information (ePHI). Penalties range from $100 to $50,000 per violation, up to $1.9M per violation category annually.',
        scope: 'US healthcare covered entities and their business associates handling ePHI.',
        functions: {
          GV: '164.308 - Security management process; assigned security responsibility; sanctions policy for workforce violations.',
          ID: '164.308(a)(1) - Risk analysis: identify and document threats and vulnerabilities to ePHI confidentiality, integrity and availability.',
          PR: '164.312 - Access control; unique user identification; automatic logoff; encryption of ePHI at rest and in transit.',
          DE: '164.312(b) - Audit controls: hardware, software and procedural mechanisms to record and examine access to ePHI.',
          RS: '164.400-414 - Breach notification: notify affected individuals within 60 days; notify HHS; notify media if breach affects 500+ in a state.',
          RC: '164.308(a)(7) - Contingency planning: data backup plan; disaster recovery plan; emergency mode operations plan.',
        },
      },
      {
        id: 'NIS2',
        name: 'NIS2 Directive (EU) 2022/2555',
        badge: 'EU Mandatory',
        badgeColor: '#dc2626',
        description: 'EU Directive on cybersecurity for essential and important entities. Healthcare is designated an essential sector. Fines up to EUR 10M or 2% of global turnover.',
        scope: 'Healthcare providers, hospitals, laboratories and medical device manufacturers in EU member states.',
        functions: {
          GV: 'Art. 20 - Governance: management body members must undergo cybersecurity training; board-level accountability for risk measures.',
          ID: 'Art. 21 - Risk analysis; supply chain security assessment; asset inventory covering network and information systems.',
          PR: 'Art. 21 - Access control policies; multi-factor authentication; cryptography; physical security of network and information systems.',
          DE: 'Art. 21 - Continuous monitoring; detection of security events; threat intelligence sharing under Art. 29.',
          RS: 'Art. 23 - Incident reporting: early warning within 24 hours; incident notification within 72 hours; final report within one month.',
          RC: 'Art. 21 - Business continuity planning; backup management and restoration; crisis management procedures.',
        },
      },
      {
        id: 'ISO27001',
        name: 'ISO/IEC 27001:2022',
        badge: 'Best Practice',
        badgeColor: '#0891b2',
        description: 'Information security management system standard increasingly expected by NHS commissioners and healthcare regulators as baseline evidence of security governance.',
        scope: 'Hospitals, GP practices, health tech firms and healthcare data processors seeking to demonstrate security maturity.',
        functions: {
          GV: 'Clause 5 - Leadership; 6.1 - Risk treatment; management review processes and ISMS scope definition.',
          ID: 'Annex A.5 - Asset management and organisational controls; information classification and handling.',
          PR: 'Annex A.8 - Technology controls; A.6 - People controls: background checks, security training, access rights management.',
          DE: 'Clause 9.1 - Monitoring; Annex A.8.16 - Monitoring activities; A.8.15 - Logging and log management.',
          RS: 'Annex A.5.26 - Response to information security incidents; defined process for classification and escalation.',
          RC: 'Annex A.5.29 - Information security during disruption; A.5.30 - ICT readiness for business continuity.',
        },
      },
    ],
  },

  Retail: {
    standards: [
      {
        id: 'PCIDSS',
        name: 'PCI-DSS v4.0',
        badge: 'Industry Mandatory',
        badgeColor: '#6d28d9',
        description: 'Mandatory for all retailers that store, process or transmit payment card data. Non-compliance can result in fines of $5,000-$100,000 per month and loss of ability to accept card payments.',
        scope: 'Retail organisations accepting payment cards - in-store, online or both.',
        functions: {
          GV: 'Req. 12: Documented information security policy; security awareness programme; defined roles and responsibilities.',
          ID: 'Req. 12.3: Risk assessments for customised implementation. Req. 9: Physical access controls for cardholder data environments.',
          PR: 'Req. 1-8: Network segmentation; cardholder data protection; patch management; strong authentication and access control.',
          DE: 'Req. 10: Audit logging of all system component access. Req. 11: Quarterly internal scans, annual penetration testing, IDS/IPS.',
          RS: 'Req. 12.10: Incident response plan tested annually; documented roles and communication procedures.',
          RC: 'Req. 12.10.5: Escalation procedures; restoration of services; post-incident review and evidence preservation.',
        },
      },
      {
        id: 'GDPR',
        name: 'UK GDPR / EU GDPR',
        badge: 'UK/EU Mandatory',
        badgeColor: '#dc2626',
        description: 'Applies to all UK and EU retailers processing customer personal data. ICO fines can reach GBP 17.5M or 4% of global annual turnover. Breach notification to ICO required within 72 hours.',
        scope: 'All UK/EU retail organisations collecting customer names, addresses, purchase history, loyalty data or payment details.',
        functions: {
          GV: 'Art. 24 - Controller accountability; Art. 37 - DPO appointment where required; data protection by design and by default (Art. 25).',
          ID: 'Art. 30 - Records of processing activities; Art. 35 - Data protection impact assessments for high-risk processing.',
          PR: 'Art. 32 - Technical and organisational security measures; pseudonymisation; encryption; access restrictions.',
          DE: 'Art. 32 - Processes to detect personal data breaches promptly; regular testing of security measures.',
          RS: 'Art. 33 - Notify ICO within 72 hours of becoming aware of a breach; Art. 34 - Notify affected individuals where high risk.',
          RC: 'Art. 32 - Ability to restore availability and access to personal data in a timely manner after a physical or technical incident.',
        },
      },
      {
        id: 'CyberEssentials',
        name: 'Cyber Essentials (NCSC)',
        badge: 'UK Best Practice',
        badgeColor: '#0891b2',
        description: 'UK government-backed scheme covering five foundational security controls. Mandatory for UK government contracts. Cyber Essentials Plus includes independent technical verification.',
        scope: 'UK retail organisations, particularly those supplying public sector contracts or seeking baseline assurance.',
        functions: {
          GV: 'Management sign-off on scope definition and implementation of the five controls across the organisation boundary.',
          ID: 'Boundary firewalls and internet gateways: all devices within scope identified and boundary access controlled.',
          PR: 'Secure configuration; user access control (least privilege, MFA); malware protection; patch management (within 14 days for critical).',
          DE: 'Malware protection covering detection and prevention; network-level filtering of known malicious content.',
          RS: 'Not explicitly addressed within Cyber Essentials scope - supplement with a separate incident response plan.',
          RC: 'Not explicitly addressed within Cyber Essentials scope - backup and recovery procedures required separately.',
        },
      },
      {
        id: 'ISO27001',
        name: 'ISO/IEC 27001:2022',
        badge: 'Best Practice',
        badgeColor: '#16a34a',
        description: 'Increasingly expected by large retail supply chains as evidence of security maturity, particularly for e-commerce and omnichannel retailers handling significant customer data volumes.',
        scope: 'Retail chains, e-commerce platforms and third-party logistics providers in the supply chain.',
        functions: {
          GV: 'Clause 5 - Leadership and commitment; risk treatment plan; documented ISMS scope and policy.',
          ID: 'Annex A.5 - Organisational controls: asset inventory; information classification; supplier relationships (A.5.19).',
          PR: 'Annex A.8 - Technology controls: access management (A.8.2-A.8.5); secure development (A.8.25); network security (A.8.20).',
          DE: 'Clause 9.1 - Monitoring; Annex A.8.16 - Monitoring activities; A.8.15 - Logging.',
          RS: 'Annex A.5.26 - Response to information security incidents; classification, communication and escalation procedures.',
          RC: 'Annex A.5.29 - Information security during disruption; A.5.30 - ICT readiness for business continuity.',
        },
      },
    ],
  },

  Technology: {
    standards: [
      {
        id: 'ISO27001',
        name: 'ISO/IEC 27001:2022',
        badge: 'Best Practice',
        badgeColor: '#0891b2',
        description: 'Market-standard baseline for technology companies. Customers and enterprise clients increasingly require ISO 27001 certification as a prerequisite for vendor onboarding and contract award.',
        scope: 'Software companies, SaaS providers, managed service providers, technology consultancies.',
        functions: {
          GV: 'Clause 5 - Leadership; 6.1 - Risk treatment framework; management review ensuring continuous improvement.',
          ID: 'Annex A.5 - Asset management; A.5.19-A.5.22 - Supplier and third-party risk management.',
          PR: 'Annex A.8 - Technology controls: secure development lifecycle (A.8.25-A.8.31); access management; cryptography.',
          DE: 'Clause 9.1 - Monitoring and measurement; Annex A.8.16 - Monitoring activities; A.8.15 - Log management.',
          RS: 'Annex A.5.26 - Response to information security incidents; defined escalation procedures.',
          RC: 'Annex A.5.29 - Information security during disruption; A.5.30 - ICT readiness for business continuity.',
        },
      },
      {
        id: 'SOC2',
        name: 'SOC 2 Type II (AICPA)',
        badge: 'Industry Standard',
        badgeColor: '#7c3aed',
        description: 'Audited report against AICPA Trust Services Criteria covering security, availability, processing integrity, confidentiality and privacy. Type II covers a minimum 6-month observation period. Required by most US enterprise buyers.',
        scope: 'SaaS vendors, cloud service providers, data processors and technology companies serving US enterprise customers.',
        functions: {
          GV: 'CC1 - Control Environment: board and management commitment to security; CC9 - Risk mitigation strategies.',
          ID: 'CC3 - Risk assessment: identification of potential threats; CC9 - Identification of risk mitigation options.',
          PR: 'CC6 - Logical and physical access controls; CC7 - System operations controls; CC8 - Change management.',
          DE: 'CC7 - System monitoring: continuous monitoring for system anomalies, threats and vulnerabilities.',
          RS: 'CC7.3 - Evaluate and respond to identified security events; CC7.4 - Communicate and implement response plans.',
          RC: 'A1 - Availability criteria: system recovery objectives; backup and restore capability testing.',
        },
      },
      {
        id: 'GDPR',
        name: 'UK GDPR / EU GDPR',
        badge: 'UK/EU Mandatory',
        badgeColor: '#dc2626',
        description: 'Applies to technology companies processing personal data of EU or UK residents, regardless of where the company is headquartered.',
        scope: 'Any technology company processing personal data of EU/UK residents as a controller or processor.',
        functions: {
          GV: 'Art. 24 - Controller accountability; Art. 37 - DPO appointment; Art. 25 - Data protection by design and by default.',
          ID: 'Art. 30 - Records of processing activities; Art. 35 - DPIA for high-risk processing; supply chain data mapping.',
          PR: 'Art. 32 - Technical and organisational measures; pseudonymisation; encryption; data minimisation.',
          DE: 'Art. 32 - Ongoing processes to detect, assess and investigate breaches of personal data.',
          RS: 'Art. 33 - Notify supervisory authority within 72 hours; Art. 34 - Notify data subjects where breach poses high risk.',
          RC: 'Art. 32 - Restore availability and access to personal data in a timely manner following an incident.',
        },
      },
    ],
  },

  Telecommunications: {
    standards: [
      {
        id: 'NIS2',
        name: 'NIS2 Directive (EU) 2022/2555',
        badge: 'EU Mandatory',
        badgeColor: '#dc2626',
        description: 'Telecoms is designated an essential sector under NIS2. Providers must implement risk management measures and report significant incidents. Fines up to EUR 10M or 2% of global annual turnover.',
        scope: 'EU providers of publicly available electronic communications networks and services.',
        functions: {
          GV: 'Art. 20 - Governance: management body oversight; mandatory security training for board members; documented security policies.',
          ID: 'Art. 21 - Risk analysis; network and information system asset inventory; supply chain security assessment.',
          PR: 'Art. 21 - Access control; network security; cryptography; physical security of network infrastructure.',
          DE: 'Art. 21 - Continuous monitoring of network and information systems; anomaly and intrusion detection.',
          RS: 'Art. 23 - Incident reporting: early warning within 24 hours; detailed notification within 72 hours; final report within one month.',
          RC: 'Art. 21 - Business continuity and crisis management; backup policies; restoration of network services.',
        },
      },
      {
        id: 'CAF',
        name: 'NCSC CAF v3.1 (Cyber Assessment Framework)',
        badge: 'UK Mandatory',
        badgeColor: '#b45309',
        description: 'NCSC framework for assessing the cyber resilience of UK operators of essential services (OES) under the NIS Regulations 2018. Telecoms providers must achieve Achieved or Good outcomes across all objectives.',
        scope: 'UK telecommunications providers designated as operators of essential services under NIS Regulations 2018.',
        functions: {
          GV: 'Objective A - Governance: A.1 Governance context; A.2 Risk management; board ownership of cyber risk documented and demonstrable.',
          ID: 'Objective A.2 - Risk management: structured approach to identifying cyber risks. A.3 - Asset management: accurate asset inventory.',
          PR: 'Objective B - Protection: B.1 Service protection policies; B.2 Identity and access management; B.3 Data security; B.6 Staff awareness.',
          DE: 'Objective C - Detection: C.1 Security monitoring; C.2 Proactive security event discovery; anomaly detection across the network.',
          RS: 'Objective D - Minimising impact: D.1 Response and recovery planning; D.2 Lessons learned process after security incidents.',
          RC: 'Objective D.3 - Recovery: tested recovery processes; service restoration to pre-incident state; communication with affected parties.',
        },
      },
      {
        id: 'ISO27001',
        name: 'ISO/IEC 27001:2022',
        badge: 'Best Practice',
        badgeColor: '#16a34a',
        description: 'Baseline security management standard applicable to telecom operations. Provides documented evidence of security controls to regulators, customers and partners.',
        scope: 'Telecom operators and managed communications service providers seeking third-party certification.',
        functions: {
          GV: 'Clause 5 - Leadership; risk management framework; ISMS scope covering network infrastructure and support systems.',
          ID: 'Annex A.5 - Organisational controls; A.5.19 - Information security in supplier relationships; network asset inventory.',
          PR: 'Annex A.8 - Technology controls: A.8.20 - Network security; A.8.21 - Security of network services; cryptography.',
          DE: 'Clause 9.1 - Monitoring; Annex A.8.16 - Monitoring activities; A.8.15 - Logging across network elements.',
          RS: 'Annex A.5.26 - Response to information security incidents; escalation to relevant regulatory authorities.',
          RC: 'Annex A.5.29 - Information security during disruption; A.5.30 - ICT readiness for business continuity.',
        },
      },
    ],
  },
}

// Sectors explicitly OUT OF SCOPE -- documented as roadmap items
export const OUT_OF_SCOPE = [
  {
    sector: 'Defence',
    standard: 'CMMC (Cybersecurity Maturity Model Certification)',
    reason: 'Requires handling of Controlled Unclassified Information (CUI) and classified contract management processes beyond the scope of this commercial cybersecurity tool.',
    roadmap: 'Future integration would require CMMC Level 2/3 practice mapping and DoD supply chain context.',
  },
  {
    sector: 'Energy & Operational Technology',
    standard: 'IEC 62443 (Industrial Automation and Control Systems Security)',
    reason: 'Operational technology (OT) and industrial control systems present distinct threat models and safety-critical constraints not addressed by NIST CSF 2.0 alone.',
    roadmap: 'Future integration would require OT-specific risk categories and alignment with the NIST CSF ICS overlay.',
  },
]

// Tier threshold for gap detection
// A function score at or below this value is flagged as a potential compliance gap
export const GAP_THRESHOLD = 2
