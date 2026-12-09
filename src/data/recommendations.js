// Recommendations per NIST CSF 2.0 function and current tier
// Based on NIST Cybersecurity Framework 2.0 Implementation Guidance (NIST, 2024)

export const RECOMMENDATIONS = {
  GV: {
    1: 'Develop a board-approved cybersecurity policy immediately. Appoint a named cybersecurity lead and establish a documented risk appetite statement. Schedule regular board briefings on cybersecurity risk.',
    2: 'Formalise your governance structure. Ensure the board receives at least quarterly cybersecurity risk updates. Document and formally align your risk appetite to business objectives.',
    3: 'Elevate the CISO role to board-level reporting. Consider external audit of your cybersecurity governance framework. Integrate risk appetite fully into enterprise risk management.',
  },
  ID: {
    1: 'Build a complete IT asset inventory covering all devices, systems, and cloud resources. Establish a formal risk assessment process and implement a risk register. Begin supply chain risk reviews for critical vendors.',
    2: 'Move to scheduled annual risk assessments as a minimum. Extend asset tracking to cloud and mobile assets. Formalise supplier security requirements in contracts.',
    3: 'Implement automated asset discovery tools. Introduce continuous risk monitoring. Extend supplier risk assessments to all third parties and integrate findings into the central risk register.',
  },
  PR: {
    1: 'Implement role-based access controls immediately. Launch mandatory cybersecurity awareness training for all staff. Establish a patch management schedule covering all critical systems.',
    2: 'Enforce multi-factor authentication on all critical systems. Expand training to include regular phishing simulations. Introduce data classification policies and extend patch management coverage.',
    3: 'Move to least-privilege access with automated access reviews. Implement continuous training with effectiveness measurement. Automate patch management with defined SLAs for critical vulnerabilities.',
  },
  DE: {
    1: 'Implement basic security monitoring on critical systems. Enable security logging on all key systems. Define a process for reviewing and escalating security events.',
    2: 'Centralise security log management. Work to reduce your average incident detection time. Introduce scheduled monitoring reviews and defined alerting thresholds.',
    3: 'Implement a SIEM solution. Establish SOC capability or engage a managed detection service. Conduct regular penetration tests or red team exercises to validate detection capability.',
  },
  RS: {
    1: 'Develop and document an incident response plan. Define roles and responsibilities clearly. Conduct a tabletop exercise to test the plan before a real incident occurs.',
    2: 'Test and update the incident response plan at least annually. Develop a stakeholder communication plan covering internal and external parties. Introduce post-incident reviews after all significant events.',
    3: 'Automate incident communications and regulatory notifications where possible. Conduct regular full-scale incident response exercises. Implement a formal lessons-learned programme linked to security improvements.',
  },
  RC: {
    1: 'Implement regular data backups and test them. Develop a business continuity plan that specifically addresses cyber scenarios. Define recovery time objectives for all critical services.',
    2: 'Test recovery processes at least annually. Store backups securely offsite or in the cloud. Define and document RTOs and RPOs for all critical systems.',
    3: 'Implement automated failover capabilities for critical systems. Move to continuous backup verification. Integrate recovery planning into the broader enterprise resilience strategy.',
  },
}

// NIST Implementation Tier descriptions
export const TIER_META = [
  {
    t: 1,
    label: 'Partial',
    color: '#dc2626',
    bg: '#fef2f2',
    border: '#fca5a5',
    desc: 'Cybersecurity risk management practices are not formalised. Management may not be aware of cybersecurity risk and the organisation manages it in an ad hoc or reactive manner.',
  },
  {
    t: 2,
    label: 'Risk Informed',
    color: '#d97706',
    bg: '#fffbeb',
    border: '#fcd34d',
    desc: 'Risk management practices are approved by management but may not be consistently applied across the organisation. Awareness of cybersecurity risk at the organisational level exists but is not formally embedded.',
  },
  {
    t: 3,
    label: 'Repeatable',
    color: '#2563eb',
    bg: '#eff6ff',
    border: '#93c5fd',
    desc: 'Cybersecurity risk management practices are formally approved and expressed as policy. The organisation regularly updates its practices based on changes to business requirements and threat landscape.',
  },
  {
    t: 4,
    label: 'Adaptive',
    color: '#16a34a',
    bg: '#f0fdf4',
    border: '#86efac',
    desc: 'The organisation adapts its cybersecurity practices based on previous and current activities and predictive indicators. Cybersecurity risk management is part of the organisational culture and evolves continuously.',
  },
]
