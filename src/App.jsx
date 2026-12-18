import { useEffect, useState } from 'react'
import {
  ArrowLeft, ArrowRight, BookOpen, Check, ChevronDown, ClipboardCheck, ExternalLink,
  FileKey, Fingerprint, Menu, Network, ScanSearch, Search, ShieldCheck, X,
  Monitor, Printer, FileOutput, Archive, Trash2, Users, CalendarDays, Newspaper
} from 'lucide-react'
import { knowledgeCategories, knowledgeResources } from './knowledge-data.js'
import { crosswalkRecords, crosswalkSource } from './standards-data.js'
import { contextDomains, getOperationalContext, operationalContexts } from './context-data.js'
import { assessmentGuide, conditionTerms, lifecycleStages } from './guidance-data.js'

const december18Brief = [
  {
    "title": "Xerox issues a critical FreeFlow v24 patch for Windows 10 LTSB",
    "category": "Output infrastructure / Production print",
    "confirmed": "On December 17, Xerox published XRX26-025, the first security patch for the Windows 10 LTSB edition of FreeFlow Print Server v24 used with iGen 5 and Baltoro HF presses. It addresses Windows and bundled software vulnerabilities. Xerox reports no known exploitation against its products and explicitly excludes Windows 10 LTSC installations from this update.",
    "why": "The update changes Windows and bundled components without changing the FreeFlow application version.",
    "inference": "Two servers reporting the same FreeFlow version can require different updates. The FreeFlow version alone does not establish patch status.",
    "implication": "Record the server’s Windows servicing edition and verify the installed security update separately from the FreeFlow application version and press firmware.",
    "source": "Xerox Security Bulletin XRX26-025",
    "url": "https://securitydocs.business.xerox.com/wp-content/uploads/2026/12/Xerox-Security-Bulletin-XRX26-025-for-FreeFlow-Print-Server-v24-Windows-10-LTSB-October-2026-Security-Patch-Update.pdf"
  },
  {
    "title": "HHS settles Central Kentucky Radiology ransomware investigation",
    "category": "Regulated environments / HIPAA",
    "confirmed": "On December 17, HHS OCR announced a $185,000 settlement and two-year corrective action plan after finding the practice’s ePHI risk analysis inadequate. The incident potentially exposed information for 166,953 individuals, including radiology images and reports. This enforces an existing HIPAA Security Rule requirement; it does not create a new one.",
    "why": "The case highlights the importance of accounting for where electronic health information goes after it leaves the originating application.",
    "inference": "HHS did not identify print, scan, or fax systems as involved. Their relevance depends on whether they handle electronic protected health information in the assessed workflow.",
    "implication": "Trace one radiology report from finalization to delivery and verify that any print queue, fax service, or document-routing system and temporary electronic copies are accounted for in the risk analysis.",
    "source": "HHS OCR enforcement announcement",
    "url": "https://www.hhs.gov/press-room/hhs-ocr-settles-ransomware-investigation-of-central-kentucky-radiology-pllc.html"
  }
]

const december11Brief = [
  {
    "title": "PaperCut adds a Java4Shell fix for NG/MF 25.x",
    "category": "Output infrastructure / Print management",
    "confirmed": "PaperCut released 25.0.14 on December 8, 2026 with an updated bundled Java runtime. Its December 10 security log lists 25.0.14 and 26.0.7 as resolving CVE-2026-114938. This is a new remediation option for 25.x, not a new vulnerability disclosure.",
    "why": "Organizations on 25.x can apply a vendor-listed fix without moving to 26.x. Updating system Java alone does not verify that PaperCut’s bundled runtime was updated.",
    "inference": "This is a print-management server issue, not a printer firmware finding or evidence that print-job data was exposed.",
    "implication": "Record each PaperCut NG/MF application server’s installed build and compare it with the vendor-listed fixed release for its branch before closing the finding.",
    "source": "PaperCut MF release history",
    "url": "https://www.papercut.com/products/mf/release-history/all/",
    "source2": "PaperCut security vulnerability log",
    "url2": "https://www.papercut.com/kb/Main/security-vulnerability-log/"
  }
]

const december4Brief = [
  {
    "title": "Xerox publishes a security patch cluster for FreeFlow Print Server v7",
    "category": "Output infrastructure / Production print",
    "confirmed": "On December 1, Xerox listed bulletin XRX26-021, dated November 30. It announces the October 2026 patch cluster for supported FreeFlow Print Server v7 installations running Solaris 11.4 on specified Nuvera presses. The cluster supersedes July’s and is too large for Update Manager. Xerox documents a workaround for sites using STIG hardening scripts so SSH remains usable.",
    "why": "A production press and its print server have separate patch states. The server update covers Solaris and bundled components such as OpenJDK, Apache HTTP Server, OpenSSL, and OpenSSH.",
    "inference": "The bulletin does not report active exploitation. Current press firmware alone is not evidence that the attached print server is patched.",
    "implication": "In an output-system assessment, verify the installed FreeFlow and Solaris versions and patch-cluster date separately from press firmware; record whether the STIG workaround applies.",
    "source": "Xerox security bulletin XRX26-021",
    "url": "https://securitydocs.business.xerox.com/wp-content/uploads/2026/12/Xerox-Security-Bulletin-XRX26-021-for-Xerox-FreeFlow-Print-Server-v7.pdf"
  },
  {
    "title": "HHS settles a ransomware investigation over inadequate HIPAA risk analysis",
    "category": "Regulated environments / HIPAA",
    "confirmed": "On December 3, HHS OCR announced a $100,000 settlement and a two-year corrective action plan with Electrostim Medical Services. OCR found its electronic protected health information (ePHI) risk analysis inadequate after a ransomware incident potentially exposed information for 542,990 people. This is enforcement of an existing requirement, not a new rule.",
    "why": "OCR advises regulated entities to identify where ePHI resides and trace where it enters, moves through, and leaves their systems. That guidance helps organizations carry out the existing risk-analysis requirement; the settlement did not create a separate requirement.",
    "inference": "HHS did not identify printers or MFPs as involved. OSI’s interpretation is that print, scan, and fax workflows belong in the scope analysis where they handle ePHI.",
    "implication": "Trace one ePHI workflow from the originating application through the print queue, scan destination, or fax service, and document any temporary storage and access controls.",
    "source": "HHS OCR enforcement announcement",
    "url": "https://www.hhs.gov/press-room/hhs-ocr-settles-ransomware-investigation-electrostim-medical-services.html",
    "source2": "Resolution agreement and corrective action plan",
    "url2": "https://www.hhs.gov/sites/default/files/ocr-emsi-racap.pdf"
  }
]

const november20Brief = [
  {
    title: 'CISA warns of critical Java Base64 decoder vulnerability in bundled runtimes',
    category: 'Output infrastructure / Software supply chain',
    confirmed: 'On November 17, CISA urged organizations to address CVE-2026-114938, a memory-corruption vulnerability in the hardware-accelerated Base64 decoder of affected HotSpot Java runtimes. Crafted input can crash a vulnerable JVM and may permit unauthenticated remote code execution when an application exposes the affected decoder. Vendor advisories clarify that exposure depends on the affected Java build, an x86-64 processor supporting AVX-512 VBMI, and an input path that reaches the decoder. CISA specifically warns that Java runtimes bundled inside third-party applications, containers, and appliances may not appear as separate software-inventory entries.',
    inference: 'No cited advisory establishes that a particular printer, multifunction device, or print-management product is affected. OSI infers that output-system assurance must include the supporting application and service layer, not only device firmware. Java presence alone is not proof of exploitability; manufacturers and software suppliers must establish runtime version, relevant hardware, reachable input paths, and patch or mitigation status for each product.',
    why: 'Organizations may inventory a print server or document workflow application by product name while missing the Java runtime it ships with. That gap prevents reliable determination of component exposure, prioritization, and remediation closure. The same evidence problem applies to embedded and bundled software across the output environment.',
    source: 'CISA — Critical Java Vulnerability Requires Immediate Patching (November 17)',
    url: 'https://www.cisa.gov/news-events/alerts/2026/11/17/critical-java-vulnerability-requires-immediate-patching',
    source2: 'Red Hat — CVE-2026-114938 technical assessment',
    url2: 'https://access.redhat.com/security/vulnerabilities/RHSB-2026-018'
  }
]

const november13Brief = [
  {
    title: 'Xerox issues firmware for a critical Brotli decoder vulnerability',
    category: 'Print endpoints / Embedded components',
    confirmed: 'On November 12, Xerox published Security Bulletin XRX26-020 addressing CVE-2026-111497 across numerous Xerox and Lexmark printer and MFP families. The vulnerability is a buffer overflow in the Brotli decoder contained within the devices’ Chromium WebView component. A crafted Brotli-compressed stream could potentially disclose memory contents, cause denial of service, corrupt adjacent decoder state, or execute arbitrary code remotely as an unprivileged user. The vulnerability carries a CVSS v4 base score of 9.2. Xerox lists affected and corrected firmware releases, generally moving affected product families from firmware ending in .201 to .202, or from .558 to .559.',
    inference: 'Xerox states that its testing did not identify a realistic path for triggering the vulnerability on affected devices and that it is unaware of malicious exploitation against Xerox or Lexmark products. OSI therefore does not infer that these devices have been compromised. OSI does infer that updating remains justified because exploitability assumptions can change and retaining a known vulnerable component creates unnecessary lifecycle risk.',
    why: 'Modern printers inherit vulnerabilities from embedded browsers, compression libraries, and other third-party components that may not appear in ordinary device inventories. A model-only inventory cannot determine exposure. Organizations need the model, installed firmware, component applicability, and corrected release before they can establish that remediation is complete.',
    implication: 'OSI should use this disclosure to define a manufacturer-neutral evidence requirement: when an embedded third-party component creates a vulnerability, the manufacturer should identify the affected models, component location, affected firmware, corrected release, exploitability assessment, and recommended action in a machine-readable format. Matrix’s role is not to patch Xerox or Lexmark fleets. Matrix should use this requirement when evaluating manufacturers and when helping customers determine whether any output device—regardless of brand—has enough product-specific evidence to identify exposure and verify closure. OSI control: “A product inventory without component applicability and firmware evidence cannot support vulnerability closure.”',
    source: 'Xerox Security Bulletin XRX26-020',
    url: 'https://securitydocs.business.xerox.com/wp-content/uploads/2026/11/Xerox-Security-Bulletin-XRX26-020-for-Brotli-Decoder-Vulnerability-CVE-2026-111497.pdf',
    source2: 'NIST National Vulnerability Database record',
    url2: 'https://nvd.nist.gov/vuln/detail/CVE-2026-111497'
  }
]

const november6Brief = [
  {
    title: 'Xerox begins releasing PHP2Shell patches for affected output devices',
    category: 'Print endpoints / Remediation',
    confirmed: 'On November 5, Xerox released two product-specific security bulletins containing patches for devices affected by the actively exploited PHP2Shell vulnerabilities covered in the October 30 brief. XRX26-017 covers Xerox EC7836, EC7856, WorkCentre 3655, and WorkCentre 3655i. XRX26-018 covers the Xerox AltaLink C80XX, AltaLink B80XX, and EC80XX series. Xerox continues to maintain XRX26-016 as the master advisory for CVE-2026-109618 and CVE-2026-109619.',
    inference: 'Xerox confirms that patches are available for the products covered by XRX26-017 and XRX26-018. It does not state that every affected device has been compromised or that every remaining affected Xerox or Fiery product has now received a fix. OSI infers that closure requires device-level evidence rather than a fleet-wide assertion that Xerox issued a patch.',
    why: 'A patch announcement is not verified remediation. Dealers and customers must identify exact models, install the applicable release, record the resulting firmware version, and determine whether the device was exposed before remediation. Because the vulnerabilities are known to be exploited, an affected and reachable device should not be treated as safe merely because a patch now exists.',
    implication: 'Matrix should create a PHP2Shell remediation register recording customer and device location, exact model and serial number, current firmware, applicable Xerox bulletin, network and web-interface exposure, installation date, post-installation version, retained evidence, exceptions for products still awaiting remediation, and escalation for devices that were externally reachable. OSI control: “Vendor remediation becomes security closure only when the affected asset, installed correction, and resulting protected state are independently verifiable.”',
    source: 'Official Xerox security-bulletin index',
    url: 'https://security.business.xerox.com/en-us/documents/bulletins/'
  },
  {
    title: 'PWG advances IPP Firmware Update Extensions to Stable Draft',
    category: 'IPP standards / Firmware lifecycle',
    confirmed: 'On October 31, the Printer Working Group advanced IPP Firmware Update Extensions v1.0 to Stable Draft status after the specification had been prototyped and re-prototyped. The draft defines standardized IPP operations and attributes for checking for new printer firmware, reporting available version, size, urgency and expected offline time, requesting immediate or scheduled installation, identifying the configured repository and update policy, and monitoring acquisition, validation, installation, activation, failure, restart and completion. PWG reviewed the work during its November 5 meeting. It remains a working draft, not a final Candidate Standard or mandatory product requirement.',
    inference: 'PWG does not claim that current printers universally implement these extensions or that the draft alone guarantees secure firmware provenance. OSI infers that the model provides a useful direction for manufacturer-neutral lifecycle assurance: an output endpoint should report whether security firmware is available, whether installation succeeded, and what protected version it is running.',
    why: 'Firmware remediation remains fragmented across manufacturer portals, proprietary fleet tools, manual configuration reports and model-specific procedures. A standardized IPP mechanism could make firmware availability, urgency, version state, installation progress, failures and completion visible to authorized management systems, improving inventory accuracy and evidence for vulnerability management, regulated-environment review and incident closure.',
    implication: 'OSI should ask manufacturers whether a device can report installed firmware through a standardized interface; identify available security firmware and urgency; allow authorized systems to initiate or schedule updates; distinguish acquisition, validation, installation, activation, failure and completion; control the approved repository and policy; and export evidence. Proposed control: “Patchability must be observable. A device should not merely accept firmware; it should provide verifiable evidence of availability, authorization, validation, installation, and resulting version state.”',
    source: 'IPP Firmware Update Extensions v1.0 — October 31 Stable Draft',
    url: 'https://ftp.pwg.org/pub/pwg/ipp/wd/wd-ippfwupdate10-20261031.pdf',
    source2: 'PWG November 2026 meeting',
    url2: 'https://www.pwg.org/chair/meeting-info/november-2026-virtual.html'
  }
]

const october30Brief = [
  {
    title: 'Xerox confirms output devices and Fiery DFEs are affected by actively exploited PHP2Shell vulnerabilities',
    category: 'Print endpoints / Active exploitation',
    confirmed: 'On October 26, CISA added CVE-2026-109618 and CVE-2026-109619 to its Known Exploited Vulnerabilities Catalog. Both can permit unauthenticated remote code execution in affected PHP installations. On October 28, Xerox updated Security Bulletin XRX26-016 and confirmed affected products including AltaLink and EC81xx products; VersaLink C/B415, C/B625, and C/B620; WorkCentre 3655, EC7836, and EC7856; Fiery Digital Front Ends; and the Xerox Worldwide Ticketing Tool. Fixes for AltaLink, EC81xx, and the listed VersaLink models are expected November 6. Other fixes remain in development, and Fiery patches are scheduled by platform between November 9 and November 23.',
    inference: 'Xerox confirms that the listed products contain affected PHP components. Its bulletin does not state that Xerox devices have been successfully compromised or that print jobs or stored device data have been exposed. OSI infers that affected devices should be treated as potentially reachable code-execution targets until the relevant fix is installed. Actual exposure depends on enabled web services, network reachability, segmentation, and surrounding controls.',
    why: 'This is direct evidence that an output endpoint can inherit critical exposure from an embedded software component that customers may not know exists. An inventory containing only manufacturer, model, and firmware version is insufficient when security also depends on embedded web runtimes, controllers, digital front ends, and supporting services.',
    implication: 'OSI should add an OICC control titled “Component Exposure Inherits Endpoint Significance”: an output-system inventory must identify security-relevant embedded components, controllers, and digital front ends—not merely the device model—and track manufacturer impact determinations, temporary controls, corrected versions, and unresolved exposure. Organizations operating affected Xerox or Fiery systems should identify them now, restrict management interfaces, monitor for unexpected activity, and apply product-specific patches when released.',
    source: 'Xerox Security Bulletin XRX26-016',
    url: 'https://securitydocs.business.xerox.com/wp-content/uploads/2026/10/Xerox-Security-Bulletin-XRX26-016-for-PHP2Shell-Vulnerabilities-CVE-2026-109618-and-CVE-2026-109619-v4.pdf',
    source2: 'Canadian Centre for Cyber Security alert',
    url2: 'https://www.cyber.gc.ca/en/alerts-advisories/al26-026-critical-vulnerabilities-impacting-php-cve-2026-109618-cve-2026-109619'
  },
  {
    title: 'HHS ransomware settlement reinforces ePHI flow mapping and log review',
    category: 'HIPAA / Ransomware enforcement',
    confirmed: 'On October 29, HHS Office for Civil Rights announced an $800,000 settlement and three-year corrective-action plan with Lehigh Valley Health Network following a ransomware incident affecting the PHI of 248,359 individuals. OCR identified potential failures involving an accurate and thorough ePHI risk analysis; procedures for regularly reviewing audit logs, access reports, and incident-tracking records; prevention of impermissible disclosure; and timely breach notification. OCR specifically recommends identifying where ePHI is located and how it enters, flows through, and leaves organizational information systems.',
    inference: 'OCR did not identify a printer, MFP, or print server as the ransomware entry point. OSI infers that an ePHI risk analysis is incomplete when it maps clinical and business applications but excludes the output systems through which ePHI is printed, scanned, faxed, temporarily stored, or transmitted.',
    why: 'Healthcare output systems can process ePHI through print servers, queues, MFP storage, scan destinations, fax workflows, address books, service accounts, and workflow integrations. If these components are omitted from risk analysis or their logs are not retained and reviewed, an organization may lack the evidence needed to detect misuse, investigate lateral movement, or determine the scope of a breach.',
    implication: 'Matrix should add a Healthcare Output Information-Flow and Evidence Review to customer assessments: map every ePHI path through the output environment; identify device, print-server, scan, fax, and workflow events that are logged; assign review ownership and frequency; test whether logs can reconstruct a real event; and record gaps where a system processes ePHI but produces insufficient audit evidence.',
    source: 'HHS OCR announcement',
    url: 'https://www.hhs.gov/press-room/hhs-ocr-settles-ransomware-investigation-lehigh-valley-health-network.html'
  }
]

const october9Brief = [
  {
    title: 'HHS enforcement demonstrates that physical record custody is a security responsibility',
    category: 'HIPAA / Physical information custody',
    confirmed: 'On October 8, HHS Office for Civil Rights announced a $140,000 settlement with Shen Smiles, P.C., a Pennsylvania dental practice, resolving a HIPAA Privacy Rule investigation. OCR began investigating after a former patient could not obtain her records and the practice asserted that a workforce member had taken them. OCR found that records were not maintained in an orderly manner: they were stored unsecured in clear plastic boxes, on the floor, and in boxes in a private bathroom; moved between practice locations and the owner’s home; and regularly went missing. OCR also found inadequate HIPAA policies, procedures, safeguards, and formal training, and concluded that the practice failed to reasonably safeguard protected health information. This was OCR’s 56th Right of Access enforcement action.',
    inference: 'OCR did not attribute the incident to printers, MFPs, servers, or document-management software. OSI infers that the case supports treating printed PHI as part of the same information lifecycle as electronic PHI: custody, location, authorized transfer, availability, retention, and destruction remain security responsibilities after information becomes physical.',
    why: 'An organization cannot protect, retrieve, disclose, retain, or destroy a record reliably if it does not know where the record is, who has custody, whether a transfer was authorized, whether the storage location is approved, or when a record has gone missing. The enforcement action connects physical safeguards directly to privacy rights and information availability.',
    implication: 'OSI should add a “Physical Record Custody” control to its healthcare guidance covering authorized print locations, immediate ownership after printing, approved physical storage, sign-out and transfer records, transport controls, retrieval-time expectations, missing-record escalation and investigation, and verified retention and destruction. Matrix can use the same control when assessing document workflows in healthcare environments. Governing statement: “Information availability depends on custody. An organization cannot protect or provide a record it cannot locate.”',
    source: 'HHS OCR press release',
    url: 'https://www.hhs.gov/press-room/hhs-office-civil-rights-settles-hipaa-privacy-rule-investigation-shen-smiles.html',
    source2: 'HHS resolution agreement',
    url2: 'https://www.hhs.gov/sites/default/files/ocr-resolution-agreement-shen-smiles.pdf'
  }
]

const october2Brief = [
  {
    title: 'PaperCut discloses four additional vulnerabilities across NG/MF and Hive',
    category: 'Print management / Vulnerability disclosure',
    confirmed: 'On September 24, PaperCut published a security bulletin covering CVE-2026-14780, CVE-2026-82077, and CVE-2026-87739 in PaperCut NG/MF, plus CVE-2026-11744 in the PaperCut Hive Embedded Application for Ricoh. The issues include two authenticated administrator paths to remote code execution through the optional scripting subsystem and Scan2Fax, an unauthenticated report-generation authorization bypass that may expose sensitive information, and a physical-access JavaScript injection issue involving crafted NFC input on Ricoh devices. PaperCut reported no evidence that any of the issues had been exploited. Protected versions are PaperCut NG/MF 26.0.5 or later, 25.0.13 or later on the 25.x branch, and PaperCut Hive Embedded Application for Ricoh 2.3.0 or later.',
    inference: 'The bulletin demonstrates that optional print-management features, reports, embedded applications, and administrator privileges must be included in the security boundary. OSI infers that organizations should govern component enablement, administrative access, report contents, and embedded-device applications rather than treating the platform as one undifferentiated product.',
    why: 'Administrative scripting and Scan2Fax can reach the underlying operating system, while report generation can expose information without authentication and an embedded application can create a device-local execution path. Risk therefore depends on enabled components, reachable privileges, retained report data, device applications, and exact deployed versions.',
    implication: 'Matrix should verify protected PaperCut versions; identify and disable or review unnecessary scripting and Scan2Fax functions; secure and review administrator accounts; inspect which reports contain sensitive information; and update affected Ricoh embedded applications. OSI should adopt the principle: “Optional functionality inherits the security significance of every privilege, dataset, and operating-system pathway it can reach.”',
    source: 'PaperCut September 2026 security bulletin',
    url: 'https://www.papercut.com/kb/Main/security-bulletin-sep-2026/',
    source2: 'PaperCut vulnerability log',
    url2: 'https://www.papercut.com/kb/Main/security-vulnerability-log/'
  }
]

const september25Brief = [
  {
    title: 'CISA establishes a quality framework for CVE records',
    category: 'Vulnerability disclosure / Evidence quality',
    confirmed: 'On September 23, CISA published “CVE Program: Establishing a Quality Era Framework.” It identifies four connected priorities: transparent and effective governance, broad global participation, resilient CVE data infrastructure, and higher-quality vulnerability records. CISA describes this as a framework for improving the CVE Program—not a new regulation, vulnerability-management mandate, or product-security standard. More detailed publications are expected to follow.',
    inference: 'The framework does not specifically address printers or require manufacturers to change their disclosures. OSI infers that its quality principles provide an authoritative foundation for evaluating whether output-device advisories contain enough information for customers to make defensible security decisions.',
    why: 'Printer and MFP vulnerability disclosures vary substantially in quality. Some clearly identify affected models, firmware versions, attack prerequisites, remediation releases, and CVEs; others provide incomplete model lists, vague mitigation language, or insufficient information to verify whether a device is protected. Higher-quality CVE records would help dealers, customers, assessors, and regulated organizations determine actual exposure and document remediation.',
    implication: 'OSI should create an “Output Vulnerability Disclosure Quality Standard” requiring manufacturer advisories to identify affected and unaffected models, affected firmware or software versions, attack prerequisites and reachable services, potential confidentiality, integrity, and availability effects, evidence of exploitation, exact corrected versions, compensating controls, revision history, and long-term advisory availability. Matrix can use the same criteria before declaring customer remediation complete.',
    source: 'CISA Quality Era framework',
    url: 'https://www.cisa.gov/resources-tools/resources/cve-program-establishing-quality-era-framework',
    source2: 'CISA announcement',
    url2: 'https://www.cisa.gov/news-events/news/cisa-whitepaper-charts-path-establishing-and-maturing-cve-program-quality'
  }
]

const september11Brief = [
  {
    title: 'PaperCut replaces emergency patches with tested maintenance releases',
    category: 'Print management / Lifecycle assurance',
    confirmed: 'On September 10, PaperCut published fully tested maintenance releases 26.0.5, 25.0.13, and 24.1.10 for PaperCut NG and MF. These releases contain the protections from Emergency Patch Releases 1–3, add further security hardening, and replace those temporary builds. PaperCut recommends upgrading every deployment, including servers that are not publicly accessible. Version 23 and earlier will not receive patched releases and must move to a supported version. Primary Application Servers, Site Servers, and secondary or print servers must all run protected versions. Mobility Print, Print Deploy servers, and client software are not affected.',
    inference: 'The publication of fully tested releases converts this incident from emergency remediation into a measurable lifecycle-control issue. Dealers and managed-service providers should now be able to identify every supported and unsupported installation, document its exact version, and establish a firm exception process.',
    why: 'The maintenance releases establish stable, auditable targets for inventories, customer reporting, vulnerability management, and regulated-environment evidence. Applying a protected release does not prove that a previously exposed server was never compromised; PaperCut continues to recommend incident-response procedures and rebuilding from a known-clean backup when compromise is suspected.',
    implication: 'Matrix should require every PaperCut NG/MF Application Server, Site Server, and secondary or print server to run 26.0.5, 25.0.13, 24.1.10, or a later protected release. Version 23 and earlier require a documented migration or isolation plan, and previously exposed systems require compromise assessment before closure. OSI can express the broader control as “Emergency Remediation Is Not Lifecycle Closure.”',
    source: 'PaperCut security bulletin and downloads',
    url: 'https://www.papercut.com/kb/Main/security-bulletin-27-aug-2026-urgent-security-advisory/'
  }
]

const september3Brief = [
  {
    title: 'PaperCut confirms active exploitation of NG/MF servers',
    category: 'Print management / Active exploitation',
    confirmed: 'PaperCut is investigating active exploitation affecting all versions of PaperCut NG and PaperCut MF and has confirmed customer incidents. The company disclosed CVE-2026-82078, a critical unsafe dynamic class-loading vulnerability rated CVSS 9.4, and CVE-2026-81578, a high-severity authentication-bypass vulnerability rated CVSS 8.8. Emergency Patch Release 3, published September 1, supersedes the earlier emergency patches. PaperCut recommends that internet-facing Application Servers install Release 3 immediately and restrict web access to trusted IP addresses.',
    inference: 'The reported compromise centers on the PaperCut Application Server rather than the printer itself. OSI infers that this demonstrates why the output system must include the servers, databases, identity connections, management interfaces, monitoring platforms, and service tools surrounding the physical device.',
    why: 'Observed post-exploitation activity includes domain and user discovery, downloaded executables, missing or truncated logs, and installation of SimpleHelp and AnyDesk remote-access software. A compromised print-management server can become a pathway into the broader information environment even when individual printers were not the initial entry point.',
    implication: 'OSI should publish “The Printer Was Not the Entry Point. The Output System Still Was.” Immediate defensive guidance should include Emergency Patch Release 3, removal of public internet exposure, trusted-address restrictions, review of PaperCut server.log indicators, investigation of missing or truncated logs, endpoint detection coverage for the Application Server, credential rotation when compromise is suspected, and separation of monitoring, administration, and service privileges.',
    source: 'PaperCut urgent security advisory',
    url: 'https://www.papercut.com/kb/Main/security-bulletin-27-aug-2026-urgent-security-advisory/'
  }
]

const august28Brief = [
  {
    title: 'NIST advances fine-grained, data-level access control',
    category: 'NIST / Zero Trust / Data access',
    confirmed: 'On August 27, NIST released final Interagency Report 8611, describing embedded Next Generation Access Control (m-NGAC). The model enforces centrally managed, policy-based permissions at the individual database-column level, independent of the application or query tool used to access the data. This is a finalized NIST research publication—not a new CMMC requirement, regulatory mandate, or product standard.',
    inference: 'NIST IR 8611 does not address printers or print-management systems. OSI infers that its data-level authorization model provides a useful benchmark for systems that aggregate output-device and document-transaction data.',
    why: 'Print-management platforms, fleet-monitoring systems, workflow tools, and service portals may collect device identities, user names, job names, document metadata, scan destinations, departmental information, and service data. Authenticating someone to a platform should not automatically authorize access to every category of data maintained by that platform.',
    implication: 'Add a procurement question for print-management, DCA, and service platforms: Can the system separately authorize access to device telemetry, user identity, document or job metadata, administrative settings, credentials, and service records—or does access to the platform expose the entire dataset? This can become an OSI control titled “Data Collection Does Not Create Data Entitlement.”',
    source: 'NIST IR 8611',
    url: 'https://csrc.nist.gov/pubs/ir/8611/final'
  }
]

const august21Brief = [
  {
    title: 'Federal agencies warn of an active threat to industrial endpoints',
    category: 'Operational endpoints / Zero Trust',
    confirmed: 'On August 19, NSA, CISA, FBI, DOE, and EPA issued a joint advisory describing active targeting of Siemens S7 programmable logic controllers. Threat actors are using internet-scanning services to locate exposed or insufficiently segmented PLCs and AI-generated exploitation scripts that mimic legitimate monitoring tools. The agencies also warn that remote access maintained by third-party service providers or integrators may leave asset owners unaware their systems are exposed.',
    inference: 'The advisory does not concern printers. OSI infers that the same architectural exposure applies when an MFP, print-management server, or monitoring agent retains internet reachability, unnecessary services, weak credentials, or an inadequately governed vendor connection.',
    why: 'The advisory demonstrates that operational devices can be discovered and manipulated through ordinary connectivity, known weaknesses, and tools disguised as legitimate monitoring software.',
    implication: 'OSI should publish “Persistent Visibility Is Not Persistent Privilege,” defining narrowly scoped outbound telemetry, a separate service channel disabled by default, customer authorization, verified identity, session expiration, and exportable logs.',
    source: 'CISA joint federal advisory',
    url: 'https://www.cisa.gov/news-events/cybersecurity-advisories/aa26-231a',
    source2: 'Official advisory PDF',
    url2: 'https://www.ic3.gov/CSA/2026/260819.pdf'
  },
  {
    title: 'Medusa ransomware advisory expanded for healthcare',
    category: 'Healthcare / Ransomware',
    confirmed: 'On August 18, CISA, FBI, and HHS updated their Medusa ransomware advisory with investigation findings through April 2026. The update reports more than 500 victims and documents rapid exploitation, lateral movement, credential theft, data exfiltration, and double extortion. Healthcare is identified as a frequent target.',
    inference: 'The agencies do not report MFP exploitation in this campaign. OSI infers architectural relevance because output endpoints connected to clinical or administrative systems may become reachable, useful for reconnaissance, or disruptive during a broader compromise.',
    why: 'Healthcare output environments routinely touch ePHI through print queues, scan destinations, fax workflows, address books, local storage, shared folders, and workflow integrations.',
    implication: 'Matrix Business Systems should use a Healthcare Output Ransomware Readiness checklist covering segmentation, removal of unused services, firmware ownership, protected scan destinations and service credentials, print-server and device logging, and recovery procedures during network isolation.',
    source: 'CISA Medusa advisory',
    url: 'https://www.cisa.gov/news-events/cybersecurity-advisories/aa25-071a',
    source2: 'Official FBI/CISA/HHS PDF',
    url2: 'https://www.ic3.gov/CSA/2026/260818.pdf'
  }
]

const august14Brief = [
  {
    title: 'CMMC Phase II suspended, but security requirements remain',
    category: 'CMMC / Federal information',
    confirmed: 'On July 13, the Department suspended CMMC Phase II, including the November 10 implementation date and subsequent milestones, pending a 60-day review. Phase I self-assessments remain in effect. Contractors must still protect covered defense information, and NIST SP 800-171 Rev. 2 continues to be enforced through self-assessments and selected government assessments.',
    why: 'The announcement pauses part of the certification structure. It does not suspend the responsibility to protect covered federal information.',
    implication: 'Organizations should distinguish delayed certification milestones from the continuing obligation to safeguard covered information, including information processed, transmitted, stored, or physically reproduced by output systems.',
    source: 'Official Department announcement',
    url: 'https://business.defense.gov/Engage/News/Article/4542563/forging-the-arsenal-of-freedom-department-of-war-suspends-cmmc-phase-ii-require/'
  },
  {
    title: 'Windows now prefers IPP for new printer installations',
    category: 'Windows / IPP',
    confirmed: 'Microsoft’s Windows Ready Print rollout makes the Windows inbox IPP driver the preferred option for new installations when supported. Existing queues are unaffected. Windows Protected Print Mode remains a separate, stronger setting that exclusively permits the modern Windows print stack.',
    why: 'IPP support is moving from an optional compatibility feature toward a basic Windows deployment requirement. Capable Print Support Apps are increasingly important where organizations need advanced functionality without legacy drivers.',
    implication: 'Output-security teams need a clear distinction among IPP compatibility, Windows Ready Print, Windows Protected Print Mode, and Print Support Apps before making deployment or procurement decisions.',
    source: 'Microsoft announcement',
    url: 'https://techcommunity.microsoft.com/blog/partnernews/introducing-windows-ready-print-and-modernized-driver-selection/4526895',
    source2: 'Windows update documentation',
    url2: 'https://support.microsoft.com/en-us/topic/june-23-2026-kb5095093-os-builds-26200-8737-and-26100-8737-preview-0e2a20f2-cf9e-46f8-9f08-e6996220882d'
  },
  {
    title: 'Federal IoT acquisition guidance is open for comment',
    category: 'NIST / Acquisition',
    confirmed: 'Draft NIST SP 800-213 Rev. 1 treats an IoT product as a system element whose acquisition and integration can change the receiving system’s risk assessment and required controls. Comments close August 24, 2026.',
    inference: 'NIST does not expressly classify every printer as an IoT product. Networked printers and multifunction devices nevertheless fit the publication’s architectural reasoning when their integration changes system risk.',
    why: 'The draft provides an authoritative pathway for evaluating connected products by the risks they introduce into an information system, rather than only by their primary business function.',
    implication: 'Output-device acquisition should examine firmware integrity and support, local storage, service pathways, identity integration, exportable audit records, network and cloud connections, and end-of-life sanitization.',
    source: 'NIST announcement and draft',
    url: 'https://csrc.nist.gov/News/2026/nist-releases-sp-800-213r1-ipd'
  },
  {
    title: 'NIST updates storage-security guidance',
    category: 'NIST / Device data',
    confirmed: 'Draft NIST SP 800-209 Rev. 1 expands guidance concerning authentication, authorization, encryption, configuration, auditability, and media protection. Comments close September 8, 2026.',
    inference: 'The publication addresses broader storage infrastructure, not multifunction-device storage specifically. Its principles remain relevant to devices that retain print jobs, scans, address books, credentials, configuration data, or logs.',
    why: 'Device security cannot stop at network access. Organizations also need to understand what a device retains throughout its operational life.',
    implication: 'A device-data lifecycle review should identify what is stored, why it is retained, who can access or export it, when it is deleted, whether deletion can be verified, and how media is sanitized when equipment is reassigned, returned, or disposed of.',
    source: 'NIST announcement and draft',
    url: 'https://csrc.nist.gov/News/2026/security-guidelines-storage-infrastructure-draft'
  },
  {
    title: 'Printer API exposed credentials without authentication',
    category: 'Vulnerability / API authorization',
    confirmed: 'CERT/CC disclosed that affected HP DeskJet 2800 firmware permits unauthenticated API requests to retrieve Wi-Fi credentials, SNMP settings, cloud-registration metadata, and device-security information. CERT/CC reported no available firmware patch as of its July 6 revision and recommended isolation, restricted management access, access-control lists, and disabling unnecessary Wi-Fi Direct, SNMP, discovery, and cloud functions.',
    why: 'The visible interface required authentication, but the underlying API did not. A secure-looking control panel does not prove that every device service enforces the same protections.',
    implication: 'Output-security validation should include API authorization, segmentation, unnecessary-service reduction, management-path restrictions, and independent confirmation that protections apply below the visible interface.',
    source: 'CERT/CC VU#828543',
    url: 'https://kb.cert.org/vuls/id/828543'
  }
]

const controls = [
  { n: '01', title: 'Governance & Ownership', text: 'Assign accountability for output systems, their data, configurations, service access, and lifecycle decisions.' },
  { n: '02', title: 'Identity & Access', text: 'Control who can administer, use, release, retrieve, and service output systems and the information they handle.' },
  { n: '03', title: 'Secure Configuration', text: 'Establish approved baselines for protocols, ports, certificates, firmware, storage, logging, and administrative settings.' },
  { n: '04', title: 'Data Protection', text: 'Protect information while it is transmitted, processed, stored, printed, scanned, released, and disposed of.' },
  { n: '05', title: 'Visibility & Evidence', text: 'Maintain the logs, inventories, ownership records, and event evidence needed to understand what happened and when.' },
  { n: '06', title: 'Service & Supply Chain', text: 'Govern external access, replacement components, firmware sources, credentials, remote tools, and third-party dependencies.' },
  { n: '07', title: 'Recovery & Continuity', text: 'Design for safe recovery, documented escalation, operational availability, and continuity when normal support is unavailable.' },
  { n: '08', title: 'Lifecycle Assurance', text: 'Evaluate acquisition, deployment, maintenance, reassignment, decommissioning, and verified data removal as one control system.' }
]

const mappings = [
  ['NIST CSF 2.0', 'Govern, Identify, Protect, Detect, Respond, and Recover applied to output environments.'],
  ['NIST SP 800-53', 'Control families translated into practical questions for devices, workflows, access, evidence, and service.'],
  ['NIST SP 800-171', 'Safeguarding requirements considered where output systems process or expose controlled information.'],
  ['Zero Trust', 'No implicit trust for users, devices, administrators, service paths, or location.'],
  ['Sector Requirements', 'Contextual guidance for healthcare, government, defense, education, finance, and industry.']
]

const productionOrigin = 'https://outputsecurityinstitute.org'

function getPageMetadata(pathname) {
  const path = pathname.replace(/\/+$/, '') || '/'
  const resourceSlug = path.startsWith('/knowledge/') ? path.split('/')[2] : null
  const resource = resourceSlug ? knowledgeResources.find(item => item.slug === resourceSlug) : null
  const contextSlug = path.startsWith('/contexts/') ? path.split('/')[2] : null
  const context = contextSlug ? getOperationalContext(contextSlug) : null
  const pages = {
    '/': ['Output Security Institute | Security Beyond the Screen', 'Independent guidance for governing the security, integrity, and continuity of organizational output systems.'],
    '/oicc': ['OICC Framework | Output Security Institute', 'OICC is a practical, manufacturer-neutral control framework for governing output systems, physical information, service access, evidence, and lifecycle risk.'],
    '/knowledge': ['Knowledge Center | Output Security Institute', 'Authoritative sources, evidence, and practical guidance for output security, organized by provenance and OICC domain.'],
    '/standards': ['Standards Crosswalk | Output Security Institute', 'A limited, evidence-based crosswalk showing how OSI interprets selected NIST CSF 2.0 outcomes in relation to OICC.'],
    '/about': ['About OSI | Output Security Institute', 'About the Output Security Institute, an independent educational initiative developing manufacturer-neutral output-security guidance, OICC, and transparent research methods.'],
    '/contexts': ['Operational Context | Output Security Institute', 'OSI analysis of how output-security conditions differ across six operational environments.'],
    '/briefings': ['Security Briefings | Output Security Institute', 'Curated output-security developments with confirmed facts, OSI interpretation, and practical implications.'],
    '/guidance': ['Practical Guidance | Output Security Institute', 'OSI field guidance and practical tools for examining output systems, evidence, ownership, access, service, recovery, and lifecycle risk.'],
    '/guidance/output-security-assessment': ['Output Security Assessment Guide | Output Security Institute', 'A practical, evidence-oriented guide for examining output systems across twelve assessment areas without scoring or certification.']
  }
  if (resource) return [`${resource.title} | OSI Knowledge Center`, `Source record and OSI relevance for ${resource.title}.`]
  if (context) return [`${context.name} | OSI Operational Context`, `OSI contextual analysis of output-security conditions, evidence questions, and OICC relationships in ${context.name.toLowerCase()}.`]
  return pages[path] || ['Page Not Found | Output Security Institute', 'The requested page is not part of the current Output Security Institute site.']
}

function SiteMetadata() {
  useEffect(() => {
    const path = window.location.pathname.replace(/\/+$/, '') || '/'
    const [title, description] = getPageMetadata(path)
    const canonicalUrl = `${productionOrigin}${path === '/' ? '/' : path}`
    document.title = title
    const setMeta = (selector, key, value) => {
      let node = document.head.querySelector(selector)
      if (!node) {
        node = document.createElement('meta')
        node.setAttribute(key, selector.match(/"([^"]+)"/)[1])
        document.head.appendChild(node)
      }
      node.setAttribute('content', value)
    }
    let canonical = document.head.querySelector('link[rel="canonical"]')
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.setAttribute('rel', 'canonical')
      document.head.appendChild(canonical)
    }
    canonical.setAttribute('href', canonicalUrl)
    setMeta('meta[name="description"]', 'name', description)
    setMeta('meta[property="og:title"]', 'property', title)
    setMeta('meta[property="og:description"]', 'property', description)
    setMeta('meta[property="og:type"]', 'property', 'website')
    setMeta('meta[property="og:url"]', 'property', canonicalUrl)
    setMeta('meta[property="og:image"]', 'property', `${productionOrigin}/assets/osi-social-share.png`)
    setMeta('meta[name="twitter:card"]', 'name', 'summary_large_image')
    setMeta('meta[name="twitter:title"]', 'name', title)
    setMeta('meta[name="twitter:description"]', 'name', description)
    setMeta('meta[name="twitter:image"]', 'name', `${productionOrigin}/assets/osi-social-share.png`)
    const main = document.querySelector('main')
    if (main && !main.id) main.id = 'main-content'
  }, [])
  return null
}

function Header() {
  const [open, setOpen] = useState(false)
  const links = [['Why It Matters', '/#why'], ['OICC Framework', '/oicc'], ['Standards', '/standards'], ['Knowledge', '/knowledge'], ['Briefings', '/briefings'], ['About', '/about']]
  return <><SiteMetadata/><a className="skip-link" href="#main-content">Skip to main content</a><header className="site-header">
    <a className="brand" href="/" aria-label="Output Security Institute home">
      <span className="brand-initials" aria-hidden="true">OSI</span>
      <span className="brand-name"><strong>Output Security</strong><em>Institute</em></span>
    </a>
    <nav id="primary-navigation" className={open ? 'nav open' : 'nav'} aria-label="Primary navigation">
      {links.map(([label, href]) => <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>)}
      <a className="nav-action" href="mailto:info@outputsecurityinstitute.org?subject=Question for OSI" onClick={() => setOpen(false)}>Ask OSI <ArrowRight size={15}/></a>
    </nav>
    <button className="menu" type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="primary-navigation" aria-label={open ? 'Close navigation' : 'Open navigation'}>{open ? <X/> : <Menu/>}</button>
  </header></>
}

function KnowledgeCenterPage(){
  const [query,setQuery]=useState('')
  const [filters,setFilters]=useState({category:'All',authority:'All',domain:'All',industry:'All'})
  const slug=window.location.pathname.split('/').filter(Boolean)[1]
  const selected=slug?knowledgeResources.find(item=>item.slug===slug):null
  useEffect(()=>{
    document.title=selected?`${selected.title} | OSI Knowledge Center`:'Knowledge Center | Output Security Institute'
    const meta=document.querySelector('meta[name="description"]')
    if(meta) meta.setAttribute('content',selected?`Source record and OSI relevance for ${selected.title}.`:'Authoritative sources, evidence, and practical guidance for output security, organized by provenance and OICC domain.')
  },[selected])
  if(slug) return selected?<KnowledgeResourceDetail item={selected}/>:<KnowledgeNotFound/>
  const options={
    category:knowledgeCategories,
    authority:[...new Set(knowledgeResources.map(x=>x.authority))],
    domain:[...new Set(knowledgeResources.flatMap(x=>x.domains))],
    industry:[...new Set(knowledgeResources.map(x=>x.industry))]
  }
  const search=query.trim().toLowerCase()
  const visible=knowledgeResources.filter(item=>
    Object.entries(filters).every(([key,value])=>value==='All'||(key==='domain'?item.domains.includes(value):item[key]===value))&&
    (!search||[item.title,item.source,item.category,item.authority,item.type,item.summary,item.relevance,item.industry,item.jurisdiction,...item.domains].filter(Boolean).join(' ').toLowerCase().includes(search))
  )
  const clear=()=>{setQuery('');setFilters({category:'All',authority:'All',domain:'All',industry:'All'})}
  const active=query||Object.values(filters).some(value=>value!=='All')
  return <div className="kc-page"><Header/><main>
    <section className="kc-hero"><a href="/" className="kc-back"><ArrowLeft size={15}/> Output Security Institute</a><div className="kc-kicker">OSI Knowledge Center</div><h1>Evidence, guidance, and authoritative sources for output security.</h1><div className="kc-hero-copy"><p>OSI organizes standards, regulatory material, security advisories, research, and independent guidance relevant to systems that create, move, and manage physical information.</p><strong>Source authority matters.</strong><p>A government requirement, security advisory, research paper, manufacturer notice, and OSI interpretation should not be presented as though they are equivalent.</p></div></section>

    <section className="kc-authority" aria-labelledby="authority-heading"><div><span>Provenance before interpretation</span><h2 id="authority-heading">Understand what a source is before deciding how to use it.</h2><p>These classifications clarify provenance and context. They are not presented as a universal legal hierarchy.</p></div><ol>{[
      ['Primary authority','Official standards, requirements, regulations, and government source material.'],
      ['Authoritative guidance','Official government, framework, or sector guidance.'],
      ['Security / technical source','Official advisories and primary technical notices.'],
      ['Research / evidence','Technical research, analysis, reports, and documented evidence.'],
      ['OSI interpretation','Independent OSI material that explains or applies information to output security.']
    ].map(([name,text],i)=><li key={name}><span>{String(i+1).padStart(2,'0')}</span><div><strong>{name}</strong><p>{text}</p></div></li>)}</ol></section>

    <section className="kc-library" aria-labelledby="library-heading"><div className="kc-library-head"><div><span>Resource index</span><h2 id="library-heading">The currently verified library.</h2></div><p>External source language and OSI interpretation are identified separately. Each OICC relationship is an OSI relevance judgment—not an endorsement by the issuing organization.</p></div>
      <div className="kc-toolbar">
        <label className="kc-search"><span>Search resources</span><div><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Title, source, subject, or domain"/></div></label>
        <div className="kc-filter-grid">{[
          ['category','Category'],['authority','Authority / source type'],['domain','OICC domain'],['industry','Operational context']
        ].map(([key,label])=><label key={key}><span>{label}</span><select value={filters[key]} onChange={e=>setFilters({...filters,[key]:e.target.value})}><option value="All">All</option>{options[key].map(value=><option key={value} value={value}>{value}</option>)}</select></label>)}</div>
      </div>
      <div className="kc-count"><span>{String(visible.length).padStart(2,'0')} indexed resources</span>{active&&<button type="button" onClick={clear}>Clear search and filters</button>}</div>
      {visible.length?<div className="kc-results">{visible.map((item,i)=><article key={item.slug}>
        <div className="kc-meta"><span>{String(i+1).padStart(2,'0')}</span><b>{item.authority}</b><span>{item.category}</span></div>
        <div className="kc-body"><small>Source / {item.source}</small><h3><a href={`/knowledge/${item.slug}`}>{item.title}</a></h3><p>{item.summary}</p><div className="kc-relevance"><strong>OSI relevance</strong><p>{item.relevance}</p></div></div>
        <div className="kc-record"><span><b>Published</b>{item.date}</span>{item.updated&&<span><b>Updated</b>{item.updated}</span>}<span><b>OSI last reviewed</b>{item.reviewed}</span><span><b>Related OICC domains</b>{item.domains.join(' · ')}</span><a href={item.url} target="_blank" rel="noreferrer" aria-label={`View original source for ${item.title} (opens in a new tab)`}>View original source <ExternalLink size={15}/></a></div>
      </article>)}</div>:<div className="kc-empty"><strong>No indexed resources match these filters.</strong><p>This means no resources in the current OSI index match—not that no authoritative resources exist.</p><button type="button" onClick={clear}>Clear search and filters</button></div>}
      <aside className="kc-disclosure"><ShieldCheck size={25}/><div><strong>Source and interpretation standard</strong><p>OSI links to the original publisher whenever possible. “OSI relevance” and “Related OICC domains” are OSI interpretation, not source language or endorsement. Inclusion does not establish compliance.</p></div></aside>
    </section>
  </main><SiteFooter/></div>
}

function KnowledgeResourceDetail({item}){
  const domainAnchors={
    'Governance & Ownership':'governance-ownership',
    'Identity & Access':'identity-access',
    'Data Protection':'data-protection',
    'Secure Configuration':'secure-configuration',
    'Visibility & Evidence':'visibility-evidence',
    'Network & Integration':'network-integration',
    'Service & Supply Chain':'service-supply-chain',
    'Recovery & Continuity':'recovery-continuity',
    'Lifecycle Assurance':'lifecycle-assurance'
  }
  return <div className="kc-page"><Header/><main className="kc-detail"><section className="kc-detail-hero"><a href="/knowledge" className="kc-back"><ArrowLeft size={15}/> Knowledge Center index</a><div className="kc-kicker">{item.authority}</div><h1>{item.title}</h1><p>{item.source}</p></section><section className="kc-detail-record"><aside><h2>Source record</h2><dl><div><dt>Issuing source</dt><dd>{item.source}</dd></div><div><dt>Authority type</dt><dd>{item.authority}</dd></div><div><dt>Resource type</dt><dd>{item.type}</dd></div><div><dt>Category</dt><dd>{item.category}</dd></div><div><dt>Published</dt><dd>{item.date}</dd></div>{item.updated&&<div><dt>Updated</dt><dd>{item.updated}</dd></div>}<div><dt>OSI last reviewed</dt><dd>{item.reviewed}</dd></div>{item.status&&<div><dt>Status</dt><dd>{item.status}</dd></div>}{item.jurisdiction&&<div><dt>Jurisdiction</dt><dd>{item.jurisdiction}</dd></div>}<div><dt>Operational context</dt><dd>{item.industry}</dd></div></dl><a href={item.url} target="_blank" rel="noreferrer" aria-label={`View original source for ${item.title} (opens in a new tab)`}>View original source <ExternalLink size={16}/></a></aside><article><section><span>Source</span><h2>What the resource addresses</h2><p>{item.summary}</p></section><section className="kc-detail-relevance"><span>OSI relevance</span><h2>Why OSI indexed this</h2><p>{item.relevance}</p></section><section><span>OSI mapping</span><h2>Related OICC domains</h2><ul>{item.domains.map(domain=><li key={domain}><a href={`/oicc#${domainAnchors[domain]}`}>{domain}</a></li>)}</ul><p className="kc-note">This relationship is assigned by OSI. It does not indicate that the issuing organization references or endorses OICC.</p></section></article></section></main><SiteFooter/></div>
}

function KnowledgeNotFound(){return <div className="kc-page"><Header/><main><section className="kc-not-found"><span>Knowledge Center</span><h1>Resource not found.</h1><p>This record is not part of the currently verified OSI index.</p><a href="/knowledge">Return to the resource index <ArrowRight size={17}/></a></section></main><SiteFooter/></div>}

function BriefingsPage(){
  return <div className="brief-page"><Header/><main>
    <section className="brief-hero">
      <a href="/" className="kc-back"><ArrowLeft size={15}/> Output Security Institute</a>
      <div className="eyebrow"><span></span> Primary-source developments for output environments</div>
      <h1>OSI Security<br/><em>Brief.</em></h1>
      <div className="brief-hero-meta"><span><CalendarDays size={17}/> December 18, 2026</span><span>Current security review</span><span>Two material developments</span></div>
      <p>OSI identifies developments that deserve attention, explains why they matter to output systems and physical information, and distinguishes confirmed facts from OSI interpretation.</p>
    </section>

    <section className="brief-editorial">
      <strong>Editorial standard</strong>
      <p>OSI prioritizes authoritative primary sources, excludes routine promotion and recycled commentary, and states when a conclusion is an inference rather than source language. Inclusion does not establish endorsement or compliance.</p>
    </section>

    <section className="brief-none section">
      <div className="section-number">DECEMBER 18 CURRENT REVIEW</div>
      <h2>Two developments met the publication threshold.</h2>
      <p>A critical production print-server patch and a HIPAA risk-analysis settlement met the publication threshold.</p>
    </section>

    <section className="brief-list">
      {december18Brief.map((item,i)=><article className="brief-item" key={item.title}>
        <div className="brief-index"><span>{String(i+1).padStart(2,'0')}</span><small>{item.category}</small></div>
        <div className="brief-content"><h2>{item.title}</h2>
          <div className="brief-fact"><strong>Confirmed</strong><p>{item.confirmed}</p></div>
          {item.inference&&<div className="brief-inference"><strong>OSI inference</strong><p>{item.inference}</p></div>}
          <div className="brief-why"><strong>Why it matters</strong><p>{item.why}</p></div>
          <div className="brief-implication"><strong>Assessment application</strong><p>{item.implication}</p></div>

        </div>
        <div className="brief-sources"><a href={item.url} target="_blank" rel="noreferrer">{item.source} <ExternalLink size={14}/></a>{item.url2&&<a href={item.url2} target="_blank" rel="noreferrer">{item.source2} <ExternalLink size={14}/></a>}</div>
      </article>)}
    </section>
    <section className="brief-none section">
      <div className="section-number">DECEMBER 12–18</div>
      <h2>No other material developments identified.</h2>
      <p>No material update was identified in printer or MFP firmware, NIST SP 800-171 or CMMC, other output-relevant regulated-environment changes, Zero Trust, Windows Protected Print or Windows Ready Print, IPP standards, or confirmed output-device data exposure.</p>
    </section>

    <section className="brief-none section">
      <div className="section-number">DECEMBER 11 REVIEW — PRESERVED</div>
      <h2>One development met the publication threshold.</h2>
      <p>PaperCut added a fix for its previously disclosed bundled Java vulnerability to the NG/MF 25.x release line.</p>
    </section>

    <section className="brief-list">
      {december11Brief.map((item,i)=><article className="brief-item" key={item.title}>
        <div className="brief-index"><span>{String(i+1).padStart(2,'0')}</span><small>{item.category}</small></div>
        <div className="brief-content"><h2>{item.title}</h2>
          <div className="brief-fact"><strong>Confirmed</strong><p>{item.confirmed}</p></div>
          {item.inference&&<div className="brief-inference"><strong>OSI inference</strong><p>{item.inference}</p></div>}
          <div className="brief-why"><strong>Why it matters</strong><p>{item.why}</p></div>
          <div className="brief-implication"><strong>Assessment application</strong><p>{item.implication}</p></div>

        </div>
        <div className="brief-sources"><a href={item.url} target="_blank" rel="noreferrer">{item.source} <ExternalLink size={14}/></a>{item.url2&&<a href={item.url2} target="_blank" rel="noreferrer">{item.source2} <ExternalLink size={14}/></a>}</div>
      </article>)}
    </section>
    <section className="brief-none section">
      <div className="section-number">DECEMBER 5–11</div>
      <h2>No other material developments identified.</h2>
      <p>No material update was identified in printer or MFP firmware, NIST SP 800-171 or CMMC, HIPAA or other regulated environments, Zero Trust, Windows Protected Print or Windows Ready Print, IPP standards, or confirmed output-device data exposure.</p>
    </section>

    <section className="brief-none section">
      <div className="section-number">DECEMBER 4 REVIEW — PRESERVED</div>
      <h2>Two developments met the publication threshold.</h2>
      <p>A production print-server patch and a HIPAA risk-analysis enforcement action met the publication threshold.</p>
    </section>

    <section className="brief-list">
      {december4Brief.map((item,i)=><article className="brief-item" key={item.title}>
        <div className="brief-index"><span>{String(i+1).padStart(2,'0')}</span><small>{item.category}</small></div>
        <div className="brief-content"><h2>{item.title}</h2>
          <div className="brief-fact"><strong>Confirmed</strong><p>{item.confirmed}</p></div>
          {item.inference&&<div className="brief-inference"><strong>OSI inference</strong><p>{item.inference}</p></div>}
          <div className="brief-why"><strong>Why it matters</strong><p>{item.why}</p></div>
          <div className="brief-implication"><strong>Assessment application</strong><p>{item.implication}</p></div>

        </div>
        <div className="brief-sources"><a href={item.url} target="_blank" rel="noreferrer">{item.source} <ExternalLink size={14}/></a>{item.url2&&<a href={item.url2} target="_blank" rel="noreferrer">{item.source2} <ExternalLink size={14}/></a>}</div>
      </article>)}
    </section>
    <section className="brief-none section">
      <div className="section-number">NOVEMBER 28–DECEMBER 4</div>
      <h2>No other material developments.</h2>
      <p>No material update was identified in NIST SP 800-171 or CMMC, general Zero Trust guidance, Windows Protected Print or Windows Ready Print, IPP standards, printer or MFP firmware vulnerabilities, or confirmed output-device data exposure. No additional regulated-environment development met the threshold.</p>
    </section>

    <section className="brief-none section">
      <div className="section-number">NOVEMBER 20 REVIEW — PRESERVED</div>
      <h2>One development met the publication threshold.</h2>
      <p>CISA warned of a critical vulnerability in certain Java runtimes. The output-security significance is the need to account for bundled runtimes in print-management and document-workflow infrastructure; no printer-specific impact is asserted without manufacturer evidence.</p>
    </section>

    <section className="brief-list">
      {november20Brief.map((item,i)=><article className="brief-item" key={item.title}>
        <div className="brief-index"><span>{String(i+1).padStart(2,'0')}</span><small>{item.category}</small></div>
        <div className="brief-content"><h2>{item.title}</h2>
          <div className="brief-fact"><strong>Confirmed</strong><p>{item.confirmed}</p></div>
          {item.inference&&<div className="brief-inference"><strong>OSI inference</strong><p>{item.inference}</p></div>}
          <div className="brief-why"><strong>Why it matters</strong><p>{item.why}</p></div>

        </div>
        <div className="brief-sources"><a href={item.url} target="_blank" rel="noreferrer">{item.source} <ExternalLink size={14}/></a>{item.url2&&<a href={item.url2} target="_blank" rel="noreferrer">{item.source2} <ExternalLink size={14}/></a>}</div>
      </article>)}
    </section>

    <section className="brief-none section">
      <div className="section-number">NOVEMBER 13 REVIEW — PRESERVED</div>
      <h2>One development met the publication threshold.</h2>
      <p>Xerox published a product-specific impact analysis and corrected firmware for a critical Brotli decoder vulnerability embedded in the Chromium WebView component used by numerous Xerox and Lexmark output devices.</p>
    </section>

    <section className="brief-list">
      {november13Brief.map((item,i)=><article className="brief-item" key={item.title}>
        <div className="brief-index"><span>{String(i+1).padStart(2,'0')}</span><small>{item.category}</small></div>
        <div className="brief-content"><h2>{item.title}</h2>
          <div className="brief-fact"><strong>Confirmed</strong><p>{item.confirmed}</p></div>
          {item.inference&&<div className="brief-inference"><strong>OSI inference</strong><p>{item.inference}</p></div>}
          <div className="brief-why"><strong>Why it matters</strong><p>{item.why}</p></div>
          <div className="brief-implication"><strong>Specific OSI / Matrix application</strong><p>{item.implication}</p></div>
        </div>
        <div className="brief-sources"><a href={item.url} target="_blank" rel="noreferrer">{item.source} <ExternalLink size={14}/></a>{item.url2&&<a href={item.url2} target="_blank" rel="noreferrer">{item.source2} <ExternalLink size={14}/></a>}</div>
      </article>)}
    </section>

    <section className="brief-none section">
      <div className="section-number">NOVEMBER 13 REVIEW</div>
      <h2>No other material developments.</h2>
      <p>No additional authoritative development meeting OSI’s threshold was identified from November 7 through November 13 in NIST SP 800-171; CMMC or DFARS; HIPAA or other regulated-environment enforcement; general Zero Trust guidance; Windows Protected Print Mode or Windows Ready Print; PWG or IPP standards; device-data exposure advisories; or print-management server vulnerabilities. Xerox XRX26-019 is a routine FreeFlow Print Server maintenance bulletin and does not independently warrant inclusion.</p>
    </section>

    <section className="brief-none section">
      <div className="section-number">NOVEMBER 6 REVIEW — PRESERVED</div>
      <h2>Two developments met the publication threshold.</h2>
      <p>Xerox began releasing product-specific PHP2Shell patches, converting part of the active-exploitation incident into a verifiable remediation requirement. PWG advanced IPP Firmware Update Extensions v1.0 to Stable Draft status after prototype implementation work.</p>
    </section>

    <section className="brief-list">
      {november6Brief.map((item,i)=><article className="brief-item" key={item.title}>
        <div className="brief-index"><span>{String(i+1).padStart(2,'0')}</span><small>{item.category}</small></div>
        <div className="brief-content"><h2>{item.title}</h2>
          <div className="brief-fact"><strong>Confirmed</strong><p>{item.confirmed}</p></div>
          {item.inference&&<div className="brief-inference"><strong>OSI inference</strong><p>{item.inference}</p></div>}
          <div className="brief-why"><strong>Why it matters</strong><p>{item.why}</p></div>
          <div className="brief-implication"><strong>Specific OSI / Matrix application</strong><p>{item.implication}</p></div>
        </div>
        <div className="brief-sources"><a href={item.url} target="_blank" rel="noreferrer">{item.source} <ExternalLink size={14}/></a>{item.url2&&<a href={item.url2} target="_blank" rel="noreferrer">{item.source2} <ExternalLink size={14}/></a>}</div>
      </article>)}
    </section>

    <section className="brief-none section">
      <div className="section-number">NOVEMBER 6 REVIEW</div>
      <h2>No other material developments.</h2>
      <p>No additional authoritative development meeting OSI’s threshold was identified from October 31 through November 6 in NIST SP 800-171; CMMC or DFARS; HIPAA or other regulated-environment enforcement; general Zero Trust guidance; Windows Protected Print Mode or Windows Ready Print; new device-data exposure advisories; or print-management server vulnerabilities. The October 29 HHS ransomware settlement was covered in the October 30 edition and is not repeated.</p>
    </section>

    <section className="brief-none section">
      <div className="section-number">OCTOBER 30 REVIEW — PRESERVED</div>
      <h2>Two developments met the publication threshold.</h2>
      <p>Xerox confirmed that actively exploited PHP2Shell vulnerabilities affect specific printers, MFPs, and Fiery Digital Front Ends. HHS OCR issued a new ransomware settlement that gives current enforcement weight to comprehensive ePHI flow mapping and regular review of system activity.</p>
    </section>

    <section className="brief-list">
      {october30Brief.map((item,i)=><article className="brief-item" key={item.title}>
        <div className="brief-index"><span>{String(i+1).padStart(2,'0')}</span><small>{item.category}</small></div>
        <div className="brief-content"><h2>{item.title}</h2>
          <div className="brief-fact"><strong>Confirmed</strong><p>{item.confirmed}</p></div>
          {item.inference&&<div className="brief-inference"><strong>OSI inference</strong><p>{item.inference}</p></div>}
          <div className="brief-why"><strong>Why it matters</strong><p>{item.why}</p></div>
          <div className="brief-implication"><strong>Specific OSI / Matrix application</strong><p>{item.implication}</p></div>
        </div>
        <div className="brief-sources"><a href={item.url} target="_blank" rel="noreferrer">{item.source} <ExternalLink size={14}/></a>{item.url2&&<a href={item.url2} target="_blank" rel="noreferrer">{item.source2} <ExternalLink size={14}/></a>}</div>
      </article>)}
    </section>

    <section className="brief-none section">
      <div className="section-number">OCTOBER 30 REVIEW</div>
      <h2>No other material developments.</h2>
      <p>No additional development meeting OSI’s publication threshold was identified from October 24 through October 30 in NIST SP 800-171; CMMC or DFARS; Windows Protected Print or Microsoft IPP; new PWG or IPP standards; general Zero Trust guidance; confirmed output-device data exposure; or other regulated environments.</p>
    </section>

    <section className="brief-none section">
      <div className="section-number">OCTOBER 23 REVIEW — PRESERVED</div>
      <h2>No material developments.</h2>
      <p>No development published from October 17 through October 23 met OSI’s publication threshold. NIST released draft SP 800-100 Rev. 1 on October 21 and draft SP 800-221 Rev. 1 on October 22. Both are broad cybersecurity and ICT risk-governance publications; neither changes NIST SP 800-171, CMMC, print-security requirements, or output-endpoint controls.</p>
      <p><a href="https://csrc.nist.gov/pubs/sp/800/100/r1/ipd" target="_blank" rel="noreferrer">NIST SP 800-100 Rev. 1 initial public draft <ExternalLink size={14}/></a> <span aria-hidden="true">·</span> <a href="https://csrc.nist.gov/pubs/sp/800/221/r1/ipd" target="_blank" rel="noreferrer">NIST SP 800-221 Rev. 1 initial public draft <ExternalLink size={14}/></a></p>
      <p>No material development was identified in output security and print endpoints; device-data exposure; NIST SP 800-171; CMMC and DFARS; HIPAA and regulated environments; Zero Trust; Windows Protected Print and Microsoft IPP; or IPP and PWG standards.</p>
    </section>

    <section className="brief-none section">
      <div className="section-number">OCTOBER 16 REVIEW — PRESERVED</div>
      <h2>No material developments.</h2>
      <p>No development meeting OSI’s publication threshold was identified from October 10 through October 16 in print endpoints or print-management vulnerabilities; device-data exposure; NIST SP 800-171; CMMC or DFARS; HIPAA or other regulated environments; general Zero Trust guidance; Windows Protected Print or Microsoft IPP; or PWG standards.</p>
    </section>

    <section className="brief-none section">
      <div className="section-number">OCTOBER 9 REVIEW — PRESERVED</div>
      <h2>One development met the publication threshold.</h2>
      <p>HHS OCR’s Shen Smiles settlement is a new HIPAA Privacy Rule enforcement action with direct relevance to the custody, availability, and safeguarding of physical records. It is not a new regulation or Security Rule requirement.</p>
    </section>

    <section className="brief-list">
      {october9Brief.map((item,i)=><article className="brief-item" key={item.title}>
        <div className="brief-index"><span>{String(i+1).padStart(2,'0')}</span><small>{item.category}</small></div>
        <div className="brief-content"><h2>{item.title}</h2>
          <div className="brief-fact"><strong>Confirmed</strong><p>{item.confirmed}</p></div>
          {item.inference&&<div className="brief-inference"><strong>OSI inference</strong><p>{item.inference}</p></div>}
          <div className="brief-why"><strong>Why it matters</strong><p>{item.why}</p></div>
          <div className="brief-implication"><strong>Specific OSI / Matrix application</strong><p>{item.implication}</p></div>
        </div>
        <div className="brief-sources"><a href={item.url} target="_blank" rel="noreferrer">{item.source} <ExternalLink size={14}/></a>{item.url2&&<a href={item.url2} target="_blank" rel="noreferrer">{item.source2} <ExternalLink size={14}/></a>}</div>
      </article>)}
    </section>

    <section className="brief-none section">
      <div className="section-number">OCTOBER 9 REVIEW</div>
      <h2>No other material developments.</h2>
      <p>No additional development meeting OSI's publication threshold was identified from October 3 through October 9 in printer, MFP, or print-management vulnerabilities; NIST SP 800-171 or CMMC requirements; HIPAA Security Rule requirements; general Zero Trust guidance; Windows Protected Print Mode or Microsoft IPP; new PWG or IPP standards; or output-device data-exposure advisories.</p>
    </section>

    <section className="brief-none section">
      <div className="section-number">OCTOBER 2 REVIEW — PRESERVED</div>
      <h2>One development met the publication threshold.</h2>
      <p>PaperCut disclosed four additional vulnerabilities affecting NG/MF and the Hive Embedded Application for Ricoh. The vendor reported no evidence of exploitation.</p>
    </section>

    <section className="brief-list">
      {october2Brief.map((item,i)=><article className="brief-item" key={item.title}>
        <div className="brief-index"><span>{String(i+1).padStart(2,'0')}</span><small>{item.category}</small></div>
        <div className="brief-content"><h2>{item.title}</h2>
          <div className="brief-fact"><strong>Confirmed</strong><p>{item.confirmed}</p></div>
          {item.inference&&<div className="brief-inference"><strong>OSI inference</strong><p>{item.inference}</p></div>}
          <div className="brief-why"><strong>Why it matters</strong><p>{item.why}</p></div>
          <div className="brief-implication"><strong>Specific OSI / Matrix application</strong><p>{item.implication}</p></div>
        </div>
        <div className="brief-sources"><a href={item.url} target="_blank" rel="noreferrer">{item.source} <ExternalLink size={14}/></a>{item.url2&&<a href={item.url2} target="_blank" rel="noreferrer">{item.source2} <ExternalLink size={14}/></a>}</div>
      </article>)}
    </section>

    <section className="brief-none section">
      <div className="section-number">OCTOBER 2 REVIEW — PRESERVED</div>
      <h2>No other material developments.</h2>
      <p>No additional development meeting OSI's publication threshold was identified from September 26 through October 2 in printer or MFP firmware vulnerabilities; NIST SP 800-171 or CMMC requirements; HIPAA or other regulated-environment requirements; general Zero Trust guidance; Windows Protected Print Mode or Microsoft IPP; new PWG or IPP standards; or output-device data-exposure advisories.</p>
    </section>

    <section className="brief-none section">
      <div className="section-number">SEPTEMBER 25 REVIEW — PRESERVED</div>
      <h2>One development met the publication threshold.</h2>
      <p>CISA's CVE Quality Era framework is relevant to the evidence organizations rely on when evaluating output-device vulnerabilities. It is not a print-specific advisory, regulatory requirement, or product-security standard.</p>
    </section>

    <section className="brief-list">
      {september25Brief.map((item,i)=><article className="brief-item" key={item.title}>
        <div className="brief-index"><span>{String(i+1).padStart(2,'0')}</span><small>{item.category}</small></div>
        <div className="brief-content"><h2>{item.title}</h2>
          <div className="brief-fact"><strong>Confirmed</strong><p>{item.confirmed}</p></div>
          {item.inference&&<div className="brief-inference"><strong>OSI inference</strong><p>{item.inference}</p></div>}
          <div className="brief-why"><strong>Why it matters</strong><p>{item.why}</p></div>
          <div className="brief-implication"><strong>Specific OSI / Matrix application</strong><p>{item.implication}</p></div>
        </div>
        <div className="brief-sources"><a href={item.url} target="_blank" rel="noreferrer">{item.source} <ExternalLink size={14}/></a>{item.url2&&<a href={item.url2} target="_blank" rel="noreferrer">{item.source2} <ExternalLink size={14}/></a>}</div>
      </article>)}
    </section>

    <section className="brief-none section">
      <div className="section-number">SEPTEMBER 25 REVIEW</div>
      <h2>No other material developments.</h2>
      <p>No other development meeting OSI's publication threshold was identified from September 22 through September 25 in printer, MFP, or print-management vulnerabilities; NIST SP 800-171 or CMMC requirements; HIPAA or other regulated-environment requirements; Zero Trust guidance directly affecting output systems; Windows Protected Print Mode or Microsoft IPP; new PWG or IPP standards; or output-device data-exposure advisories. The prior PaperCut incident remains operationally important but had no sufficiently material new development to justify repetition.</p>
    </section>

    <section className="brief-none section">
      <div className="section-number">SEPTEMBER 21 REVIEW — PRESERVED</div>
      <h2>No material development met the publication threshold.</h2>
      <p>OSI reviewed developments published after the September 11 edition through September 21. No authoritative change warranted a new article in print-device or print-endpoint vulnerabilities, NIST SP 800-171 or CMMC requirements, HIPAA or other regulated-environment requirements, Windows Protected Print Mode or Microsoft IPP implementation, IPP standards, general Zero Trust guidance, or output-device data exposure. Routine vendor promotion, unrelated vulnerabilities, and repeated PaperCut commentary were excluded.</p>
    </section>

    <section className="brief-none section">
      <div className="section-number">SEPTEMBER 11 EDITION — PRESERVED</div>
      <h2>Previous material development.</h2>
    </section>

    <section className="brief-list">
      {september11Brief.map((item,i)=><article className="brief-item" key={item.title}>
        <div className="brief-index"><span>{String(i+1).padStart(2,'0')}</span><small>{item.category}</small></div>
        <div className="brief-content"><h2>{item.title}</h2>
          <div className="brief-fact"><strong>Confirmed</strong><p>{item.confirmed}</p></div>
          {item.inference&&<div className="brief-inference"><strong>OSI inference</strong><p>{item.inference}</p></div>}
          <div className="brief-why"><strong>Why it matters</strong><p>{item.why}</p></div>
          <div className="brief-implication"><strong>Specific OSI / Matrix application</strong><p>{item.implication}</p></div>
        </div>
        <div className="brief-sources"><a href={item.url} target="_blank" rel="noreferrer">{item.source} <ExternalLink size={14}/></a>{item.url2&&<a href={item.url2} target="_blank" rel="noreferrer">{item.source2} <ExternalLink size={14}/></a>}</div>
      </article>)}
    </section>

    <section className="brief-none section">
      <div className="section-number">SEPTEMBER 11 REVIEW</div>
      <h2>No other material developments.</h2>
      <p>No additional development meeting OSI's publication threshold was identified from September 5 through September 11 in printer or MFP firmware vulnerabilities, NIST SP 800-171 or CMMC requirements, HIPAA or other regulated-environment requirements, Windows Protected Print Mode or Microsoft IPP implementation, new IPP standards, general Zero Trust guidance, or output-device data-exposure advisories.</p>
    </section>

    <section className="brief-none section">
      <div className="section-number">SEPTEMBER 3 SECURITY UPDATE — PRESERVED</div>
      <h2>Previous urgent development.</h2>
    </section>

    <section className="brief-list">
      {september3Brief.map((item,i)=><article className="brief-item" key={item.title}>
        <div className="brief-index"><span>{String(i+1).padStart(2,'0')}</span><small>{item.category}</small></div>
        <div className="brief-content"><h2>{item.title}</h2>
          <div className="brief-fact"><strong>Confirmed</strong><p>{item.confirmed}</p></div>
          {item.inference&&<div className="brief-inference"><strong>OSI inference</strong><p>{item.inference}</p></div>}
          <div className="brief-why"><strong>Why it matters</strong><p>{item.why}</p></div>
          <div className="brief-implication"><strong>Specific OSI / Matrix application</strong><p>{item.implication}</p></div>
        </div>
        <div className="brief-sources"><a href={item.url} target="_blank" rel="noreferrer">{item.source} <ExternalLink size={14}/></a>{item.url2&&<a href={item.url2} target="_blank" rel="noreferrer">{item.source2} <ExternalLink size={14}/></a>}</div>
      </article>)}
    </section>

    <section className="brief-none section">
      <div className="section-number">AUGUST 28 EDITION — PRESERVED</div>
      <h2>Previous material development.</h2>
    </section>

    <section className="brief-list">
      {august28Brief.map((item,i)=><article className="brief-item" key={item.title}>
        <div className="brief-index"><span>{String(i+1).padStart(2,'0')}</span><small>{item.category}</small></div>
        <div className="brief-content"><h2>{item.title}</h2>
          <div className="brief-fact"><strong>Confirmed</strong><p>{item.confirmed}</p></div>
          {item.inference&&<div className="brief-inference"><strong>OSI inference</strong><p>{item.inference}</p></div>}
          <div className="brief-why"><strong>Why it matters</strong><p>{item.why}</p></div>
          <div className="brief-implication"><strong>Specific OSI / Matrix application</strong><p>{item.implication}</p></div>
        </div>
        <div className="brief-sources"><a href={item.url} target="_blank" rel="noreferrer">{item.source} <ExternalLink size={14}/></a>{item.url2&&<a href={item.url2} target="_blank" rel="noreferrer">{item.source2} <ExternalLink size={14}/></a>}</div>
      </article>)}
    </section>

    <section className="brief-none section">
      <div className="section-number">AUGUST 21 EDITION — PRESERVED</div>
      <h2>Previous material developments.</h2>
    </section>

    <section className="brief-list">
      {august21Brief.map((item,i)=><article className="brief-item" key={item.title}>
        <div className="brief-index"><span>{String(i+1).padStart(2,'0')}</span><small>{item.category}</small></div>
        <div className="brief-content"><h2>{item.title}</h2>
          <div className="brief-fact"><strong>Confirmed</strong><p>{item.confirmed}</p></div>
          {item.inference&&<div className="brief-inference"><strong>OSI inference</strong><p>{item.inference}</p></div>}
          <div className="brief-why"><strong>Why it matters</strong><p>{item.why}</p></div>
          <div className="brief-implication"><strong>Specific OSI / Matrix application</strong><p>{item.implication}</p></div>
        </div>
        <div className="brief-sources"><a href={item.url} target="_blank" rel="noreferrer">{item.source} <ExternalLink size={14}/></a>{item.url2&&<a href={item.url2} target="_blank" rel="noreferrer">{item.source2} <ExternalLink size={14}/></a>}</div>
      </article>)}
    </section>

    <section className="brief-none section">
      <div className="section-number">AUGUST 14 BASELINE — PRESERVED</div>
      <h2>Previous material developments.</h2>
    </section>

    <section className="brief-list">
      {august14Brief.map((item,i)=><article className="brief-item" key={item.title}>
        <div className="brief-index"><span>{String(i+1).padStart(2,'0')}</span><small>{item.category}</small></div>
        <div className="brief-content"><h2>{item.title}</h2>
          <div className="brief-fact"><strong>Confirmed</strong><p>{item.confirmed}</p></div>
          {item.inference&&<div className="brief-inference"><strong>OSI inference</strong><p>{item.inference}</p></div>}
          <div className="brief-why"><strong>Why it matters</strong><p>{item.why}</p></div>
          <div className="brief-implication"><strong>Practical implication for output security</strong><p>{item.implication}</p></div>
        </div>
        <div className="brief-sources"><a href={item.url} target="_blank" rel="noreferrer">{item.source} <ExternalLink size={14}/></a>{item.url2&&<a href={item.url2} target="_blank" rel="noreferrer">{item.source2} <ExternalLink size={14}/></a>}</div>
      </article>)}
    </section>

    <section className="brief-none section">
      <div className="section-number">BASELINE FOR FUTURE REPORTING</div>
      <h2>The August 14 brief remains the <em>starting point.</em></h2>
      <p>The inaugural August 14 edition is preserved above as the baseline for future weekly reporting.</p>
    </section>

    <section className="brief-priorities section">
      <div className="section-number">OSI PRIORITIES ARISING FROM THIS BRIEF</div>
      <ol>
        <li><span>01</span><p>Prepare OSI comments on NIST SP 800-213 Rev. 1 before August 24.</p></li>
        <li><span>02</span><p>Publish a plain-language explanation of Windows Ready Print, IPP, Windows Protected Print Mode, and Print Support Apps.</p></li>
        <li><span>03</span><p>Explain why the CMMC pause is not a pause in the responsibility to protect covered information.</p></li>
        <li><span>04</span><p>Develop an OICC Device Data Lifecycle control objective.</p></li>
        <li><span>05</span><p>Publish a neutral case study on API authorization and independent device validation.</p></li>
      </ol>
    </section>
  </main><SiteFooter/></div>
}

const oiccDomains = [
  {
    n:'01', title:'Governance & Ownership', id:'governance-ownership',
    purpose:'Assign accountability for output systems, their data, configurations, service access, and lifecycle decisions.',
    questions:['Who owns security decisions for the complete output environment?','Are device, print-server, workflow, records, and physical-custody responsibilities documented?','Who accepts risk when an approved baseline cannot be met?'],
    evidence:['Named system and data owners','Current inventory with business purpose and location','Approved policies, risk decisions, and review records'],
    lifecycle:'Applies across the full journey. Ownership should remain clear when responsibility passes between technology, operations, service providers, records teams, and document users.'
  },
  {
    n:'02', title:'Identity & Access', id:'identity-access',
    purpose:'Control who can administer, use, release, retrieve, and service output systems and the information they handle.',
    questions:['Are user, administrator, application, and service identities distinct?','Does access reflect role, device, information sensitivity, and business need?','Can privileged and remote sessions be approved, limited, expired, and reviewed?'],
    evidence:['Role and privilege assignments','Authentication and secure-release settings','Remote-access approvals and session records'],
    lifecycle:'Most visible when information is sent, processed, and released, but it also governs who can create, retain, retrieve, administer, or destroy it.'
  },
  {
    n:'03', title:'Secure Configuration', id:'secure-configuration',
    purpose:'Establish approved baselines for protocols, ports, certificates, firmware, storage, logging, and administrative settings.',
    questions:['Is there an approved configuration baseline for each device and supporting platform?','Are unnecessary services disabled and management paths restricted?','Are firmware, certificates, protocols, and security settings reviewed after change or service?'],
    evidence:['Approved baseline and configuration exports','Firmware and certificate inventories','Change, exception, and remediation records'],
    lifecycle:'Shapes how information is sent and processed and whether residual data, exposed services, or weakened settings persist through maintenance and reassignment.'
  },
  {
    n:'04', title:'Data Protection', id:'data-protection',
    purpose:'Protect information while it is transmitted, processed, stored, printed, scanned, released, and disposed of.',
    questions:['What information can the output system receive, retain, reproduce, route, or expose?','Are transmission, local storage, release, retention, and disposal protections appropriate to sensitivity?','Can data deletion and media sanitization be verified?'],
    evidence:['Data-flow and retention documentation','Encryption, release, overwrite, and sanitization settings','Disposition certificates or verified removal records'],
    lifecycle:'Directly follows the document from creation through destruction, including temporary files, job metadata, scans, address books, logs, and physical copies.'
  },
  {
    n:'05', title:'Visibility & Evidence', id:'visibility-evidence',
    purpose:'Maintain the logs, inventories, ownership records, and event evidence needed to understand what happened and when.',
    questions:['Which security, administrative, job, and service events are recorded?','Can evidence be exported, protected, retained, correlated, and reviewed?','Would missing or truncated logs trigger investigation?'],
    evidence:['Central and device event logs','Review, alert, and incident records','Evidence-retention and time-synchronization settings'],
    lifecycle:'Provides accountability at every stage and helps reconstruct movement, access, release, service activity, retention, and final disposition.'
  },
  {
    n:'06', title:'Service & Supply Chain', id:'service-supply-chain',
    purpose:'Govern external access, replacement components, firmware sources, credentials, remote tools, and third-party dependencies.',
    questions:['Which providers, tools, components, and cloud services can affect the output environment?','Is service access customer-authorized, least-privileged, time-limited, and logged?','Are firmware provenance, vulnerability response, support life, and subcontractor responsibilities defined?'],
    evidence:['Vendor and dependency inventory','Service-access logs and approval records','Contracts, security notices, firmware sources, and support commitments'],
    lifecycle:'Affects processing, availability, stored data, and custody whenever external parties maintain, monitor, replace, return, or dispose of equipment.'
  },
  {
    n:'07', title:'Recovery & Continuity', id:'recovery-continuity',
    purpose:'Design for safe recovery, documented escalation, operational availability, and continuity when normal support is unavailable.',
    questions:['Which output functions are essential, and how long can they be unavailable?','Can secure printing, scanning, faxing, or release continue during isolation or service disruption?','Are restoration priorities, clean configurations, escalation paths, and manual alternatives tested?'],
    evidence:['Recovery and continuity procedures','Test results and corrective actions','Known-good configurations, dependencies, and escalation contacts'],
    lifecycle:'Protects authorized creation, release, and access during disruption while preventing hurried workarounds from weakening custody or data protection.'
  },
  {
    n:'08', title:'Lifecycle Assurance', id:'lifecycle-assurance',
    purpose:'Evaluate acquisition, deployment, maintenance, reassignment, decommissioning, and verified data removal as one control system.',
    questions:['Do acquisition decisions include security capabilities, support period, evidence access, and end-of-life requirements?','Are controls revalidated after deployment, repair, reassignment, or major update?','Can the organization prove secure return, reuse, sanitization, and disposal?'],
    evidence:['Security requirements and procurement evaluations','Deployment, maintenance, reassignment, and acceptance records','End-of-life inventory and verified sanitization evidence'],
    lifecycle:'Extends beyond one document to the life of the system that handles it—from selection and deployment through maintenance, reassignment, return, and disposal.'
  }
]

function SiteFooter(){
  return <footer><div className="brand footer-brand"><span className="brand-mark"><span>O</span><span>S</span><span>I</span></span><span><strong>Output Security</strong><em>Institute</em></span></div><p>Security beyond the screen.</p><nav aria-label="Institutional resources"><a href="/oicc">OICC</a><a href="/knowledge">Knowledge Center</a><a href="/standards">Standards Crosswalk</a><a href="/contexts">Operational Context</a><a href="/guidance">Practical Guidance</a><a href="/about">About</a><a href="/briefings">Security Briefings</a></nav><small>© {new Date().getFullYear()} Output Security Institute. Educational guidance only.</small></footer>
}

function NotFoundPage(){
  return <div className="not-found-page"><Header/><main id="main-content"><section className="not-found"><div className="section-number">404 / PAGE NOT FOUND</div><h1>This page is not part of the current OSI site.</h1><p>The address may be incorrect, or the resource may have moved.</p><nav aria-label="Page recovery"><a href="/">Home</a><a href="/oicc">OICC</a><a href="/knowledge">Knowledge Center</a><a href="/guidance">Practical Guidance</a></nav></section></main><SiteFooter/></div>
}

function AboutPage(){
  useEffect(()=>{
    document.title='About OSI | Output Security Institute'
    const meta=document.querySelector('meta[name="description"]')
    if(meta) meta.setAttribute('content','About the Output Security Institute, an independent educational initiative developing manufacturer-neutral output-security guidance, OICC, and transparent research methods.')
  },[])
  const model=[['Explain','Make output-security conditions understandable.'],['Organize','Structure security responsibilities through OICC.'],['Connect','Relate output-security concerns to established security principles.'],['Curate','Index authoritative sources and evidence.'],['Interpret','Explain why verified external material may matter to output environments.']]
  const method=[['Identify','Locate relevant authoritative or evidentiary material.'],['Verify','Confirm provenance, issuing organization, source location, and available metadata.'],['Classify','Identify the type and authority or context of the source.'],['Interpret','Explain its relevance to output security.'],['Connect','Where defensible, relate it to OICC or other OSI concepts.'],['Review','Maintain awareness of source changes, corrections, or superseding material.']]
  return <div className="about-page"><Header/><main>
    <section className="about-hero"><a href="/" className="kc-back"><ArrowLeft size={15}/> Output Security Institute</a><div className="about-kicker">About the Output Security Institute</div><h1>Independent guidance for the digital-to-physical information boundary.</h1><div className="about-opening"><p>The Output Security Institute develops practical, manufacturer-neutral guidance for the security, integrity, and continuity of systems that create, move, and manage physical information.</p><div><strong>OSI is an independent educational initiative.</strong><p>It is not affiliated with or endorsed by NIST. OSI does not certify products, organizations, or regulatory compliance.</p></div></div></section>
    <section className="about-independence about-section" aria-labelledby="independence-heading"><div className="about-label">Independence</div><div className="about-two"><h2 id="independence-heading">Neutrality is an analytical discipline.</h2><div><p>OSI develops guidance without favoring a particular printer, scanner, output-system manufacturer, software vendor, service provider, or commercial security product.</p><p>Independence here describes manufacturer neutrality and the separation of OSI analysis from external source authority. It is not a claim about unverified funding, governance, or commercial relationships.</p></div></div></section>
    <section className="about-scope about-section" aria-labelledby="scope-heading"><div className="about-label">Institutional scope</div><div className="about-two"><div><h2 id="scope-heading">What OSI does.</h2><p>OSI makes the output-security boundary easier to examine through five connected functions.</p></div><ol>{model.map(([name,text],i)=><li key={name}><span>{String(i+1).padStart(2,'0')}</span><div><strong>{name}</strong><p>{text}</p></div></li>)}</ol></div></section>
    <section className="about-boundaries about-section" aria-labelledby="boundaries-heading"><div className="about-label">Institutional boundaries</div><div className="about-two"><h2 id="boundaries-heading">What OSI does not do.</h2><div><p>Clear boundaries protect the authority of original sources and the responsibility of each organization.</p><ul><li>Create regulatory requirements or replace authoritative standards.</li><li>Certify compliance, products, or organizations.</li><li>Represent OSI mappings as mappings produced or approved by NIST, CISA, or another external authority.</li><li>Treat OSI interpretation as official source language.</li></ul><p className="about-nist"><strong>Specific NIST statement</strong> OSI is not affiliated with or endorsed by NIST.</p></div></div></section>
    <section className="about-method about-section" aria-labelledby="method-heading"><div className="about-label">Research and source methodology</div><h2 id="method-heading">Provenance before interpretation.</h2><ol className="about-process">{method.map(([name,text],i)=><li key={name}><span>{String(i+1).padStart(2,'0')}</span><strong>{name}</strong><p>{text}</p></li>)}</ol></section>
    <section className="about-authority about-section" aria-labelledby="authority-about-heading"><div className="about-label">Authority classifications</div><div className="about-two"><div><h2 id="authority-about-heading">Context begins with what a source is.</h2><p>OSI uses five classifications to help readers understand provenance and context. They are not a universal legal hierarchy.</p><a className="text-link dark-link" href="/knowledge">Explore the Knowledge Center <ArrowRight size={17}/></a></div><ol>{['Primary Authority','Authoritative Guidance','Security / Technical Source','Research / Evidence','OSI Interpretation'].map((name,i)=><li key={name}><span>{String(i+1).padStart(2,'0')}</span>{name}</li>)}</ol></div><p className="about-emphasis">OSI Interpretation is never presented as primary authority.</p></section>
    <section className="about-distinction about-section" aria-labelledby="distinction-heading"><div className="about-label">Source versus interpretation</div><h2 id="distinction-heading">Three layers. Three different meanings.</h2><div className="about-layers"><article><span>01 / Source</span><h3>What the issuing organization says.</h3></article><article><span>02 / OSI interpretation</span><h3>Why OSI believes it matters to output security.</h3></article><article><span>03 / OSI mapping</span><h3>How OSI relates that material to its own framework.</h3></article></div></section>
    <section className="about-mapping about-section" aria-labelledby="mapping-heading"><div className="about-label">Standards-mapping methodology</div><div className="about-two"><div><h2 id="mapping-heading">Mapping is interpretation, not endorsement.</h2><p>OSI begins with authoritative external material, identifies a related security condition, examines its relevance to an OICC domain, classifies the relationship, and preserves access to the original source.</p><a className="text-link dark-link" href="/standards">Review the Standards Crosswalk <ArrowRight size={17}/></a></div><div className="about-relationships"><p><strong>Direct</strong>A clear relationship to the OICC condition.</p><p><strong>Supporting</strong>Material that helps implement or understand the condition.</p><p><strong>Contextual</strong>Related background that informs the condition.</p><small>These relationship classifications are OSI interpretations. They are not created or approved by the external issuing organization.</small></div></div></section>
    <section className="about-oicc about-section" aria-labelledby="oicc-status-heading"><div className="about-label">OICC status and governance</div><div className="about-two"><div><span className="about-status">OICC v1.0 / Foundational Draft</span><h2 id="oicc-status-heading">OSI-developed guidance.</h2></div><div><p>OICC organizes output-security responsibilities into eight connected control domains. It is not presented as an industry, consensus, government, regulatory, or certification framework.</p><p>Its content may evolve as OSI analysis, evidence, and authoritative external material develop.</p><a className="text-link dark-link" href="/oicc">Examine the OICC framework <ArrowRight size={17}/></a></div></div></section>
    <section className="about-revisions about-section" aria-labelledby="revisions-heading"><div className="about-label">Corrections and revisions</div><div className="about-two"><div><h2 id="revisions-heading">Material changes should become traceable.</h2><p>OSI intends to correct material when a factual error is identified, a source changes materially or is superseded, a mapping requires revision, or an OSI interpretation is materially clarified.</p></div><div><div className="about-version-pattern"><span>Version</span><span>Status</span><span>Publication date</span><span>Last reviewed</span><span>Revision history</span><span>Correction notice</span></div><p>Where practical, substantive changes to versioned OSI resources should be recorded through this publication pattern. No historical correction log is implied.</p></div></div></section>
    <section className="about-limitations about-section" aria-labelledby="limitations-heading"><div className="about-label">Limitations</div><div className="about-two"><h2 id="limitations-heading">Authoritative material remains primary.</h2><div><p>Output-security conditions vary by organization and environment. OSI guidance is educational, and OSI analysis may evolve.</p><p>Organizations remain responsible for determining the legal, regulatory, contractual, and security requirements that apply to them.</p></div></div></section>
    <section className="about-contact about-section" aria-labelledby="contact-heading"><div><div className="about-label">Corrections and contribution</div><h2 id="contact-heading">Question the interpretation.<br/><em>Strengthen the record.</em></h2></div><div><p>Report a factual error, question an OSI interpretation, identify a source update, or suggest relevant authoritative material.</p><div className="about-actions"><a className="button primary" href="mailto:info@outputsecurityinstitute.org?subject=OSI correction or source update">Report a correction or source update <ArrowRight size={18}/></a><a className="text-link" href="mailto:info@outputsecurityinstitute.org?subject=Contribute to the OSI discussion">Contribute to the discussion <ArrowRight size={17}/></a></div></div></section>
  </main><SiteFooter/></div>
}

function OiccPage(){
  useEffect(()=>{
    document.title='OICC Framework | Output Security Institute'
    const meta=document.querySelector('meta[name="description"]')
    if(meta) meta.setAttribute('content','OICC is a practical, manufacturer-neutral control framework for governing output systems, physical information, service access, evidence, and lifecycle risk.')
  },[])
  return <div className="oicc-page" id="top"><Header/><main>
    <section className="oicc-hero">
      <div className="oicc-kicker">Operational Infrastructure Critical Controls</div>
      <div className="oicc-hero-grid"><div><h1>OICC</h1><p className="oicc-lede">A practical control framework for output security.</p></div><div className="oicc-version"><span>OICC v1.0</span><strong>Foundational draft</strong><p>Independent, manufacturer-neutral guidance for examining output systems as connected infrastructure and as a physical information boundary.</p></div></div>
    </section>

    <nav className="oicc-anchor-nav" aria-label="OICC page sections"><a href="#logic">Control logic</a><a href="#framework-index">Eight domains</a><a href="#standards-relationship">Standards relationship</a><a href="#evidence">Evidence</a><a href="#version">Version</a></nav>

    <section className="oicc-logic oicc-section" id="logic">
      <div className="oicc-section-label">How to use OICC</div>
      <div className="oicc-logic-line" aria-label="Understand, assign, control, evidence"><span><b>01</b>Understand</span><i aria-hidden="true">→</i><span><b>02</b>Assign</span><i aria-hidden="true">→</i><span><b>03</b>Control</span><i aria-hidden="true">→</i><span><b>04</b>Evidence</span></div>
      <p className="oicc-logic-copy">Understand the information, systems, pathways, and consequences. Assign accountable owners. Apply controls suited to the environment. Preserve evidence that the controls exist and operate.</p>
    </section>

    <section className="oicc-bridge oicc-section">
      <div><div className="oicc-section-label">One continuous responsibility</div><h2>The lifecycle describes the journey.<br/><em>OICC organizes the controls.</em></h2></div>
      <ol aria-label="Document lifecycle">{['Created','Sent','Processed','Released','Used','Retained','Destroyed'].map((stage,i)=><li key={stage}><span>{String(i+1).padStart(2,'0')}</span>{stage}</li>)}</ol>
    </section>

    <section className="oicc-index oicc-section" id="framework-index">
      <div className="oicc-section-label">Framework index</div><div className="oicc-index-head"><h2>Eight domains.<br/><em>One control system.</em></h2><p>The domains are designed to be examined together. Each section states a purpose, practical assessment questions, examples of evidence, and its relevance to the information lifecycle.</p></div>
      <div className="oicc-index-list">{oiccDomains.map(d=><a key={d.n} href={`#${d.id}`}><span>{d.n}</span><strong>{d.title}</strong><ArrowRight size={18}/></a>)}</div>
    </section>

    <section className="oicc-domains" aria-label="OICC control domains">
      {oiccDomains.map(d=><article className="oicc-domain oicc-section" id={d.id} key={d.n}>
        <header><span>{d.n}</span><div><p>Control domain</p><h2>{d.title}</h2></div><a href="#framework-index">Index ↑</a></header>
        <p className="oicc-purpose"><strong>Purpose</strong>{d.purpose}</p>
        <div className="oicc-domain-grid"><section><h3>Assessment questions</h3><ol>{d.questions.map((q,i)=><li key={q}><span>{String(i+1).padStart(2,'0')}</span><p>{q}</p></li>)}</ol></section><section><h3>Evidence examples</h3><ul>{d.evidence.map(e=><li key={e}>{e}</li>)}</ul></section></div>
        <aside><strong>Lifecycle relevance</strong><p>{d.lifecycle}</p></aside>
      </article>)}
    </section>

    <section className="oicc-standards oicc-section" id="standards-relationship">
      <div className="oicc-section-label">Standards relationship</div><div className="oicc-standards-grid"><div><h2>Built to support interpretation—not replace authority.</h2><p>OICC helps teams apply established security principles to output devices, print infrastructure, document workflows, service pathways, and physical information.</p><strong>OSI does not create regulatory requirements or certify compliance.</strong></div><div>{mappings.map(([name,text],i)=><article key={name}><span>{String(i+1).padStart(2,'0')}</span><div><h3>{name}</h3><p>{text}</p></div></article>)}</div></div>
    </section>

    <section className="oicc-evidence oicc-section" id="evidence"><div className="oicc-section-label">Evidence philosophy</div><div><h2>A control statement is a beginning.<br/><em>Evidence makes it examinable.</em></h2><p>OICC emphasizes evidence an organization can inspect: ownership records, approved configurations, access decisions, inventories, event logs, service records, tests, exceptions, and verified disposition. The appropriate evidence depends on the environment, risk, and applicable authority.</p></div></section>

    <section className="oicc-versioning oicc-section" id="version"><div><div className="oicc-section-label">Version architecture</div><h2>Foundational draft</h2></div><div><p>OICC v1.0 establishes the framework’s eight-domain structure. Future revisions can clarify language, add implementation guidance, and document change without silently altering the framework’s meaning.</p><p>The framework is manufacturer-neutral. Technology examples may inform assessment, but no domain depends on one manufacturer, product, or service model.</p><a className="button primary" href="mailto:info@outputsecurityinstitute.org?subject=OICC foundational draft feedback">Contribute informed feedback <ArrowRight size={18}/></a></div></section>
  </main><SiteFooter/></div>
}

function StandardsPage(){
  const domainAnchors={
    'Governance & Ownership':'governance-ownership','Identity & Access':'identity-access','Secure Configuration':'secure-configuration','Data Protection':'data-protection','Visibility & Evidence':'visibility-evidence','Service & Supply Chain':'service-supply-chain','Recovery & Continuity':'recovery-continuity','Lifecycle Assurance':'lifecycle-assurance'
  }
  const [query,setQuery]=useState('')
  const [domain,setDomain]=useState('All')
  const [relationship,setRelationship]=useState('All')
  useEffect(()=>{
    document.title='Standards Crosswalk | Output Security Institute'
    const meta=document.querySelector('meta[name="description"]')
    if(meta) meta.setAttribute('content','The OSI Standards Crosswalk connects verified NIST CSF 2.0 cybersecurity outcomes to relevant OICC output-security domains without implying endorsement or compliance equivalence.')
  },[])
  const domains=[...new Set(crosswalkRecords.map(x=>x.domain))]
  const relationships=[...new Set(crosswalkRecords.map(x=>x.relationship))]
  const search=query.trim().toLowerCase()
  const visible=crosswalkRecords.filter(x=>(domain==='All'||x.domain===domain)&&(relationship==='All'||x.relationship===relationship)&&(!search||[x.id,x.title,x.domain,x.relationship,x.rationale,crosswalkSource.framework].join(' ').toLowerCase().includes(search)))
  const active=query||domain!=='All'||relationship!=='All'
  const clear=()=>{setQuery('');setDomain('All');setRelationship('All')}
  return <div className="standards-page"><Header/><main>
    <section className="sp-hero"><a href="/" className="kc-back"><ArrowLeft size={15}/> Output Security Institute</a><div className="sp-kicker">OSI Standards Crosswalk</div><h1>Connecting output security to established security principles.</h1><div className="sp-hero-grid"><p>This crosswalk helps organizations examine OICC alongside established security frameworks and authoritative guidance. It asks which established principles inform each OICC domain and why the relationship matters to output systems.</p><div><strong>Mapping is interpretation, not endorsement.</strong><p>OSI mappings identify relationships that OSI considers relevant to output security. They do not indicate that an issuing organization references, approves, or endorses OICC. OSI does not create regulatory requirements or certify compliance.</p></div></div></section>
    <section className="sp-method"><div className="sp-label">Crosswalk methodology</div><h2>Authority first. Interpretation made inspectable.</h2><div className="sp-flow">{[
      ['Source','Start with authoritative framework language.'],['Condition','Identify the security condition addressed.'],['OICC relevance','Locate the related output-security concern.'],['Relationship','Classify it as Direct, Supporting, or Contextual.'],['Evidence','Retain the authoritative source reference.']
    ].map(([title,text],i)=><div key={title}><span>{String(i+1).padStart(2,'0')}</span><strong>{title}</strong><p>{text}</p></div>)}</div></section>
    <section className="sp-index"><div className="sp-index-head"><div><div className="sp-label">Verified mapping index</div><h2>A small crosswalk with a defensible source basis.</h2></div><p>The initial release uses only exact NIST CSF 2.0 outcomes verified against the authoritative publication. Detailed mappings for additional frameworks are deferred until their source language is examined to the same standard.</p></div>
      <div className="sp-toolbar"><label className="sp-search"><span>Search mappings</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Identifier, concept, domain, or rationale"/></label><div className="sp-filters"><label><span>OICC domain</span><select value={domain} onChange={e=>setDomain(e.target.value)}><option>All</option>{domains.map(x=><option key={x}>{x}</option>)}</select></label><label><span>Relationship</span><select value={relationship} onChange={e=>setRelationship(e.target.value)}><option>All</option>{relationships.map(x=><option key={x}>{x}</option>)}</select></label></div></div>
      <div className="sp-count"><span>{String(visible.length).padStart(2,'0')} verified mappings</span>{active&&<button type="button" onClick={clear}>Clear search and filters</button>}</div>
      {visible.length?<div className="sp-records">{visible.map(x=><article className="sp-record" key={x.id}><div className="sp-source"><span>External source</span><b>{crosswalkSource.short}</b><span>{x.id}</span></div><div className="sp-concept"><span>External concept</span><h3>{x.title}</h3><div className="sp-rationale"><strong>OSI rationale</strong><p>{x.rationale}</p></div></div><div className="sp-map"><span>{x.relationship} relationship</span><a href={`/oicc#${domainAnchors[x.domain]}`}>{x.domain}</a><a href={crosswalkSource.knowledgeUrl}>View in Knowledge Center</a><a href={crosswalkSource.sourceUrl} target="_blank" rel="noreferrer" aria-label={`View original NIST source for ${x.id} (opens in a new tab)`}>View original source <ExternalLink size={15}/></a><small>Relationship classification and rationale are OSI interpretation. Direct does not mean equivalent or compliant.</small></div></article>)}</div>:<div className="sp-empty"><h3>No verified mappings match.</h3><p>No result in this index does not mean no relationship exists.</p><button type="button" onClick={clear}>Clear search and filters</button></div>}
    </section>
    <section className="sp-note"><div><div className="sp-label">Research transparency</div><h2>Source language remains primary.</h2></div><div><p>Mappings are developed by OSI and may change when external frameworks are revised or OSI analysis is updated. Users should consult the authoritative source for requirements and official guidance.</p><p>NIST SP 800-53 Rev. 5, NIST SP 800-171 Rev. 3, NIST SP 800-53A Rev. 5, and CISA Zero Trust mappings are not included in this initial set because detailed identifiers and relationships have not yet been verified to the same record-level standard.</p></div></section>
  </main><SiteFooter/></div>
}

function ContextIndexPage(){
  useEffect(()=>{
    document.title='Operational Context | Output Security Institute'
    const meta=document.querySelector('meta[name="description"]')
    if(meta) meta.setAttribute('content','Examine how the same output-security boundary encounters different workflows, custody models, users, locations, service relationships, and continuity expectations.')
  },[])
  return <div className="contexts-page"><Header/><main>
    <section className="contexts-hero"><a href="/" className="kc-back"><ArrowLeft size={15}/> Output Security Institute</a><div className="contexts-kicker">Operational Context</div><h1>The same information boundary behaves differently in different environments.</h1><div className="contexts-opening"><p>Output systems may encounter similar security conditions while operating within very different workflows, physical environments, custody models, user populations, service relationships, and availability expectations.</p><div><strong>The framework remains consistent.</strong><p>The operating conditions change. Phase 7 applies the same lifecycle and eight OICC domains without turning contextual analysis into a regulatory claim.</p></div></div>
      <div className="context-boundary" aria-label="Operational context around the digital-to-physical boundary"><span>Operating conditions</span><ol><li>Digital</li><li>Output system</li><li>Physical</li><li>Custody</li></ol><p>Who releases it? Where is it produced? Who retrieves it? What remains afterward?</p></div>
    </section>
    <section className="contexts-index" aria-labelledby="contexts-index-heading"><div className="contexts-section-label">Six operating environments</div><div className="contexts-index-intro"><h2 id="contexts-index-heading">Begin with the environment you actually operate.</h2><p>Each analysis follows the same institutional structure while surfacing conditions that are specific to the work, people, locations, and dependencies involved.</p></div><ol>{operationalContexts.map((item,i)=><li key={item.slug}><span className="context-number">{String(i+1).padStart(2,'0')}</span><div className="context-name"><small>Context</small><h3>{item.name}</h3></div><div className="context-question"><small>Operating question</small><p>{item.question}</p></div><div className="context-preview"><small>Relevant conditions</small>{item.preview.map(x=><span key={x}>{x}</span>)}</div><a href={`/contexts/${item.slug}`}>Explore {item.name}<ArrowRight size={16}/></a></li>)}</ol></section>
    <section className="context-comparison" aria-labelledby="comparison-heading"><div className="contexts-section-label">One condition / different manifestations</div><div className="contexts-index-intro"><h2 id="comparison-heading">Release and custody depend on where the boundary appears.</h2><p>This is not a risk score. It shows how a common output-security issue can present different operational questions.</p></div><div className="comparison-list">{[
      ['Healthcare','Is sensitive output released into a shared clinical or administrative workflow?'],
      ['Government & Defense','Does release reflect the organization’s authorization and information-handling decision?'],
      ['Financial Services','How is customer or transaction output controlled across distributed locations?'],
      ['Education','How is output associated with the correct user across open and shared environments?'],
      ['Manufacturing','Is the correct document or label revision released at the point of use?'],
      ['Legal & Professional','How is output associated with the intended client, matter, or recipient?']
    ].map(([name,text],i)=><article key={name}><span>{String(i+1).padStart(2,'0')}</span><h3>{name}</h3><p>{text}</p></article>)}</div></section>
    <section className="contexts-method"><div><div className="contexts-section-label">Analytical path</div><h2>From principle to operating question.</h2></div><ol><li><span>01</span><strong>General security principle</strong></li><li><span>02</span><strong>Real operating condition</strong></li><li><span>03</span><strong>Output-security question</strong></li><li><span>04</span><strong>Relevant OICC domain</strong></li></ol></section>
    <section className="contexts-boundary-note"><strong>Important boundary</strong><p>These pages provide educational security guidance. They do not determine an organization’s legal, regulatory, contractual, or compliance obligations.</p><a href="/about">Review OSI methodology and limitations <ArrowRight size={16}/></a></section>
  </main><SiteFooter/></div>
}

function ContextDetailPage({context}){
  useEffect(()=>{
    document.title=`Output Security in ${context.name} | OSI`
    const meta=document.querySelector('meta[name="description"]')
    if(meta) meta.setAttribute('content',`Operational output-security analysis for ${context.name.toLowerCase()}, including information movement, custody, lifecycle, OICC relevance, and evidence questions.`)
  },[context])
  const related=context.related.map(slug=>knowledgeResources.find(item=>item.slug===slug)).filter(Boolean)
  return <div className="context-detail-page"><Header/><main>
    <section className="context-detail-hero"><a href="/contexts" className="kc-back"><ArrowLeft size={15}/> All operational contexts</a><div className="contexts-kicker">Operational Context / {context.name}</div><h1>Output security in<br/><em>{context.name}.</em></h1><p className="context-lead">{context.question}</p><div className="context-principle"><span>Framework constant</span><strong>Eight OICC domains</strong><span>Operating variable</span><strong>{context.name} conditions</strong></div></section>
    <section className="context-narrative context-section" aria-labelledby="context-heading"><div className="context-section-label">A / Context</div><div className="context-two"><h2 id="context-heading">Begin with the operating environment.</h2><p>{context.context}</p></div></section>
    <section className="context-information context-section" aria-labelledby="information-heading"><div className="context-section-label">B / Information in motion</div><div className="context-two"><div><h2 id="information-heading">Representative information may include:</h2><p>These examples describe possible workflows, not facts about every organization in this context.</p></div><ol>{context.information.map((item,i)=><li key={item}><span>{String(i+1).padStart(2,'0')}</span>{item}</li>)}</ol></div></section>
    <section className="context-boundary-detail context-section" aria-labelledby="boundary-heading"><div className="context-section-label">C / Where the boundary appears</div><h2 id="boundary-heading">One information path. Four operating states.</h2><ol>{context.boundary.map(([name,text],i)=><li key={name}><span>{String(i+1).padStart(2,'0')}</span><h3>{name}</h3><p>{text}</p></li>)}</ol></section>
    <section className="context-conditions context-section" aria-labelledby="conditions-heading"><div className="context-section-label">D / Conditions to examine</div><div className="context-two"><h2 id="conditions-heading">Conditions worth making visible.</h2><ol>{context.conditions.map((item,i)=><li key={item}><span>{String(i+1).padStart(2,'0')}</span><p>{item}</p></li>)}</ol></div></section>
    <section className="context-lifecycle context-section" aria-labelledby="lifecycle-context-heading"><div className="context-section-label">E / Follow the lifecycle</div><div className="context-two"><div><h2 id="lifecycle-context-heading">The stages remain unchanged.</h2><p>Operational pressure changes what must be examined at each stage. The canonical lifecycle remains:</p><a href="/#lifecycle">Review the complete lifecycle <ArrowRight size={16}/></a></div><ol>{context.lifecycle.map(([stage,text])=><li key={stage}><strong>{stage}</strong><p>{text}</p></li>)}</ol></div></section>
    <section className="context-oicc context-section" aria-labelledby="oicc-context-heading"><div className="context-section-label">F / OICC relevance</div><div className="context-two"><div><h2 id="oicc-context-heading">Use the framework to organize examination.</h2><p>These relationships are OSI contextual analysis. They are not requirements, external mappings, certifications, or evidence of compliance.</p><a href="/oicc">Review the complete OICC framework <ArrowRight size={16}/></a></div><ol>{context.domains.map((key,i)=>{const domain=contextDomains[key];return <li key={key}><span>{String(i+1).padStart(2,'0')}</span><a href={`/oicc#${domain.anchor}`}>{domain.name}<ArrowRight size={14}/></a></li>})}</ol></div></section>
    <section className="context-evidence context-section" aria-labelledby="evidence-heading"><div className="context-section-label">G / Evidence questions</div><div className="context-two"><div><h2 id="evidence-heading">Ask questions that can produce evidence.</h2><p>The purpose is not to assume an answer. It is to make ownership, access, retained data, service relationships, continuity, and disposition examinable.</p></div><ol>{context.questions.map((q,i)=><li key={q}><span>Q{String(i+1).padStart(2,'0')}</span><p>{q}</p></li>)}</ol></div></section>
    <section className="context-related context-section" aria-labelledby="related-heading"><div className="context-section-label">H / Related evidence</div><div className="context-two"><div><h2 id="related-heading">Preserve the original source.</h2><p>Related material appears only where an existing verified Knowledge Center record directly supports this context.</p><a href="/knowledge">Explore the Knowledge Center <ArrowRight size={16}/></a></div>{related.length?<ol>{related.map(item=><li key={item.slug}><small>{item.authority}</small><a href={`/knowledge/${item.slug}`}>{item.title}<ArrowRight size={15}/></a></li>)}</ol>:<div className="context-research-gap"><strong>Research gap recorded</strong><p>No context-specific authoritative source is currently indexed for this environment. OSI has not substituted a loosely related source.</p></div>}</div></section>
    <section className="context-standards-note"><div><div className="context-section-label">Standards relationship</div><h2>Context does not create applicability.</h2></div><div><p>The Standards Crosswalk shows a limited set of verified relationships between NIST CSF 2.0 concepts and OICC. It does not determine which standards or requirements apply to this environment.</p><a href="/standards">Review the Standards Crosswalk <ArrowRight size={16}/></a></div></section>
    <section className="contexts-boundary-note"><strong>I / Important boundary</strong><p>This page provides educational security guidance and OSI contextual analysis. It does not determine this organization’s legal, regulatory, contractual, or compliance obligations.</p><a href="/about">Review OSI methodology and limitations <ArrowRight size={16}/></a></section>
  </main><SiteFooter/></div>
}

function ContextNotFound(){return <div className="contexts-page"><Header/><main><section className="context-not-found"><span>Operational Context</span><h1>Context not found.</h1><p>This operational context is not part of the current six-context collection.</p><a className="button primary" href="/contexts">Return to Operational Context</a></section></main><SiteFooter/></div>}

function GuidanceIndexPage(){
  useEffect(()=>{document.title='Practical Guidance | Output Security Institute';const meta=document.querySelector('meta[name="description"]');if(meta)meta.setAttribute('content','Practical, evidence-oriented field guidance from the Output Security Institute.')},[])
  return <div className="guidance-page"><Header/><main>
    <section className="g-hero"><a href="/" className="kc-back"><ArrowLeft size={15}/> Output Security Institute</a><div className="g-label">Practical Guidance</div><h1>Turn output-security questions into observable evidence.</h1><div className="g-opening"><p>OSI field guidance helps practitioners examine actual operating conditions using structured questions and evidence rather than assumptions.</p><div><strong>Evidence before conclusion.</strong><p>The objective is not to produce a score. It is to document what was observed, what evidence supports it, what remains unknown, and who owns the follow-up.</p></div></div></section>
    <section className="g-index"><div className="g-index-intro"><div><div className="g-label">Available field guidance</div><h2>One substantive starting point.</h2></div><p>The Practical Guidance collection begins intentionally with one maintained resource rather than a shelf of placeholders.</p></div><article className="g-guide-entry"><span>01 / Available</span><div><h3>{assessmentGuide.title}</h3><p>A cross-functional field guide for defining scope, asking evidence-producing questions, recording observed conditions, and assigning follow-up across 12 OSI assessment areas.</p></div><div><small>{assessmentGuide.type} / {assessmentGuide.version}</small><a href="/guidance/output-security-assessment">Open the Assessment Guide <ArrowRight size={16}/></a></div></article></section>
  </main><SiteFooter/></div>
}

function AssessmentGuidePage(){
  useEffect(()=>{document.title='Output Security Assessment Guide | OSI';const meta=document.querySelector('meta[name="description"]');if(meta)meta.setAttribute('content','An evidence-oriented Output Security Assessment Guide for examining output systems through OICC and the information lifecycle.')},[])
  const method=[['Observe','Understand the environment and workflow.'],['Ask','Use specific questions about the operating condition.'],['Verify','Inspect evidence that may support the answer.'],['Record','Document observation, evidence, uncertainty, and ownership.'],['Act','Assign correction, escalation, investigation, or later review.']]
  const start=[['Define scope','Know which sites, systems, services, workflows, parties, locations, and information are being examined.'],['Identify owners','Know who is responsible for the environment, decisions, and evidence.'],['Follow a real workflow','Choose representative information and trace it through the lifecycle.'],['Examine the 12 areas','Ask specific questions and inspect available evidence.'],['Record gaps','Distinguish what is unknown from what has been observed and supported.'],['Assign follow-up','Identify who needs to investigate or improve the condition.']]
  return <div className="guidance-page"><Header/><main>
    <section className="guide-hero"><a href="/guidance" className="kc-back"><ArrowLeft size={15}/> Practical Guidance</a><div className="g-label">{assessmentGuide.type}</div><h1>{assessmentGuide.title}</h1><div className="g-meta"><span>{assessmentGuide.status}</span><span>{assessmentGuide.version}</span><span>12 OSI assessment areas</span><span>Educational guidance</span></div><p className="guide-thesis">A practical field guide for asking better questions, identifying evidence, documenting conditions, and deciding where further investigation or improvement may be appropriate.</p><div className="guide-boundary"><strong>The objective is not to produce a score. It is to produce evidence.</strong><p>This guide is not a certification, compliance audit, regulatory assessment, penetration test, vulnerability scanner, maturity model, risk score, security guarantee, or substitute for requirements that apply to an organization.</p></div><button className="print-action" type="button" onClick={()=>window.print()} aria-label="Print the Output Security Assessment Guide"><Printer size={16}/> Print guide and worksheet</button></section>
    <nav className="guide-nav" aria-label="Assessment Guide sections"><a href="#start">Start here</a><a href="#scope">Scope</a><a href="#areas">Assessment areas</a><a href="#evidence">Evidence</a><a href="#worksheet">Worksheet</a><a href="#limitations">Limitations</a></nav>
    <section className="g-section" id="start"><div className="g-label">Field method</div><h2>Observe → Ask → Verify → Record → Act</h2><p>Use the method as one continuous examination. A checked box does not establish that a security condition exists.</p><ol className="field-method">{method.map(([name,text],i)=><li key={name}><span>{String(i+1).padStart(2,'0')}</span><strong>{name}</strong><p>{text}</p></li>)}</ol></section>
    <section className="g-section" id="scope"><div className="g-label">Start here</div><h2>Define the examination before drawing conclusions.</h2><ol className="start-steps">{start.map(([name,text],i)=><li key={name}><span>{String(i+1).padStart(2,'0')}</span><strong>{name}</strong><p>{text}</p></li>)}</ol></section>
    <section className="g-section" id="areas"><div className="g-label">12 assessment areas</div><h2>Organize the examination around observable conditions.</h2><p>These are OSI-developed assessment areas. They are not NIST controls, regulatory control families, or external standards mappings.</p><ol className="area-index">{assessmentGuide.areas.map(a=><li key={a.id}><a href={`#${a.id}`}><span>{a.n}</span>{a.title}</a></li>)}</ol></section>
    <div className="assessment-areas">{assessmentGuide.areas.map(area=><section className="assessment-area" id={area.id} key={area.id}><div className="area-head"><span>{area.n}</span><div><h2>{area.title}</h2><p>{area.purpose}</p></div></div><div className="area-grid"><div><div className="area-block"><h3>Questions to ask</h3><ol>{area.questions.map(q=><li key={q}>{q}</li>)}</ol></div><div className="area-block"><h3>Evidence to consider</h3><ul>{area.evidence.map(e=><li key={e}>{e}</li>)}</ul><p className="area-note">Examples only. Evidence must be evaluated in context; possessing an artifact does not by itself establish effective implementation.</p></div><div className="area-block"><h3>What to record</h3><p>{area.record}</p></div></div><div><div className="area-block"><h3>OICC relationship</h3><div className="area-tags">{area.oicc.map(name=><a key={name} href="/oicc">{name}</a>)}</div><p>OSI internal relationships—not external requirements or mappings.</p></div><div className="area-block"><h3>Lifecycle relevance</h3><div className="area-tags">{area.lifecycle.map(stage=><span key={stage}>{stage}</span>)}</div></div><div className="area-block"><h3>Follow-up conditions</h3><ul>{area.follow.map(item=><li key={item}>{item}</li>)}</ul><p>These observations may justify additional examination. They are not automatic findings, violations, or risk ratings.</p></div></div></div></section>)}</div>
    <section className="g-section" id="evidence"><div className="g-label">Evidence reasoning</div><h2>Record the strength and limits of what supports the conclusion.</h2><div className="evidence-levels">{[['Claim','Someone reports that a condition exists.'],['Observation','The assessor directly observes the condition.'],['Artifact','Configuration, logs, records, or other material support the observation.'],['Corroboration','Multiple evidence sources support the same conclusion.']].map(([name,text],i)=><article key={name}><span>{String(i+1).padStart(2,'0')}</span><h3>{name}</h3><p>{text}</p></article>)}</div><div className="condition-list">{conditionTerms.map(x=><span key={x}>{x}</span>)}</div><p>This vocabulary documents evidence conditions without numerical scores, grades, maturity levels, or compliance percentages.</p></section>
    <section className="g-section" id="worksheet"><div className="g-label">Printable field worksheet</div><h2>One record for each condition examined.</h2><p>This blank worksheet is designed for browser printing. OSI does not receive, store, or track responses.</p><div className="worksheet"><div className="worksheet-title"><strong>Assessment record</strong><span>Output Security Assessment Guide</span></div><div className="worksheet-grid">{['Assessment area','Question examined','Observed condition','Status / condition classification','Evidence reviewed','Evidence location / reference','Responsible owner','Follow-up required','Reviewer notes','Review date'].map((x,i)=><div className={`worksheet-field ${[1,2,4,5,7,8].includes(i)?'wide':''}`} key={x}><span>{x}</span></div>)}</div></div></section>
    <section className="g-section"><div className="g-label">Connected OSI resources</div><h2>Use each layer for its intended purpose.</h2><div className="g-connections"><a href="/oicc"><strong>OICC</strong><p>What organizations should examine.</p></a><a href="/contexts"><strong>Operational Context</strong><p>How conditions differ in real environments.</p></a><a href="/knowledge"><strong>Knowledge Center</strong><p>Verified sources and provenance.</p></a><a href="/standards"><strong>Standards Crosswalk</strong><p>OSI interpretation of limited external relationships.</p></a></div><p><a className="g-link" href="/about">Review OSI methodology, independence, corrections, and limitations <ArrowRight size={16}/></a></p></section>
    <section className="g-section limitations" id="limitations"><div className="g-label">Limitations</div><h2>Evidence must be interpreted within the actual environment.</h2><p>Assessment questions should follow real workflows and operating conditions. The canonical lifecycle remains {lifecycleStages.join(' → ')}. A healthcare environment and a manufacturing environment may produce different evidence and custody questions even when examining the same OICC domain.</p><p>Organizations remain responsible for determining the legal, regulatory, contractual, and security requirements that apply to them. OSI does not receive assessment information through this guide.</p></section>
  </main><SiteFooter/></div>
}

function App() {
  const path=window.location.pathname.replace(/\/+$/, '')||'/'
  if(path==='/guidance/output-security-assessment') return <AssessmentGuidePage/>
  if(path==='/guidance') return <GuidanceIndexPage/>
  if(path==='/contexts'||path.startsWith('/contexts/')) {
    const slug=path.split('/').filter(Boolean)[1]
    if(!slug) return <ContextIndexPage/>
    const context=getOperationalContext(slug)
    return context?<ContextDetailPage context={context}/>:<ContextNotFound/>
  }
  if(path==='/about') return <AboutPage/>
  if(path==='/standards') return <StandardsPage/>
  if(path==='/oicc') return <OiccPage/>
  if(path==='/knowledge'||path.startsWith('/knowledge/')) return <KnowledgeCenterPage/>
  if(path==='/briefings') return <BriefingsPage/>
  if(path!=='/') return <NotFoundPage/>
  return <div id="top">
    <Header />
    <main>
      <section className="hero">
        <a className="latest-brief-link" href="/briefings"><span>Latest Security Brief</span><span aria-hidden="true">/</span><span>December 18, 2026</span></a>
        <div className="hero-layout">
          <div className="hero-editorial">
            <div className="eyebrow"><span></span> Output security / the digital–physical boundary</div>
            <h1>Security doesn't end at the screen.</h1>
            <p className="hero-principle"><span>The central idea</span><strong>The information does not become less sensitive when it leaves the screen.</strong></p>
            <p className="hero-copy">OSI provides independent, manufacturer-neutral guidance for systems that create, move, and manage physical information.</p>
            <div className="hero-actions">
              <a className="button primary" href="#why">Understand the risk</a>
              <a className="text-link" href="/oicc">Explore OICC <ArrowRight size={18}/></a>
            </div>
            <p className="trust-line">Independent <span aria-hidden="true">•</span> Manufacturer-neutral <span aria-hidden="true">•</span> Standards-informed</p>
          </div>
          <figure className="boundary-diagram" aria-labelledby="boundary-title">
            <figcaption id="boundary-title">The OSI digital-to-physical boundary</figcaption>
            <div className="boundary-stage boundary-digital"><strong>Digital</strong><small>Technical environment</small></div>
            <span className="boundary-arrow" aria-hidden="true">↓</span>
            <div className="boundary-stage boundary-system"><strong>Output system</strong><small>The transition boundary</small></div>
            <span className="boundary-arrow" aria-hidden="true">↓</span>
            <div className="boundary-stage boundary-physical"><strong>Physical</strong><small>Information in tangible form</small></div>
            <span className="boundary-arrow" aria-hidden="true">↓</span>
            <div className="boundary-stage boundary-custody"><strong>Custody</strong><small>Human and organizational control</small></div>
          </figure>
        </div>
      </section>

      <section className="issue section" id="why">
        <div className="section-number">01 / WHAT CHANGED</div>
        <div className="issue-grid">
          <h2>The familiar office device became part of the <em>information system.</em></h2>
          <div>
            <p>Modern printers, copiers, scanners, and document workflows can authenticate users, process and store information, communicate across networks, run software, use certificates, connect to cloud services, and allow administrative or service access.</p>
            <p>They also create something most other endpoints do not: a physical document that can be retrieved, carried, copied, stored, shared, misplaced, retained, or destroyed.</p>
          </div>
        </div>
        <div className="change-sequence" aria-label="Then, now, and still">
          <article><span>THEN</span><div><h3>A largely mechanical device</h3><p>Its visible purpose was straightforward: receive a document and place it on paper.</p></div></article>
          <article><span>NOW</span><div><h3>A connected endpoint</h3><p>It exchanges information with users, systems, networks, applications, administrators, and support providers.</p></div></article>
          <article><span>STILL</span><div><h3>A physical information boundary</h3><p>Digital controls meet human custody when information becomes paper or is scanned into another destination.</p></div></article>
        </div>
      </section>

      <section className="lifecycle section" id="lifecycle">
        <div className="section-number">02 / FOLLOW ONE DOCUMENT</div>
        <div className="lifecycle-intro"><h2>One ordinary action creates a <em>complete lifecycle.</em></h2><p>Consider a customer record, medical document, financial report, student file, legal matter, or piece of intellectual property. Its sensitivity continues through every step.</p></div>
        <div className="lifecycle-model">
          <div className="lifecycle-zones" aria-hidden="true">
            <span>Digital environment</span><span>Transition</span><span>Physical custody</span>
          </div>
          <ol className="journey" aria-label="The lifecycle of a printed document">
            {[
              ['Created','Who created it, and what information does it contain?'],
              ['Sent','Where does it travel, and which systems can reach it?'],
              ['Processed','Does the device store, log, route, or reproduce it?'],
              ['Released','Who is permitted to retrieve the physical output?'],
              ['Used','Who sees, carries, copies, or shares the document?'],
              ['Retained','Where is it stored, and how long should it remain?'],
              ['Destroyed','Can the organization verify its final disposition?']
            ].map(([title,text],i)=><li key={title} className={`lifecycle-stage lifecycle-stage-${i+1}`}><article><span>{String(i+1).padStart(2,'0')}</span><h3>{title}</h3><p>{text}</p></article></li>)}
          </ol>
          <div className="lifecycle-boundary" aria-hidden="true"><span>Digital → physical boundary</span></div>
        </div>
        <div className="continuity-statement"><strong>Digital security and physical custody are not separate stories.</strong><p>They are consecutive stages in the life of the same information.</p></div>
      </section>

      <section className="ownership section" id="ownership">
        <div className="section-number">03 / HOW THE BLIND SPOT DEVELOPED</div>
        <div className="ownership-grid"><div><h2>Responsibility is divided.<br/><em>The lifecycle is continuous.</em></h2><p>No one has to be careless for a gap to exist. Each group may manage its own responsibility while no one examines the entire chain.</p></div><div className="roles">{[
          ['IT','Connectivity and administration'],['Cybersecurity','Digital access and protection'],['Facilities','Equipment and physical location'],['Purchasing','Vendors and agreements'],['Service providers','Maintenance and remote support'],['Employees','Retrieval and physical handling'],['Records management','Retention and destruction']
        ].map(([role,work],i)=><article key={role}><span>{String(i+1).padStart(2,'0')}</span><div><strong>{role}</strong><p>{work}</p></div></article>)}</div></div>
      </section>

      <section className="pathways section" id="pathways">
        <div className="section-number">04 / WHERE TO BEGIN</div>
        <div className="pathway-intro"><h2>You do not need to understand a framework to <em>begin.</em></h2><p>Start with the question closest to where you are today.</p></div>
        <div className="pathway-grid">
          <a className="path understand" href="#why"><small>UNDERSTAND</small><BookOpen/><h3>What am I missing?</h3><p>Learn how connected output systems and physical information create one continuous responsibility.</p><span>Start with the issue <ArrowRight size={16}/></span></a>
          <a className="path examine" href="#resources"><small>EXAMINE</small><ScanSearch/><h3>What should we review?</h3><p>Use practical questions to examine ownership, access, data handling, service, evidence, recovery, and lifecycle.</p><span>See what to examine <ArrowRight size={16}/></span></a>
          <a className="path act" href="/oicc"><small>ACT</small><ShieldCheck/><h3>What should we put in place?</h3><p>Explore the OICC controls, authoritative standards, implementation guidance, and evidence expectations.</p><span>Use the controls <ArrowRight size={16}/></span></a>
        </div>
        <aside className="ask-osi"><div><strong>Not sure where to begin?</strong><p>Describe the condition you are trying to understand. You do not need to know the terminology.</p></div><a href="mailto:info@outputsecurityinstitute.org?subject=Help me begin with output security">Ask OSI a question <ArrowRight size={17}/></a></aside>
      </section>

      <section className="weekly-brief section" id="weekly-brief">
        <div className="section-number">05 / WEEKLY SECURITY BRIEF</div>
        <div className="weekly-grid">
          <div className="weekly-copy"><div className="weekly-date"><CalendarDays size={17}/> December 18, 2026</div><h2>What changed.<br/><em>Why it matters.</em></h2><p>OSI reviews authoritative sources for developments affecting output systems, physical information, security, compliance, and continuity. Each brief separates confirmed facts from OSI interpretation and records when no material development was found.</p><a className="button primary" href="/briefings">Read the December 18 brief <ArrowRight size={18}/></a></div>
          <div className="weekly-list"><span>LATEST BRIEF / TWO MATERIAL DEVELOPMENTS</span><a href="/briefings"><b>01</b><p>Xerox issues a critical FreeFlow v24 patch for Windows 10 LTSB</p><ArrowRight size={16}/></a><a href="/briefings"><b>02</b><p>HHS settles Central Kentucky Radiology ransomware investigation</p><ArrowRight size={16}/></a></div>
        </div>
      </section>

      <section className="controls section dark" id="controls">
        <div className="section-number">06 / A STRUCTURED RESPONSE</div>
        <div className="controls-intro">
          <div><div className="framework-badge">OICC <small>v1.0 / FOUNDATIONAL DRAFT</small></div><h2>Operational Infrastructure<br/>Critical Controls</h2></div>
          <p>Once the lifecycle is visible, the OICC framework organizes the decisions needed to govern it across security, operations, service, and lifecycle. It helps organizations move from recognition to evidence-based action.</p>
        </div>
        <div className="control-grid">
          {controls.map((c, i) => {
            const ControlIcon = [ShieldCheck, Fingerprint, Check, FileKey, ScanSearch, Network, ClipboardCheck, BookOpen][i]
            return <article key={c.n} className="control-card"><span>{c.n}</span><ControlIcon size={25}/><h3>{c.title}</h3><p>{c.text}</p><a href={`/oicc#${oiccDomains[i].id}`} aria-label={`Learn about ${c.title}`}>View control objective <ArrowRight size={15}/></a></article>
          })}
        </div>
      </section>

      <section className="standards section" id="standards">
        <div className="section-number">07 / STANDARDS MAPPING</div>
        <div className="standards-grid">
          <div><h2>Translate standards into<br/><em>operational decisions.</em></h2><p>OSI does not create regulatory requirements or certify compliance. It helps organizations interpret established security principles in the context of output systems.</p></div>
          <div className="mapping-list">
            {mappings.map(([name, text], i) => <article key={name}><span>0{i+1}</span><div><h3>{name}</h3><p>{text}</p></div><ExternalLink size={18}/></article>)}
          </div>
        </div>
      </section>

      <section className="knowledge section" id="knowledge">
        <div className="section-number">08 / KNOWLEDGE CENTER</div>
        <div className="knowledge-intro">
          <h2>A curated source for what<br/>output security teams <em>need to know.</em></h2>
          <div><p>The OSI Knowledge Center will organize authoritative standards, regulatory developments, security advisories, research, and practical guidance without treating every source as though it carries the same authority.</p><a className="text-link dark-link" href="mailto:info@outputsecurityinstitute.org?subject=OSI Knowledge Center Updates">Receive Knowledge Center updates <ArrowRight size={17}/></a></div>
        </div>
        <div className="knowledge-grid">
          {[
            ['Standards & Regulations','Primary-source requirements and guidance from NIST, regulators, standards bodies, and government agencies.','REQUIREMENT / GUIDANCE'],
            ['Industry Centers','Focused collections for healthcare, government, defense, finance, education, manufacturing, and legal operations.','INDUSTRY / JURISDICTION'],
            ['Security Advisories','Relevant vulnerabilities, firmware notices, certificate changes, service risks, and supply-chain developments.','ADVISORY / INCIDENT'],
            ['OICC Guidance','Practical interpretations, assessment questions, procurement considerations, and control implementation resources.','OSI INTERPRETATION'],
            ['Research & Evidence','Government reports, technical research, documented events, and evidence that advances understanding.','RESEARCH / EVIDENCE'],
            ['Regulatory Updates','Proposed rules, revisions, deadlines, enforcement activity, and changes requiring organizational attention.','PROPOSED / FINAL / ENFORCED']
          ].map(([title,text,type],i) => <article key={title}><span>0{i+1}</span><small>{type}</small><h3>{title}</h3><p>{text}</p><a href="/knowledge">Explore collection <ArrowRight size={15}/></a></article>)}
        </div>
        <div className="source-standard"><strong>Every indexed resource will identify:</strong><span>Original source</span><span>Authority type</span><span>Publication date</span><span>Last reviewed</span><span>Industry</span><span>Jurisdiction</span><span>Related OICC control</span></div>
      </section>

      <section className="industries section" id="industries">
        <div className="section-number">09 / OPERATIONAL CONTEXT</div>
        <h2>Controls become meaningful<br/>when applied to the <em>operation.</em></h2>
        <div className="industry-grid">
          {[
            ['Healthcare','Patient information, clinical availability, qualified internal teams, and controlled service access.','healthcare'],
            ['Government & Defense','Controlled information, air-gapped environments, identity, evidence, and mission continuity.','government-defense'],
            ['Financial Services','Customer information, auditability, retention, secure release, and third-party oversight.','financial-services'],
            ['Education','Distributed environments, shared devices, student records, limited resources, and continuity.','education'],
            ['Manufacturing','Production documents, intellectual property, segmented networks, uptime, and remote locations.','manufacturing'],
            ['Legal & Professional','Client confidentiality, matter-level access, chain of custody, and verified disposal.','legal-professional']
          ].map(([title,text,slug]) => <article key={title}><span></span><h3>{title}</h3><p>{text}</p><a href={`/contexts/${slug}`}>Explore context <ArrowRight size={15}/></a></article>)}
        </div>
        <a className="text-link dark-link industries-context-link" href="/contexts">View all Operational Context analysis <ArrowRight size={17}/></a>
      </section>

      <section className="resources section" id="resources">
        <div className="resource-copy"><div className="section-number">10 / PRACTICAL GUIDANCE</div><h2>Begin with the questions<br/>your environment must answer.</h2><p>The first OSI field guide helps security, IT, compliance, operations, and procurement teams examine ownership, access, data handling, service dependency, evidence, and recovery together.</p><a className="button light" href="/guidance/output-security-assessment">Open the Assessment Guide <ArrowRight size={18}/></a></div>
        <a className="document-card" href="/guidance/output-security-assessment" aria-label="Open the Output Security Assessment Guide"><div className="doc-top"><span>OSI / FIELD GUIDE 01</span><ClipboardCheck size={34}/></div><div><small>AVAILABLE</small><h3>Output Security<br/>Assessment Guide</h3><p>A cross-functional starting point for evaluating output systems as part of organizational security and continuity.</p></div><div className="doc-foot"><span>12 ASSESSMENT AREAS</span><span>V1.0</span></div></a>
      </section>

      <section className="about section" id="about">
        <div className="section-number">11 / ABOUT OSI</div>
        <div className="about-grid"><h2>An independent initiative for a boundary that deserves clearer governance.</h2><div><p>The Output Security Institute develops practical, manufacturer-neutral guidance for the security, integrity, and continuity of systems that create, move, and manage physical information.</p><p>OSI is an independent educational initiative. It is not affiliated with or endorsed by NIST, and it does not certify products, organizations, or regulatory compliance.</p><a className="text-link dark-link" href="/about">About OSI and its methodology <ArrowRight size={17}/></a></div></div>
      </section>
    </main>
    <SiteFooter/>
  </div>
}

export default App
