# HIPAA Security & Compliance Notice
## Legacy Home Care Dashboard

**Date**: January 2024  
**Scope**: This notice applies to all agencies using Legacy Home Care Dashboard  
**Classification**: REQUIRED for covered entities and business associates under 45 CFR §164

---

## SECTION 1: BUSINESS ASSOCIATE AGREEMENT STATUS

### 1.1 Requirement
If your agency is:
- A HIPAA-covered entity (hospital, clinic, health plan), OR
- A business associate of a covered entity (health information processor, billing service),

**Then you MUST execute a separate Business Associate Agreement (BAA) before using this Service.**

### 1.2 BAA Availability
- Standard BAA template available from: legal@legacyhomecare.com
- Execution time: 2-3 business days
- Cost: No additional charge for Enterprise tier customers

### 1.3 Current Status
If you have NOT signed a BAA, you should:
1. Review your organization's HIPAA obligations
2. Request a BAA from legacy@legacyhomecare.com immediately
3. Do not enter Protected Health Information (PHI) until BAA is signed

---

## SECTION 2: DATA SECURITY ARCHITECTURE

### 2.1 Encryption at Rest
- **Standard**: AES-256 encryption for all patient data
- **Implementation**: AWS KMS (Key Management Service)
- **Coverage**: Client names, medical histories, task notes, family contact info
- **Key Rotation**: Automatic quarterly rotation
- **Audit**: Encryption validation performed monthly

### 2.2 Encryption in Transit
- **Protocol**: TLS 1.3 (minimum 256-bit cipher suites)
- **Implementation**: All data transmission encrypted end-to-end
- **Certificate**: DigiCert EV SSL certificate, renewed annually
- **Certificate Pinning**: Native mobile apps pin certificates for additional protection

### 2.3 Application-Level Security
- **Authentication**: Multi-factor authentication available for Enterprise accounts
- **Session Management**: 30-minute inactivity timeout; automatic logout
- **Password Requirements**: Minimum 12 characters, complexity rules enforced
- **API Keys**: Automatically rotated every 90 days, never logged or transmitted plaintext

### 2.4 Database Security
- **Host Security**: Encrypted storage volumes on dedicated AWS instances
- **Access Control**: Database accessed only from application servers via private network
- **No Direct Internet Access**: Database never accessible from public internet
- **Query Logging**: All queries logged for audit and anomaly detection

---

## SECTION 3: ACCESS CONTROLS & ROLE-BASED PERMISSIONS

### 3.1 Role-Based Access Control (RBAC)
Every user is assigned one role with specific data access:
- **Care Staff (CNA, Nurse)**: View only assigned clients and their own tasks
- **Supervisors**: View staff in their location and all assigned clients
- **Managers**: View all staff and clients within assigned region
- **Families**: View only their assigned client's care tasks and incidents
- **Agency Owner**: View all locations, staff, and clients under their agency

### 3.2 Data Scoping
- Clients stored in encrypted database with agency_id field
- Staff queries filtered to `WHERE agency_id = current_user.agency_id`
- Families given access token scoped to single client only
- Cross-agency data access is technically impossible (enforced at SQL level)

### 3.3 Unauthorized Access Prevention
- Users cannot manually modify URLs to access other agencies' data
- API endpoints validate agency_id on every request
- Database views restrict results to authorized records
- Attempts to access unauthorized data are logged and alerted

---

## SECTION 4: AUDIT LOGGING & COMPLIANCE

### 4.1 Audit Trail Capabilities
Every user action is logged with:
- **WHO**: Username and user ID
- **WHAT**: Action type (task logged, incident reported, staff added, etc.)
- **WHEN**: Exact timestamp (UTC, to the second)
- **WHERE**: Client/staff/record affected
- **RESULT**: Success or failure indication

### 4.2 Retention & Access
- Retained for **7 years** (compliant with state healthcare regulations)
- Accessible only by agency administrators (owner, agency_owner role)
- Exported in compliance format (CSV) for regulatory inspections
- Cannot be deleted or modified (append-only logging)

### 4.3 Regulatory Inspection Support
You can immediately:
- Generate reports for specific date ranges (e.g., "all incidents Jan 1-April 15")
- Filter by staff member, client, or incident type
- Export audit logs for state board review
- Demonstrate compliance with action documentation requirements

---

## SECTION 5: INCIDENT RESPONSE & BREACH NOTIFICATION

### 5.1 Suspected Breach Response
If we detect or suspect unauthorized access to your data:
1. Immediately secure the affected data and revoke compromised credentials
2. Within 4 hours: Notify your agency administrator via email and phone
3. Within 24 hours: Provide detailed incident summary (what data, who may have accessed, when)
4. Within 3 days: Provide full forensic analysis and remediation steps
5. Within 10 days: Provide written root cause analysis and prevention measures

### 5.2 Your Responsibilities
Your agency must:
- Report all suspected breaches within 24 hours of discovery
- Maintain updated emergency contact information (CEO, General Counsel, IT Director)
- Document investigative meetings and outcomes
- Notify affected individuals per HIPAA 45 CFR §164.404 (typically within 30 days)
- Report breaches affecting 500+ individuals to HHS Office for Civil Rights

### 5.3 Our Commitments
Legacy Home Care commits to:
- Maintain cyber liability insurance ($5M coverage, annual verification available)
- Conduct annual penetration testing by third-party firm
- Maintain SOC 2 Type II Report (available upon request to BAA signatories)
- Achieve 99.9% uptime SLA (Enterprise tier only)

---

## SECTION 6: VENDOR ASSESSMENT & SECURITY STANDARDS

### 6.1 Third-Party Access
Authorized vendors with access to infrastructure:
- **AWS (Cloud Hosting)**: SOC 2 Type II certified, enclave isolation
- **Stripe (Payment Processing)**: PCI DSS Level 1, no PHI access
- **Datadog (Monitoring)**: Monitors performance only, no direct data access
- **Auth0/Okta (Authentication)** (optional): Can be configured for enterprise SSO

### 6.2 Background Checks
All Legacy Home Care employees with system access:
- Undergo detailed background checks (criminal, education, employment verification)
- Sign confidentiality agreements
- Receive annual HIPAA training (certification on file)
- Bound by employment contracts with confidentiality clauses

### 6.3 Subprocessor Notification
New subprocessors will be announced 30 days in advance.  
You can request removal from Standard subprocessor list within 15 days (Enterprise tier).

---

## SECTION 7: BUSINESS CONTINUITY & DISASTER RECOVERY

### 7.1 Backup Strategy
- Automated daily encrypted backups
- Backups stored in separate geographic region (within US)
- Point-in-time recovery available for up to 30 days prior
- Tested quarterly; restoration time to live <2 hours

### 7.2 Disaster Recovery Plan
In case of data center destruction:
- Automatic failover to redundant infrastructure in different region
- Zero data loss (continuously replicated)
- Service disruption <15 minutes
- Communication protocols activate within 30 minutes

### 7.3 Custom Recovery
For industry-specific requirements:
- Custom RPO (Recovery Point Objective) <1 hour
- Custom RTO (Recovery Time Objective) <30 minutes
- Additional geographic redundancy available
- Simulated disaster tests performed semi-annually

---

## SECTION 8: COMPLIANCE CERTIFICATIONS & FRAMEWORKS

### 8.1 Current Certifications
✅ **HIPAA Security Rule Compliant** (45 CFR §164.300-364)  
✅ **HIPAA Privacy Rule Compliant** (45 CFR §164.100-110)  
✅ **HIPAA Breach Notification Rule Compliant** (45 CFR §164.400-414)  
✅ **SOC 2 Type II Report** (latest available to BAA signatories)  
✅ **NIST CSF Alignment** (mappings available upon request)  

### 8.2 Pending Certifications (2024)
📋 **FedRAMP Moderate** (for federal healthcare programs)  
📋 **HITRUST CSF Certification** (healthcare-specific security framework)  
📋 **ISO 27001** (international information security standard)  

### 8.3 Verification
Latest certifications available from:
- Portal: https://security.legacyhomecare.com/certifications
- Email: compliance@legacyhomecare.com
- Third-party validator: Deloitte (auditor of record)

---

## SECTION 9: YOUR SECURITY RESPONSIBILITIES

### 9.1 User Authentication
You must:
- Establish strong password policies (Enterprise: 12+ characters, complexity)
- Require password changes every 90 days (or 120 days for staff)
- Force logoff after 30 minutes of inactivity
- Prohibit password sharing
- Implement multi-factor authentication for admin accounts

### 9.2 Staff Training
Annual HIPAA training for all staff with system access:
- Privacy obligations and PHI handling
- Appropriate use policies (no logging false information)
- Incident reporting procedures
- Password security and authentication

### 9.3 Incident Reporting
Staff must immediately report:
- Suspected unauthorized access
- Lost or compromised credentials
- Suspected data breaches
- Unusual system activity

---

## SECTION 10: REGULATORY COOPERATION

### 10.1 Audit Authority
We cooperate with:
- **CMS (Centers for Medicare & Medicaid Services)**: Network audits, billing compliance
- **HHS Office for Civil Rights**: HIPAA investigations and breaches
- **State Health Departments**: Licensure audits and inspections
- **State Attorney General**: Consumer protection investigations
- **Subpoenas and Legal Holds**: We preserve and produce data as legally required

### 10.2 Your Regulatory Obligations
As the HIPAA-covered entity, YOU are responsible for:
- Detecting and investigating HIPAA violations
- Notifying affected individuals of breaches
- Reporting to state authorities as required
- Maintaining Business Associate relationship documentation
- Annual compliance assessments

### 10.3 We Provide
- Complete audit logs for your investigation
- Forensic analysis of suspicious activity
- Documentation of our security controls and practices
- Technical expert availability for regulatory interviews

---

## SECTION 11: CONTACT FOR SECURITY MATTERS

**HIPAA Privacy Officer:**  
privacy@legacyhomecare.com | (585) 555-0102

**Chief Information Security Officer:**  
ciso@legacyhomecare.com | (585) 555-0103

**Data Protection Officer (DPO):**  
dpo@legacyhomecare.com | (585) 555-0104

**Breach Notification (24/7):**  
breach@legacyhomecare.com | (585) 555-0105

**Compliance Portal:**  
https://compliance.legacyhomecare.com

---

## SECTION 12: ACKNOWLEDGMENT

By using Legacy Home Care Dashboard, you acknowledge that:
- You have read and understand this security notice
- Your organization meets HIPAA requirements (or will execute BAA)
- You will implement staff training and appropriate access controls
- You will notify us immediately of suspected breaches or security issues
- You understand your continued compliance obligations

For questions or to request a complete security assessment, contact compliance@legacyhomecare.com.

---

**Last Updated**: January 2024  
**Next Review**: Q2 2024 | Annual comprehensive audit scheduled Q3 2024  
**Approved By**: Chief Compliance Officer & Chief Information Security Officer
