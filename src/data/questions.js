// NIST CSF 2.0 Assessment Questions
// Mapped to Implementation Tiers 1 (Partial) through 4 (Adaptive)
// Source: NIST Cybersecurity Framework 2.0 (National Institute of Standards and Technology, 2024)

export const FUNCTIONS = [
  { key: 'GV', name: 'Govern',   color: '#1a3a5c' },
  { key: 'ID', name: 'Identify', color: '#2563eb' },
  { key: 'PR', name: 'Protect',  color: '#7c3aed' },
  { key: 'DE', name: 'Detect',   color: '#0891b2' },
  { key: 'RS', name: 'Respond',  color: '#d97706' },
  { key: 'RC', name: 'Recover',  color: '#16a34a' },
]

export const QUESTIONS = {
  GV: [
    {
      id: 'GV1',
      text: 'Does your organisation have a board-approved cybersecurity risk management policy?',
      options: [
        { t: 1, l: 'No formal policy exists' },
        { t: 2, l: 'A basic policy exists but is not formally approved or regularly reviewed' },
        { t: 3, l: 'A formally approved policy is in place and reviewed at least annually' },
        { t: 4, l: 'Policy is fully integrated into enterprise risk management and subject to external audit' },
      ],
    },
    {
      id: 'GV2',
      text: 'Does your organisation have a designated cybersecurity lead or CISO?',
      options: [
        { t: 1, l: 'No designated cybersecurity role exists' },
        { t: 2, l: 'Cybersecurity is managed informally by IT staff' },
        { t: 3, l: 'A dedicated cybersecurity lead or CISO is in place' },
        { t: 4, l: 'CISO reports directly to the board and participates in executive decisions' },
      ],
    },
    {
      id: 'GV3',
      text: 'How regularly does your board or senior leadership receive cybersecurity risk updates?',
      options: [
        { t: 1, l: 'Cybersecurity is not discussed at board level' },
        { t: 2, l: 'Discussions occur only when incidents arise' },
        { t: 3, l: 'Scheduled briefings take place at least quarterly' },
        { t: 4, l: 'Board receives real-time risk dashboards and formal regular briefings' },
      ],
    },
    {
      id: 'GV4',
      text: 'Does your organisation have a documented cybersecurity risk appetite statement?',
      options: [
        { t: 1, l: 'No risk appetite has been defined' },
        { t: 2, l: 'Risk appetite is understood informally but not documented' },
        { t: 3, l: 'A documented risk appetite statement exists' },
        { t: 4, l: 'Risk appetite is formally reviewed and linked to business objectives' },
      ],
    },
  ],
  ID: [
    {
      id: 'ID1',
      text: 'Does your organisation maintain a complete inventory of its IT assets?',
      options: [
        { t: 1, l: 'No formal asset inventory exists' },
        { t: 2, l: 'Some assets are documented but coverage is incomplete' },
        { t: 3, l: 'A complete and regularly maintained asset inventory exists' },
        { t: 4, l: 'Asset inventory is automated, continuously updated, and linked to risk assessments' },
      ],
    },
    {
      id: 'ID2',
      text: 'How does your organisation assess cybersecurity risks?',
      options: [
        { t: 1, l: 'No formal risk assessment process exists' },
        { t: 2, l: 'Risk assessments are conducted occasionally and informally' },
        { t: 3, l: 'Formal risk assessments are conducted at least annually' },
        { t: 4, l: 'Continuous risk assessment is integrated into operations with automated tooling' },
      ],
    },
    {
      id: 'ID3',
      text: 'Does your organisation assess cybersecurity risks in its supply chain?',
      options: [
        { t: 1, l: 'No supply chain risk assessment is conducted' },
        { t: 2, l: 'Key suppliers are reviewed informally' },
        { t: 3, l: 'A formal supplier risk assessment programme is in place' },
        { t: 4, l: 'All suppliers are continuously monitored with contractual security requirements' },
      ],
    },
    {
      id: 'ID4',
      text: 'Are cybersecurity risks formally documented and prioritised?',
      options: [
        { t: 1, l: 'Risks are not formally documented' },
        { t: 2, l: 'Some risks are documented but not consistently prioritised' },
        { t: 3, l: 'A risk register is maintained and reviewed regularly' },
        { t: 4, l: 'Risk register is dynamic and directly drives investment decisions' },
      ],
    },
  ],
  PR: [
    {
      id: 'PR1',
      text: 'How does your organisation manage user access to systems and data?',
      options: [
        { t: 1, l: 'Access is not formally managed' },
        { t: 2, l: 'Basic access controls exist but are not consistently applied' },
        { t: 3, l: 'Role-based access control is in place with regular access reviews' },
        { t: 4, l: 'Least-privilege access, MFA, and automated access reviews are fully implemented' },
      ],
    },
    {
      id: 'PR2',
      text: 'What data protection measures are in place?',
      options: [
        { t: 1, l: 'No formal data protection measures exist' },
        { t: 2, l: 'Basic measures are in place for some data categories' },
        { t: 3, l: 'Comprehensive data classification and protection controls are implemented' },
        { t: 4, l: 'Data protection is automated, continuously monitored, and audited regularly' },
      ],
    },
    {
      id: 'PR3',
      text: 'Does your organisation provide cybersecurity awareness training to all staff?',
      options: [
        { t: 1, l: 'No cybersecurity training is provided' },
        { t: 2, l: 'Training is provided occasionally or only to IT staff' },
        { t: 3, l: 'Annual security awareness training is mandatory for all staff' },
        { t: 4, l: 'Continuous role-based training with phishing simulations and effectiveness measurement' },
      ],
    },
    {
      id: 'PR4',
      text: 'Are your systems and software kept up to date with security patches?',
      options: [
        { t: 1, l: 'No formal patch management process exists' },
        { t: 2, l: 'Patching is conducted reactively when issues arise' },
        { t: 3, l: 'A scheduled patch management process is in place' },
        { t: 4, l: 'Automated, risk-based patch management with defined SLAs for critical vulnerabilities' },
      ],
    },
  ],
  DE: [
    {
      id: 'DE1',
      text: 'Does your organisation continuously monitor its systems for cybersecurity events?',
      options: [
        { t: 1, l: 'No monitoring is in place' },
        { t: 2, l: 'Some monitoring exists but coverage is limited and inconsistent' },
        { t: 3, l: 'Security monitoring covers critical systems with defined alerting' },
        { t: 4, l: 'Continuous monitoring across all systems with automated threat detection and SOC oversight' },
      ],
    },
    {
      id: 'DE2',
      text: 'How quickly can your organisation identify a cybersecurity incident?',
      options: [
        { t: 1, l: 'Incidents are typically discovered days or weeks after they occur' },
        { t: 2, l: 'Some incidents are detected within days but detection is inconsistent' },
        { t: 3, l: 'Most incidents are detected within 24 to 48 hours' },
        { t: 4, l: 'Near real-time detection with automated alert triage' },
      ],
    },
    {
      id: 'DE3',
      text: 'Does your organisation use centralised security event logging and analysis?',
      options: [
        { t: 1, l: 'No security logging is in place' },
        { t: 2, l: 'Basic logging exists on some systems' },
        { t: 3, l: 'Centralised log management is in place across critical systems' },
        { t: 4, l: 'SIEM in place with automated correlation and anomaly detection' },
      ],
    },
    {
      id: 'DE4',
      text: 'Are detection processes regularly tested and improved?',
      options: [
        { t: 1, l: 'Detection processes are not tested' },
        { t: 2, l: 'Ad hoc testing occurs after incidents' },
        { t: 3, l: 'Scheduled testing and review of detection capabilities takes place' },
        { t: 4, l: 'Continuous red team exercises with defined improvement cycles' },
      ],
    },
  ],
  RS: [
    {
      id: 'RS1',
      text: 'Does your organisation have a documented incident response plan?',
      options: [
        { t: 1, l: 'No incident response plan exists' },
        { t: 2, l: 'An informal response plan exists but is not documented or tested' },
        { t: 3, l: 'A documented incident response plan is in place and reviewed annually' },
        { t: 4, l: 'Fully tested, regularly exercised plan with defined roles and escalation paths' },
      ],
    },
    {
      id: 'RS2',
      text: 'How does your organisation communicate during a cybersecurity incident?',
      options: [
        { t: 1, l: 'No communication plan exists for incidents' },
        { t: 2, l: 'Communication happens informally during incidents' },
        { t: 3, l: 'A stakeholder communication plan covers internal and external parties' },
        { t: 4, l: 'Automated communications with pre-approved regulatory notification procedures' },
      ],
    },
    {
      id: 'RS3',
      text: 'Are cybersecurity incident roles and responsibilities clearly defined?',
      options: [
        { t: 1, l: 'Roles are not defined for incident response' },
        { t: 2, l: 'Roles are understood informally by some staff' },
        { t: 3, l: 'Roles and responsibilities are documented and communicated to all relevant staff' },
        { t: 4, l: 'Response teams are trained, exercised, and have deputies for all critical roles' },
      ],
    },
    {
      id: 'RS4',
      text: 'Does your organisation conduct post-incident reviews?',
      options: [
        { t: 1, l: 'No post-incident reviews take place' },
        { t: 2, l: 'Reviews occur occasionally after major incidents only' },
        { t: 3, l: 'Post-incident reviews are standard practice after all significant events' },
        { t: 4, l: 'Lessons learned are formally tracked and fed into security improvements' },
      ],
    },
  ],
  RC: [
    {
      id: 'RC1',
      text: 'Does your organisation have a business continuity plan covering cybersecurity incidents?',
      options: [
        { t: 1, l: 'No business continuity plan exists' },
        { t: 2, l: 'A basic continuity plan exists but does not address cyber scenarios' },
        { t: 3, l: 'A continuity plan addresses cyber scenarios and is reviewed regularly' },
        { t: 4, l: 'Fully tested plan with automated failover and defined RTOs and RPOs' },
      ],
    },
    {
      id: 'RC2',
      text: 'How regularly are your backup and recovery systems tested?',
      options: [
        { t: 1, l: 'Backups are not regularly tested' },
        { t: 2, l: 'Backups are tested occasionally' },
        { t: 3, l: 'Recovery testing is conducted at least annually' },
        { t: 4, l: 'Automated backup verification with regular full recovery drills' },
      ],
    },
    {
      id: 'RC3',
      text: 'How quickly can your organisation restore critical services after a cyber incident?',
      options: [
        { t: 1, l: 'Recovery time is undefined and unpredictable' },
        { t: 2, l: 'Recovery typically takes weeks with significant manual effort' },
        { t: 3, l: 'Recovery targets are defined and critical services can be restored within days' },
        { t: 4, l: 'Automated recovery with defined and tested RTOs measured in hours' },
      ],
    },
    {
      id: 'RC4',
      text: 'Does your organisation formally learn from incidents and improve its recovery approach?',
      options: [
        { t: 1, l: 'No formal process for learning from incidents exists' },
        { t: 2, l: 'Improvements are made informally after major incidents' },
        { t: 3, l: 'A formal process for incorporating lessons into the recovery plan is in place' },
        { t: 4, l: 'Continuous improvement cycle with metrics and executive reporting' },
      ],
    },
  ],
}
