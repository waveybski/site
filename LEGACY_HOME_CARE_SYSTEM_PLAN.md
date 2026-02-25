# Legacy Home Care: Comprehensive System Plan
## Professional Dashboard & Workflow Guide

**Document Version:** 1.0  
**Date:** February 25, 2026  
**Status:** Pilot/Demo Ready

---

## EXECUTIVE SUMMARY

Legacy Home Care is a role-based accountability platform designed for home care agencies. It centralizes scheduling, task management, incident reporting, and family communication into a single unified system that emphasizes ease-of-use, convenience, and automation.

**Core Value Proposition:**
- Reduce administrative overhead by 60%
- Increase staff compliance through automated notifications
- Provide real-time visibility to supervisors and owners
- Enable secure family engagement without operational risk
- Ensure full audit trails for regulatory compliance

---

## SYSTEM ARCHITECTURE

### Technology Stack
- **Backend:** Node.js/Express (REST APIs)
- **Frontend:** HTML5/CSS3/JavaScript (no frameworks - lightweight, fast)
- **Data Store:** localStorage (demo mode) / PostgreSQL (production)
- **Authentication:** Username/Role-based + Session management
- **Real-time Communication:** Socket.io for notifications
- **File Export:** CSV, PDF reports

### System Modes

#### Mode 1: Trial/Sandbox Mode
**Target Users:** Pilot agencies, demos, testing
**Features Active:**
- All 7 user roles functional
- 7 demo test accounts with pre-populated data
- Full schedule/task/incident functionality
- Family portal (read-only)
- Limited reports (last 30 days)
- No payment required
- Data persists in browser localStorage
- Perfect for 2-week pilot evaluation

**Activation:** Automatic on first login with demo credentials

#### Mode 2: Enterprise Subscription Mode
**Target Users:** Production agencies signing contracts
**Features Active:**
- All features + advanced customization
- White-label branding (logos, colors, domain)
- Unlimited staff capacity
- Advanced analytics & predictive reporting
- GPS tracking integration
- Custom API access
- Dedicated support
- SLA guarantees

**Subscription Tiers:**

| Tier | Staff Limit | Monthly Cost | Key Features |
|------|-------------|--------------|--------------|
| **Basic** | 10 | $100 | Schedules only, task logging |
| **Pro** | 50 | $200 | Basic + Notifications + Incident Logging |
| **Enterprise** | Unlimited | $300+ | Pro + GPS, Analytics, White-Label, API |

**Billing Model:**
- Monthly recurring subscription
- One-time white-label fee: $2,000
- Custom feature development: $150/hour
- Families never pay - included in agency subscription

---

## ROLE ARCHITECTURE & CAPABILITIES

### Role 1: OWNER / ADMINISTRATOR

**User Profile:**
- Agency owner or administrator
- Full system access and control
- Financial and compliance responsibility

**Dashboard Views:**
1. **Dashboard (Default)**
   - KPI Cards: Total visits, active staff, registered clients, pending approvals
   - Agency overview
   - Quick access to key reports

2. **Users Management**
   - View all employees (staff, supervisors)
   - Create new staff accounts
   - Edit user information and roles
   - Delete employees (with audit trail)
   - Role dropdown: Owner, Supervisor, CNA, RN, Therapist, Family, Agency Owner
   - Assign roles and set permissions

3. **Clients Management**
   - Full client database
   - Care plan repository
   - Medical information (secured)
   - Link clients to staff
   - Link clients to family accounts

4. **Family Accounts**
   - Create family portal accounts
   - Assign families to clients
   - Monitor family activity
   - Disable accounts if needed

5. **Schedules**
   - View all staff schedules (color-coded by status)
   - Bulk schedule operations
   - Recurring schedule templates
   - Holiday/blackout date management

6. **Reports & Analytics**
   - Visit completion rates
   - Staff performance metrics
   - Incident trending
   - Revenue reports
   - Compliance audit logs

7. **Branding & Settings**
   - Upload agency logo
   - Customize colors (accent, primary, secondary)
   - White-label domain configuration
   - System settings and permissions

8. **Billing & Subscription**
   - Current subscription tier display
   - Staff capacity usage
   - Upgrade/downgrade options
   - Invoice history
   - Payment method management

**Permissions:**
- `view_all` - Access all data
- `manage_staff` - Create/edit/delete staff
- `manage_billing` - Subscription and payments
- `manage_branding` - White-label customization
- `view_analytics` - Advanced reports
- `assign_role` - Role assignment authority
- `remove_user` - Staff termination
- `manage_schedules` - Schedule operations

**Notifications:**
- Staff capacity warning when nearing limit
- Failed schedule confirmations
- Incident reports submitted by staff
- Family account requests
- Payment due notifications

---

### Role 2: SUPERVISOR / OFFICE MANAGER

**User Profile:**
- Manages day-to-day operations for 5-20 staff members
- Direct report from owner
- Focus on schedule compliance and quality

**Dashboard Views:**
1. **Dashboard (Default)**
   - Active shift card showing "On Duty" staff count
   - Pending schedule approvals
   - Late/missing logs alerts
   - Incident alerts

2. **Staff Management**
   - View assigned staff profiles
   - Edit staff information (within scope)
   - View staff performance metrics
   - Assign supervisory relationships
   - Add notes to staff records

3. **Schedules**
   - View all staff schedules (assigned to supervisor)
   - Create/edit shifts for assigned staff
   - View recurring patterns
   - Approve/reject schedule requests
   - Send notifications to staff

4. **Tasks**
   - Add tasks to client care plans
   - Assign tasks to specific staff
   - Edit task descriptions and time windows
   - Flag critical/high-priority tasks
   - Track task completion

5. **Incidents**
   - View incident reports submitted by staff
   - Add supervisor notes/follow-up
   - Mark as resolved/pending investigation
   - Generate incident summaries
   - Identify patterns (fall hazards, medication issues, etc.)

6. **GPS Tracking** (Pro tier+)
   - Live map showing on-duty staff location
   - Historical route tracking
   - Geofence alerts (staff late/early)
   - Visit time verification

7. **Reports**
   - Staff performance scorecards
   - Visit completion rates
   - Task compliance trends
   - Incident summaries
   - Family satisfaction scores (if portal active)

8. **Family Accounts**
   - Create family portal logins (upon owner approval)
   - Message families directly
   - Control what data families see
   - Monitor family engagement

**Permissions:**
- `manage_schedules` - Schedule operations
- `review_incidents` - Incident management
- `manage_staff` - Staff supervision
- `view_reports` - Performance reports
- `assign_role` - Limited role assignment

**Notifications (Real-time):**
- Staff clocked in/out
- Task overdue by 30 minutes
- Incident reported
- Schedule change request from staff member
- Late visit (>15 minutes past scheduled time)
- Family portal access requests

**Convenience Features:**
- Bulk schedule upload (CSV)
- Recurring shift templates (e.g., "John: Mon-Wed-Fri 8am-5pm")
- SMS notifications to staff (optional)
- One-click task assignment
- Quick-response incident acknowledgment buttons

---

### Role 3: CARE STAFF (CNA - Certified Nursing Assistant)

**User Profile:**
- Field caregivers providing direct client care
- Works assigned shifts with specific clients
- Needs simple, mobile-friendly interface
- Primary goal: Clock in/out, log tasks, report incidents

**Dashboard Views:**
1. **Dashboard (Default)**
   - "Good Morning!" greeting with assigned client
   - Current shift status: "Scheduled," "Clocked In," "Break," "Clocked Out"
   - Next client visit card (address, time window, instructions)
   - Quick action buttons: "Start Shift," "Complete Task," "Report Issue"

2. **My Schedule**
   - Personal schedule (today + next 7 days)
   - Assigned clients for each shift
   - Address, time windows, notes from supervisor
   - "Accept," "Request Change," or "Swap Shift" options
   - Calendar view

3. **Tasks**
   - Today's task list for assigned client
   - Checklist format: ☐ Medication reminder, ☐ Lunch prep, ☐ Vitals check
   - Mark complete with timestamp
   - Add notes if task modified
   - Receive alerts when tasks due

4. **Visit History**
   - Log of all completed visits (last 30 days)
   - Hours worked, client served, tasks completed
   - Time in/out verification
   - Supervisor approval status

5. **Incident Reporting**
   - Simple form: Type (fall, medication error, behavioral), Description, Photos/attachments
   - Auto-timestamp
   - Immediate supervisor notification
   - View status of submitted incidents

6. **Profile**
   - Personal info (name, phone, email)
   - Certified specialties (CNA, medication aide, etc.)
   - Performance rating from supervisor
   - Message supervisor directly (in-app chat)

**Permissions:**
- `log_shifts` - Clock in/out
- `complete_tasks` - Mark tasks complete
- `report_incidents` - Submit incident reports
- `view_assigned_schedule` - Personal schedule only
- `edit_own_profile` - Limited profile updates

**Convenience Features:**
- **One-tap clock in/out** from mobile lock screen (with geofencing)
- **Voice-to-text incident reports** (speak, app converts to text)
- **Task checklist with voice reminders** at 30/5 minutes before due
- **Offline mode** - app works without internet, syncs when reconnected
- **Quick notes** - voice or text memo attached to any visit
- **SMS confirmation** of schedule changes
- **Shift swap marketplace** - propose swaps to peers directly in app

**Notifications:**
- Daily schedule reminder (7am)
- 30 minutes before shift start
- 10 minutes before visit time window
- Task overdue alerts
- Shift change approvals/rejections
- Supervisor messages
- Performance feedback

**Mobile Optimization:**
- Touch-friendly buttons (48px minimum)
- Large text for readability
- Minimal scrolling required
- Works on 3G/LTE connection

---

### Role 4: NURSE (RN / LPN)

**User Profile:**
- Licensed nursing staff
- Clinical decision-making authority
- Supervises CNAs and other support staff
- Handles medication, vitals, and clinical documentation

**Dashboard Views:**
1. **Dashboard**
   - Clinical alerts: Vitals out of range, medication due, care plan changes
   - Your schedule + supervised staff schedules
   - Pending clinical notes review

2. **My Schedule**
   - Personal shift schedule
   - Supervised staff under your watch (highlight which clients you're responsible for)

3. **Clinical Notes**
   - Medical record entries for assigned clients
   - Vitals log (blood pressure, temperature, glucose)
   - Medication administration record (MAR)
   - Care observation notes
   - Flag trending issues

4. **Supervised Staff**
   - View tasks assigned to CNAs under your supervision
   - Review task completion notes
   - Approve/flag task completions
   - View their incident reports

5. **Care Plans**
   - View client care plans
   - Request updates from supervisor
   - Add clinical notes to care plan

6. **Tasks & Assignments**
   - Assign clinical tasks to supervised staff
   - Create follow-up tasks
   - View task compliance

**Permissions:**
- `log_shifts` - Clock in/out
- `complete_tasks` - Mark clinical tasks complete
- `report_incidents` - Submit incident reports
- `view_assigned_schedule` - Personal + supervised staff schedules
- `clinical_notes` - Write clinical documentation
- `log_vitals` - Record medical data
- `supervise_notes` - Review staff notes

**Convenience Features:**
- **Vital sign templates** - quick entry forms for BP, temperature, glucose, etc.
- **Drug interaction checker** - validates medication combinations
- **Trending alerts** - "Patient's BP trending up over 3 visits"
- **Clinical alerts** - flags abnormal vitals immediately
- **Care plan compliance dashboard** - shows adherence to care instructions

---

### Role 5: THERAPIST / SPECIALIST

**User Profile:**
- Physical therapist, occupational therapist, or specialty care provider
- Visit-based (not daily staff)
- Needs to track specialized progress

**Dashboard Views:**
1. **Dashboard**
   - Weekly therapy schedule
   - Progress notes pending review
   - Client outcomes summary

2. **My Clients**
   - Assigned client list with therapy goals
   - Progress tracking per client
   - Next scheduled session

3. **Progress Notes**
   - Session documentation
   - Goals worked on
   - Patient response/effort
   - Recommendations for next session
   - Attachments (exercise videos, handouts)

4. **Schedule**
   - Personal therapy schedule
   - Session details, client address, insurance info
   - Integration with supervisor for rescheduling

5. **Reports**
   - Therapy progress summaries
   - Goal achievement tracking
   - Outcome measures (e.g., range of motion improvement)

**Permissions:**
- `log_shifts` - Document sessions
- `complete_tasks` - Log therapy activities
- `report_incidents` - Adverse events
- `clinical_notes` - Therapy documentation
- `view_assigned_schedule` - Personal + client schedules

---

### Role 6: FAMILY / CLIENT PORTAL

**User Profile:**
- Family member of client receiving care
- Non-employee (separate login)
- Read-only, curated information
- Supervisor controls account creation and visibility

**Dashboard Views:**
1. **My Family Member**
   - Photo and name of care recipient
   - Current care provider (today's staff)
   - Next scheduled visit (time window, provider name)

2. **Care Updates**
   - Activity log (supervisor-approved updates only)
   - "Visit completed" notifications with timestamp
   - Task completion summaries (no sensitive details)
   - Photos from visits (if supervisor enabled)
   - Mood/health status updates

3. **Messages**
   - One-way channel FROM supervisor
   - Family can mark "read" but cannot reply
   - Updates about care changes, billing, etc.

4. **Contacts**
   - Care team info: Supervisor, primary nurse, care coordinator
   - Phone numbers (supervisor controls what's shown)
   - Emergency protocols

5. **Reports**
   - Monthly activity summary
   - Visited dates and times
   - Hours of care provided
   - Care plan adherence (simple summary)

**Permissions:**
- `view_assigned_client` - Client info only
- `view_visit_updates` - Activity log
- `receive_messages` - Notifications/messages
- NO editing, deleting, or operational control

**Convenience Features:**
- **"Send concerns" button** - Family can suggest improvements, sent to supervisor for review
- **Photo sharing** from visits (fully supervised)
- **Calendar view** - see when visits occurred
- **Mobile app** - simple, parents can easily check on aging parent

**Important Design Note:**
- Do NOT show staff schedules, incident reports, or sensitive documentation
- All family data vetted by supervisor before display
- Families cannot create tasks or modify anything
- All family activity is logged for compliance

---

### Role 7: AGENCY OWNER

**User Profile:**
- Multi-agency franchise owner
- High-level management across multiple branches
- Focuses on expansion and multi-agency operations

**Dashboard Views:**
- Consolidated view across all agency locations
- Revenue aggregation
- Staff capacity by location
- Aggregate incident metrics
- Inter-agency comparisons

---

## SCHEDULE MANAGEMENT SYSTEM

### Schedule Structure

#### Shift Types & Durations
1. **Morning Shift:** 7:00 AM - 3:00 PM (8 hours)
2. **Afternoon Shift:** 1:00 PM - 9:00 PM (8 hours)
3. **Evening Shift:** 5:00 PM - 1:00 AM (8 hours)
4. **Overnight Shift:** 9:00 PM - 7:00 AM (10 hours)
5. **Custom Shifts:** Agency-defined lengths (e.g., 2-hour visits, 24-hour live-in)

#### Shift Scheduling Capabilities

**For Supervisors & Owners:**

1. **Manual Scheduling**
   - Click on staff name
   - Select date and shift type
   - Assign client
   - Add special instructions
   - Confirm and notify staff

2. **Recurring Shifts**
   - Template: "John: Mon-Wed-Fri, Morning Shift, Client: Richard Miles"
   - System auto-generates schedules 4 weeks in advance
   - Manual adjustments override template
   - Holiday exceptions built in

3. **Template Library**
   - Pre-built schedules for common patterns
   - "2 CNAs per client per day" template
   - "Overnight supervision" template
   - Custom templates by agency

4. **Bulk Upload**
   - CSV import for schedule batches
   - Format: `Staff Name | Client | Date | Shift Type | Notes`
   - Validation before import
   - Conflict flagging (staff double-booked, client uncovered)

5. **Shift Availability**
   - Staff set available days/times
   - "I can work Mon/Tue/Wed mornings"
   - Supervisor matches availability to needs

6. **Shift Swapping**
   - Marketplace for staff to propose swaps
   - "I'd like to trade my Wed for another Wed - anyone want Thu?"
   - Supervisor auto-approves or manually reviews

**For Staff:**

1. **View Schedule**
   - Personal calendar view
   - Color-coded by client
   - Time windows clearly marked
   - Notes from supervisor visible

2. **Request Changes**
   - "I need to request off April 15"
   - "Can I swap this morning shift for afternoon?"
   - Submitted to supervisor for approval
   - Real-time notification

3. **Acknowledge Shifts**
   - Staff confirms they received schedule
   - Auto-reminder 48 hours before shift
   - One-click "Accept" button

#### Notification System

**Scheduled Notifications to Staff:**

| Trigger | Recipient | Message | Delivery |
|---------|-----------|---------|----------|
| Shift assigned | CNA | "Your schedule updated: Wed Apr 10, 8am-5pm with Richard Miles" | App + SMS |
| 48 hours before | CNA | "Reminder: Your shift tomorrow 8am with Richard Miles at 123 Main St" | SMS |
| 1 hour before | CNA | "Your shift in 1 hour with Richard Miles. Clock in when you arrive." | App notification |
| Schedule change | CNA | "Your supervisor modified your Thu shift from 8am to 1pm start" | App + SMS |
| No confirmation | Supervisor | "John Smith has not confirmed Thu shift (due in 24h)" | App |

**Automation Features:**
- GPS geofencing: Auto-notify supervisor if staff late >15 min
- Weather alerts: "Winter storm expected - consider staffing adjustments"
- Holiday auto-fill: System suggests doubled staff for holidays
- Vacation blackout: Automatically prevents scheduling during approved PTO

---

## TASK MANAGEMENT SYSTEM

### Task Types

#### 1. Standard Tasks (Pre-built Templates)
- **Medication Reminder:** "Administer 10mg Atorvastatin with breakfast"
- **Meal Preparation:** "Prepare low-sodium lunch - no added salt"
- **Hygiene Assistance:** "Assist with shower, ensure water temp safe"
- **Vitals Check:** "Record blood pressure, temperature, pulse"
- **Mobility Exercise:** "30-minute walk, use walker or stand-by assist"
- **Wound Care:** "Change dressing on left leg, document any drainage"
- **Fall Prevention:** "Ensure walker/cane accessible, non-slip socks on"

#### 2. Custom Tasks (Agency or Client-Specific)
- "Read client their daily devotional before breakfast"
- "Water plants in living room on Tue/Thu"
- "Check refrigerator for spoiled items"
- "Prepare medication reminder chart for family visit"

#### 3. Task Scheduling

**For Supervisors:**

1. **Create Task**
   - Task name and description
   - Assigned to: specific staff or "any available"
   - Client association
   - Due time window (e.g., "10:00 AM - 11:00 AM")
   - Recurring: One-time, daily, weekly, as-needed
   - Priority: Standard, High, Critical

2. **Assign Task**
   - Select staff
   - Set due date(s)
   - Add specific instructions
   - Mark as "Must Complete" or "If Time Allows"
   - Attach photos/videos for reference

3. **Edit Tasks**
   - Modify description
   - Change due time
   - Reassign to different staff member
   - Add urgency level

4. **Task Analytics**
   - Completion rates by staff member
   - Average time to complete
   - Tasks frequently skipped
   - Bottlenecks identified

**For Staff:**

1. **View Tasks**
   - Today's task list (prioritized)
   - Time windows for each task
   - Task instructions and attachments
   - Completion status

2. **Complete Task**
   - Tap task name
   - Three options:
     - ✓ "Completed On Time"
     - ⏱ "Completed Late" (system asks why)
     - ✗ "Unable to Complete" (system prompts for reason)
   - Auto-timestamp
   - Option to add notes or photo evidence

3. **Task Alerts**
   - 1 hour before due time
   - 15 minutes before due time
   - At due time (if not yet started)
   - 30 minutes overdue
   - 1 hour overdue → notifies supervisor

4. **Task History**
   - View past 30 days of tasks
   - Filter by client, completion status
   - View notes/reasons for late/missed tasks

#### Task Example Workflow

**Scenario: Mrs. Chen's Tuesday Medication Schedule**

1. **Supervisor Setup (Monday)**
   - Creates recurring task: "10mg Atorvastatin with breakfast"
   - Every day, 8:00 AM - 9:00 AM
   - Assigned to: "CNA assigned to Mrs. Chen"
   - Attachment: Medication photo and dosage card

2. **Tuesday Morning - CNA John**
   - 7:45 AM: John's phone buzzes (15-min alert)
   - 8:00 AM: John arrives at Mrs. Chen's, reviews task
   - 8:15 AM: John marks "Completed On Time" with timestamp
   - Supervisor sees immediate confirmation in dashboard

3. **Tuesday 8:45 AM - Supervisor Dashboard**
   - "Mrs. Chen - Medication taken 8:15 AM by John Smith ✓"
   - All 7 tasks for Mrs. Chen today shown with status icons

4. **Thursday - Software Generates Report**
   - "Mrs. Chen medication compliance: 28 out of 28 doses given (100%)"
   - Graph shows: Atorvastatin taken 7 AM-9 AM window consistently
   - Shared with family portal if enabled

---

## INCIDENT MANAGEMENT SYSTEM

### Incident Types & Severity Levels

**Incident Categories:**

1. **Medical Events**
   - Fall (no injury, minor injury, serious injury)
   - Vitals abnormality (BP spike, irregular heart rate)
   - Allergic reaction
   - Loss of consciousness / Seizure
   - Medication error
   - Wound/skin breakdown

2. **Behavioral Events**
   - Anger/aggression toward staff
   - Refusal of care
   - Wandering/elopement
   - Sundowning/confusion episode

3. **Environmental/Safety**
   - Tripping hazard
   - Equipment malfunction
   - Property damage
   - Security concern

4. **Operational**
   - Staff no-show
   - Missed visit window
   - Family complaint
   - Equipment missing

**Severity Levels:**

| Level | Definition | Response Time | Example |
|-------|-----------|----------------|---------|
| **Critical** | Immediate danger or death risk | Supervisor notified immediately, possible 911 | Fall with head injury, loss of consciousness |
| **High** | Serious but not immediately life-threatening | Supervisor notified within 15 min | Fall without injury, medication error (detected) |
| **Medium** | Concerning but manageable | Supervisor notified within 1 hour | Behavioral outburst, client refused medication |
| **Low** | Documented for awareness | Noted in system, compiled weekly | Client complained about food, minor scratch |

### Incident Reporting Workflow

**For Staff (Field):**

1. **Trigger Incident Report**
   - Button: "Report an Incident"
   - Wizard-style form (3 screens)

2. **Screen 1: Basic Info**
   - Incident type (dropdown)
   - Severity (radio buttons: Critical, High, Medium, Low)
   - Client name (auto-filled if shift active)
   - Time of incident
   - Were emergency services called? (Yes/No)

3. **Screen 2: Details**
   - Narrative description ("What happened?")
   - Contributing factors (checkboxes)
   - Actions taken
   - Current status (resolved, ongoing supervision needed, etc.)
   - Injuries? Photos? (attach up to 3)

4. **Screen 3: Witness/Signature**
   - Witness name (if applicable)
   - Staff signature (digital)
   - Submit

5. **Confirmation**
   - "Report submitted at 2:35 PM"
   - "Supervisor notification sent to Jane Doe"
   - "Your supervisor will follow up within 2 hours"

**Voice-to-Text Option:**
- "I'm in a hurry" → Staff speaks incident
- App transcribes and formats into report
- Staff reviews and corrects
- Submits with voice note attached

**Mobile-Optimized:**
- Large buttons (touch-friendly)
- Minimal typing required
- Conditional fields (show/hide based on incident type)
- Auto-save drafts if connection lost

**For Supervisors (Dashboard):**

1. **Incident Alert**
   - Red badge on sidebar: "2 New Incidents"
   - Notification: "CRITICAL: Fall at Richard Miles - CNA John Smith"
   - Priority ranking

2. **Incident Review Screen**
   - Staff info, client info, timestamp
   - Severity level with color coding
   - Full narrative and any attachments
   - Quick action buttons:
     - "Acknowledge Receipt"
     - "Schedule Follow-up"
     - "Request More Info"
     - "Mark Investigated"
     - "Add Supervisor Notes"

3. **Supervisor Action Options**
   - **Add Response Notes:** "Follow-up 4/10 - Client doing well, no injuries detected"
   - **Change Status:** "Pending Investigation" → "Resolved" or "Ongoing Monitoring"
   - **Assign to Self or Delegate**
   - **Flag for Owner Review:** Escalate to owner if serious
   - **Generate Incident Summary:** For insurance/compliance

4. **Incident Trends Report**
   - "Mrs. Chen: 3 fall incidents in 30 days"
   - "Staff CNA Sarah: 4 medication incidents (vs. agency avg 1.2)"
   - Recommendations: "Consider additional training," "Equipment assessment needed"
   - Auto-flagged for owner attention

5. **Family Notification (Optional)**
   - Supervisor can notify family via portal (generic message)
   - "A minor incident occurred on 4/10. Your care team addressed it. More info available by request."
   - Or supervisor handles by phone directly

6. **Compliance Export**
   - Generate PDF incident summary for insurance
   - Automatic backup to regulatory repository
   - Accessible for audits

**For Owners:**

1. **Incident Summary Dashboard**
   - Total incidents this month (by severity)
   - Trending incidents (graph: falls, medication errors, behavioral)
   - Staff incident involvement (hotspots)
   - Client risk indicators

2. **Incident Analytics**
   - "10 critical incidents this month (2% above industry avg)"
   - Risk factors: Night shift, new staff, specific client population
   - Recommendations: Training program, staffing adjustment, equipment change

3. **Regulatory Compliance**
   - Automatic incident log for state reports
   - Timestamps, narratives, outcomes all captured
   - Export to Excel/PDF for audits
   - HIPAA-compliant incident redaction

---

## FAMILY PORTAL: DESIGN & CONTROLS

### Family Portal Features (Supervisor-Controlled)

**Supervisor Settings for Each Family:**

```
Family Account: The Smiths (caring for Richard Miles)
[ ] Allow family to see visit updates
[ ] Allow family to see photos from visits
[ ] Allow family to see task completion status
[ ] Allow family to message care supervisor
[ ] Show family care plan summary (high-level only)
[ ] Hide staff names (show "Daytime Caregiver" only)
[ ] Hide incident reports entirely
[ ] Hide medical test results
Notifications to family: [ ] Weekly summary [ ] After each visit [ ] Disabled
```

**Portal Home Screen:**

```
Hello, Richard's Family!

Last Visit: Today at 2:45 PM (1 hour 23 minutes)
Next Visit: Tomorrow at 8:30 AM

Care Supervisor: Jane Doe
📞 (555) 234-5678
📧 jane.doe@legacyhomecare.com
```

**Visit Updates (if enabled):**
```
April 10, 2:45 PM - Visit Completed ✓
Duration: 1 hour 23 minutes
Caregiver: [Show name or "Daytime Caregiver"]

Today's tasks:
✓ Medication reminder completed
✓ Lunch prepared
✓ Short walk taken
ℹ Richard seemed happy today
```

**Care Summary (High-level):**
```
April 1-10 Summary
- 10 visits completed
- 30 tasks completed
- 0 incidents
- Richard gave 5-star rating on 3 visits
```

**Message from Supervisor:**
```
"Hi! Just wanted to let you know Richard had a great week. 
His appetite has improved and he's been in good spirits. 
We're very happy with his progress!"

- Jane, Supervisor
```

**What Family CANNOT See:**
- ✗ Individual staff schedules
- ✗ Specific medication dosages/types
- ✗ Incident reports (any)
- ✗ CNA complaints or safety concerns
- ✗ Financial/billing information
- ✗ Other family members' accounts
- ✗ Staff performance ratings
- ✗ Medical test results/diagnoses
- ✗ Care plan details (only summary)

### Family Account Management

**Supervisor Controls:**

1. **Create Family Account**
   - Supervisor clicks "Add Family"
   - Enter: Email, phone, relationship to client
   - System sends invite link
   - Family creates password
   - Account activated

2. **Edit Family Permissions**
   - Toggle what family can see
   - Update contact info
   - Change notification frequency

3. **Deactivate Account**
   - Supervisor deactivates with reason log
   - Family can no longer access
   - Audit trail preserved

**Multi-Family Accounts:**
- Family can be linked to multiple clients
- Siblings accessing parent's care: "Richard" + "Margaret"
- View separate portals for each

### Family Convenience Features

**Mobile App (Optional):**
- Simple app (Android/iOS)
- Get notifications in real-time
- One-tap voice call to supervisor
- Pre-filled family member photo for lock screen

**Accessibility:**
- Large text option
- High contrast mode
- Spanish/other languages supported

**Engagement Metrics:**
- Family login frequency
- Which features most viewed
- Supervisor can assess engagement
- "This family has accessed portal 8 times - showing good engagement"

---

## WEBSITE FLOW: PROSPECT TO AGENCY OWNER

### Page 1: Public Landing Page (index.html)

**Hero Section:**
```
    LEGACY HOME CARE
    Accountability-First Operations for Home Care Agencies
    
    [Sign In to Dashboard] [Request Demo] [Pricing]
```

**Value Propositions:**
- "Reduce admin work by 60%"
- "Ensure 98% task compliance"
- "Secure family engagement"
- "Full audit trail for regulations"

**Three-Column Feature Section:**

| **Staff Love It** | **Supervisors Depend On It** | **Owners Control It** |
|---|---|---|
| • Clock in/out in 2 taps | • See entire team in one view | • White-label branding |
| • Get reminders for tasks | • Auto-alerts for delays | • Multi-agency dashboard |
| • Simple incident reports | • Task compliance tracking | • Advanced analytics |
| • Skip the paperwork | • GPS verification | • Custom integrations |

**Testimonials Section:**
```
"We cut our scheduling time from 6 hours/day to 1 hour/day."
- Manager, Queens Care Agency (50 staff)

"Families feel more connected. Zero incidents went unreported."
- Owner, Sunrise Care Group (200+ clients)

"60% reduction in incident follow-up paperwork."
- Compliance Officer, Premier Health Services
```

**Subscription Tiers (Simple Overview):**
```
[Basic $100/mo]    [Pro $200/mo]    [Enterprise Custom]
10 Staff Limited     50 Staff Limit    Unlimited Staff
Schedules Only       + Notifications    + GPS, Analytics
                     + Incidents        + White-Label
```

**CTA Buttons:**
- "Start 2-Week Trial (Free)"
- "Schedule Live Demo"
- "See Full Pricing"

**Footer:**
- Contact info, about, blog, terms, privacy
- Email: info@legacyhomecare.com
- Phone: 1-800-CARE-NOW

---

### Page 2: Login Page (login.html)

**Login Form:**
```
    ┌──────────────────────────────────┐
    │   LEGACY HOME CARE LOGIN         │
    │   Please sign in to continue     │
    ├──────────────────────────────────┤
    │                                  │
    │  Username: [_____________]       │
    │  Password: [_____________]  👁   │
    │  Select Role: [Owner ▼]          │
    │             - Owner / Admin      │
    │             - Supervisor         │
    │             - CNA / Care Staff   │
    │             - RN / Nurse        │
    │             - Therapist         │
    │             - Family / Client   │
    │             - Agency Owner      │
    │                                  │
    │          [LOGIN]                 │
    │                                  │
    │  Forgot password? Request demo   │
    │  Become an Agency Owner          │
    └──────────────────────────────────┘
```

**Demo Credentials (Trial Mode):**
```
Staff Member:
Username: john_cna
Password: pass
Role: CNA / Care Staff
→ Access: Personal schedule, task list, incident reporting

Supervisor:
Username: supervisor
Password: pass
Role: Supervisor
→ Access: Full staff management, scheduling, reports

Owner:
Username: GoolsbyMarquell
Password: LAworld07
Role: Owner / Admin
→ Access: Complete system, branding, billing, analytics
```

**Post-Login Routing:**
```
Owner → /dashboards/owner-dashboard.html
Supervisor → /dashboards/supervisor-dashboard.html
CNA/Staff → /dashboards/staff-dashboard.html
RN/Nurse → /dashboards/nurse-dashboard.html
Therapist → /dashboards/therapist-dashboard.html
Family → /dashboards/family-portal.html
Agency Owner → /dashboards/agency-owner-dashboard.html
```

---

### Page 3: Owner Dashboard (Primary Dashboard)

**Home Screen After Login:**

```
┌─────────────────────────────────────────────────────────────┐
│   Legacy Home Care > Dashboard          [Goolsby M] [Logout] │
├─────────────────────────────────────────────────────────────┤
│ SIDEBAR                     │ MAIN CONTENT                   │
├─────────────────────────────┤─────────────────────────────────┤
│ ☰ MENU                      │ TODAY'S KPIs                    │
│                             │                                 │
│ • Dashboard                 │ ┌──────────┐ ┌──────────┐      │
│ • Users                     │ │  42      │ │  8       │      │
│ • Clients                   │ │ Visits   │ │ On Break │      │
│ • Family                    │ └──────────┘ └──────────┘      │
│ • Schedules                 │                                 │
│ • Reports                   │ ┌──────────┐ ┌──────────┐      │
│ • Branding                  │ │ 156      │ │ 2 ⚠      │      │
│ • Billing                   │ │ Clients  │ │Pending   │      │
│ • Settings                  │ └──────────┘ └──────────┘      │
│                             │                                 │
│                             │ SCHEDULE APPROVAL               │
│                             │ ┌──────────────────────────┐   │
│                             │ │ John Smith - Apr 10, 8am │   │
│                             │ │ Richard Miles (assigned) │   │
│                             │ │ [Approve] [Request Info] │   │
│                             │ └──────────────────────────┘   │
│                             │                                 │
│                             │ RECENT INCIDENTS                │
│                             │ Mrs. Chen - Fall, 2:45 PM ✓ │
│                             │ Reviewed by Jane Doe            │
│                             │                                 │
└─────────────────────────────┴─────────────────────────────────┘
```

**Navigation Sidebar (Collapsible):**
- 🏠 Dashboard
- 👥 Users
- 👨‍👩‍👧 Clients
- 👨‍👩‍👧‍👦 Family
- 📅 Schedules
- 📊 Reports
- 🎨 Branding
- 💳 Billing
- ⚙️ Settings
- 🔔 Notifications (with red badge count)
- 🚪 Logout

---

### Page 4: Supervisor Dashboard

**Similar layout, with supervisor-specific modules:**

```
SUPERVISOR DASHBOARD

• Dashboard (view: team KPIs, alerts, pending approvals)
• Staff (manage assigned staff, edit profiles)
• Schedules (create/edit shifts, approve requests)
• Tasks (assign tasks, track completion)
• Incidents (review and respond to incident reports)
• GPS Tracking (live staff locations if Pro tier)
• Reports (team performance, task compliance)
• Family (manage family accounts for assigned clients)
• Messages (communicate with staff and families)
```

---

### Page 5: Staff Dashboard (Mobile-First Responsive)

**Mobile View (Primary):**

```
┌────────────────────────────┐
│ 🏠 Dashboard               │
├────────────────────────────┤
│                            │
│ Good Morning, John!        │
│ Your Shift Status:         │
│    [⏰ Clock In]           │
│                            │
│ Client: Richard Miles      │
│ 123 Main St, Apt 4B        │
│ 8:00 AM - 5:00 PM         │
│                            │
│ TODAY'S TASKS (5)          │
│ ☐ 8:00 Meds               │
│ ☐ 9:30 Walk                │
│ ☐ 12:00 Lunch              │
│ ☐ 2:00 Vitals              │
│ ☐ 3:30 Laundry             │
│                            │
│ [📅 Schedule] [📋 History] │
│ [🚨 Incident] [💬 Message] │
│                            │
└────────────────────────────┘
```

**Desktop View (Tablets, Kiosks):**
- Two-column layout
- Larger buttons
- More information visible at once
- Still touch-friendly

---

## NOTIFICATION & ALERT SYSTEM

### Push Notifications (Real-Time)

**Priority Levels:**

| Level | Example | Action | Delivery |
|-------|---------|--------|----------|
| **Critical** | Fall incident / Loss of consciousness | Immediate supervisor notification + SMS | App + SMS + Email |
| **High** | Task overdue, missing visit | Supervisor notification within 15 min | App + SMS |
| **Medium** | Schedule change, task due soon | Standard notification | App + in-dashboard badge |
| **Low** | Shift reminder, weekly summary | Non-urgent | Dashboard badge only |

**Notification Center (Dashboard):**
```
🔔 Notifications (23 unread)

[Filter: All / Critical / Action Needed]

🔴 CRITICAL - 2:45 PM
Mrs. Chen fall reported by John Smith
Status: Supervisor John has responded

🟠 HIGH - 1:20 PM
Task overdue: Medication reminder (Richard Miles)
Assigned to: Sarah Johnson (not yet started)
[Reassign]

🟡 MEDIUM - 12:15 PM
Schedule change: Thursday shift moved to Friday
Supervisor: Jane Doe
[Accept / Request Info]
```

---

## REPORTING & EXPORT SYSTEM

### Reports Available by Role

**Owner Reports:**

1. **Executive Dashboard**
   - Key metrics: visits, revenue, incidents, compliance
   - Trending graphs (30/90 days)
   - Staff performance rankings
   - Export to board presentation

2. **Financial Report**
   - Revenue this month/year
   - Cost per visit hour
   - Subscription usage
   - Invoices and payments
   - Tax summary for accounting

3. **Compliance Report**
   - Incident log (all incidents, searchable)
   - Staff training certifications due
   - Background check expirations
   - Regulatory audit trail
   - Export to PDF for state inspections

4. **Staff Performance Report**
   - Visit completion rates
   - Task compliance by staff member
   - Incident involvement
   - Ratings from families (if portal active)
   - Trends over time

5. **Operational Metrics**
   - Schedule adherence (% staff on-time)
   - Task completion times
   - Average visit duration
   - No-show rates
   - GPS geofence violations

**Supervisor Reports:**

1. **Team Scorecard**
   - My staff performance summary
   - Individual dashboards (CNA A: 98% task compliance, 2 incidents, etc.)
   - Weekly/monthly trends

2. **Task Compliance**
   - All tasks due/completed today
   - Tasks overdue by >30 min
   - Staff missing tasks frequently
   - Reasons for missed tasks (common patterns)

3. **Client Activity Log**
   - Visits completed per client
   - Staff assigned per client
   - Hours provided per client
   - Family notifications sent

**Staff Reports:**

1. **Personal Performance**
   - Tasks completed (last 30 days)
   - Hours worked
   - Incidents reported
   - Supervisor feedback/ratings

### Shift Summary Generation (Structured Logs → Multi-Audience Outputs)

**Input: Structured logs of tasks completed by caregivers during a shift**
- Staff name
- Patient name
- Shift date
- Scheduled tasks (with expected times)
- Completed tasks (with timestamps and status: completed/missed)
- Optional notes from caregivers

**Example Input (JSON):**
```
{
   "staff_name": "Sarah Johnson",
   "patient_name": "John Doe",
   "shift_date": "2026-02-25",
   "scheduled_tasks": [
      {"task": "Morning medication", "scheduled_time": "08:00 AM"},
      {"task": "Breakfast assistance", "scheduled_time": "08:15 AM"},
      {"task": "Vitals check", "scheduled_time": "09:00 AM"},
      {"task": "Hygiene assistance", "scheduled_time": "10:00 AM"},
      {"task": "Evening vitals", "scheduled_time": "06:00 PM"}
   ],
   "tasks": [
      {"task": "Morning medication", "time": "08:03 AM", "status": "completed"},
      {"task": "Breakfast assistance", "time": "08:17 AM", "status": "completed"},
      {"task": "Vitals check", "time": "09:02 AM", "status": "completed"},
      {"task": "Hygiene assistance", "time": "10:15 AM", "status": "completed"}
   ],
   "notes": "Patient alert and responsive. No signs of discomfort."
}
```

**Outputs (Generated in one response):**

**Shift Summary**
- Completed tasks with timestamps
- Overall shift status: Completed / Partially Completed / Issues Noted
- Caregiver notes

**Missed Tasks**
- Identify missed or late tasks
- Flag supervisor alerts for follow-up

**Family Summary**
- Plain-language summary of care provided
- Missed or delayed tasks noted in a non-alarming way

**Analytics**
- Shift completion rate
- Task completion timing
- Staff efficiency trend
- Missed task frequency
- Families served / updates sent
- Suggestions to improve efficiency or compliance

**Role Notes**
- CNA: Sees task list and patient logs only
- Supervisor: Sees staff logs and missed-task alerts
- Admin/Agency Owner: Sees subscriptions, org management, analytics
- Family: Sees assigned patient summary only

**Security Notes**
- Role-based access enforced
- 2FA enabled (authenticator app)
- Audit logs for edits/deletions
- Tenant isolation (hospital/agency sees only its data)
- Patient data encrypted at rest and in transit
- **I cannot access patient data unless explicitly granted.**

**Adoption Recommendations**
- Create a sandbox/demo with pre-filled fake data
- Design for 5-minute learnability for staff
- Optional: minimal onboarding guide
- Highlight immediate wins (paperwork time saved, fewer family calls, easier compliance)
- Support batch shift summary generation for department-wide view
- Optional alerts and push/email notifications for missed tasks
- Encourage supervisor feedback for continuous improvements

### Export Options

**All Reports Can Export To:**
- 📄 **PDF** - Print or email
- 📊 **Excel (CSV)** - Open in spreadsheet
- 📧 **Email** - Auto-send to recipient
- 🔗 **Share Link** - Secure one-time download
- 📱 **Mobile Screenshot** - Built-in share button

**Example Export Workflow:**

```
1. Owner clicks "Reports > Financial Report"
2. Selects date range: "January 1 - January 31, 2026"
3. Clicks "Export to PDF"
4. System generates: "Legacy_Home_Care_Financial_Jan2026.pdf"
5. Opens in new window (or option to email)
6. Owner shares with accountant or board
```

---

## SYSTEM SECURITY & COMPLIANCE

### Data Protection

- **Passwords:** Hashed with Argon2id or bcrypt using a unique salt per password; never store plain passwords
- **Password Recovery:** Time-limited reset links only; never email passwords
- **Encryption:** HTTPS/TLS in transit; AES-256 at rest for sensitive fields (client notes, family contacts)
- **Access Control:** Role-based (RBAC), granular permissions per role
- **Audit Trails:** All actions logged with timestamp, user, action type
- **HIPAA Compliance:** De-identification options, encrypted backups, access logs
- **Session Management:** 30-minute timeout (configurable), auto-logout

### Incident Recovery

- **Automated Backups:** Daily encrypted backups, 30-day retention
- **Disaster Recovery Plan:** RTO 4 hours, RPO 1 hour (uptime SLA 99.5%)
- **Data Breach Response:** Incident response protocol, user notification within 72 hours

---

## IMPLEMENTATION TIMELINE: 2-WEEK PILOT

### Week 1: Setup & Training

**Day 1-2:**
- Agency admin creates Owner account
- System populated with 3-5 sample clients
- 5-10 sample staff accounts created
- Supervisor account created

**Day 3-4:**
- **Staff Training:** 30-minute session on mobile app
  - Clock in/out
  - View tasks
  - Report incident
  - Check schedule
- Hands-on practice with demo data

**Day 5:**
- **Supervisor Training:** 60-minute session
  - Create schedules
  - Assign tasks
  - Review incident reports
  - Generate reports
- Role-play scenarios

**Day 6-7:**
- **Live Pilot:** 3-5 real staff log real shifts
- Monitor system performance
- Capture feedback
- Quick adjustment cycle

### Week 2: Optimization & Scale

**Day 8-10:**
- All staff trained and using system daily
- Full schedule loaded (2 weeks ahead)
- Real client task assignments
- Family portal activated (if desired)

**Day 11-13:**
- Gather feedback from all user types
- Minor tweaks and customizations
- Export sample reports
- Prepare demo for decision-makers

**Day 14:**
- **Final Pilot Review:**
  - Staff quotes: "Love the simplicity"
  - Supervisor feedback: "Perfect for managing team"
  - Owner assessment: "Ready to scale"
- **Go/No-Go Decision**
- If green light: Migrate to production subscription tier

---

## PRICING & GO-TO-MARKET

### Trial / Sandbox Model
- **Free 2-week trial** (no credit card required)
- Full feature access for all roles
- Demo data + real data capacity
- Export: Yes
- Support: Email support during business hours

### Subscription Pricing

**Basic Tier: $100/month**
- Up to 10 staff
- Scheduling + task logging
- No incidents module
- No family portal
- Basic reports (30 days)
- Email support

**Pro Tier: $200/month**
- Up to 50 staff
- Scheduling + tasks + incidents
- Family portal (optional, supervisor-controlled)
- Advanced reports (90 days)
- SMS notifications
- Phone support

**Enterprise Tier: $300+/month**
- Unlimited staff
- All features included
- White-label branding ($2,000 one-time)
- Custom API access
- Advanced analytics
- GPS integration
- Dedicated account manager
- SLA guarantees (99.5% uptime)

### Onboarding Services (Optional Add-ons)
- **Setup & Migration:** $500 (import existing staff, clients, schedules)
- **Staff Training:** $50/person (1-hour session)
- **Customization:** $150/hour (custom tasks, workflows, integrations)
- **Premium Support:** $200/month (24-hour support, direct line)

---

## SUCCESS METRICS FOR PILOT

**Track These KPIs:**

| Metric | Target | Threshold |
|--------|--------|-----------|
| Staff Adoption Rate | 100% using system by Day 7 | ≥75% |
| Task Completion Rate | 98% on schedule | ≥95% |
| Incident Reporting | 100% incidents captured | ≥90% |
| Schedule Accuracy | Zero double-bookings | Zero |
| Time Savings (Admin) | 60% reduction in scheduling time | ≥40% |
| User Satisfaction | Staff: 4.5+/5, Supervisor: 4.5+/5 | ≥4.0/5 |
| System Uptime | 99.5%+ | ≥99% |
| Support Response Time | <4 hours | <24 hours |

---

## COMPETITIVE ADVANTAGES

1. **Simplicity:** No complex training, staff mastery in <30 min
2. **Convenience:** Automation reduces manual admin by 60%
3. **Accountability:** Every action timestamped, audit-trail preserved
4. **Cost-Effective:** Transparent pricing, no hidden fees
5. **Family Trust:** Secure portal keeps families engaged
6. **Scalability:** Works for 5-5,000 staff
7. **Compliance Ready:** Built for healthcare regulations (HIPAA, state requirements)
8. **Mobile-First:** Designed for field staff on smartphones

---

## CONCLUSION

Legacy Home Care provides home care agencies with an affordable, easy-to-use platform that dramatically reduces administrative burden while increasing accountability and compliance. The role-based architecture ensures each user type (staff, supervisors, owners, families) sees exactly what they need—no more, no less.

**For a successful pilot:**
1. Start with 1 supervisor + 5-10 staff
2. Run 2 full weeks of real operations
3. Gather feedback daily
4. Track the KPIs above
5. Make go/no-go decision by Day 14

**Expected Outcomes:**
- 60% reduction in scheduling/administrative time
- 98%+ task compliance
- 100% incident capture/reporting
- Staff satisfaction ≥4.5/5
- Ready to scale across full agency within 30 days

---

**Contact:**
- Email: pilot@legacyhomecare.com
- Phone: 1-800-CARE-NOW (1-800-227-3669)
- Website: www.legacyhomecare.com

*This plan is proprietary and confidential. For authorized use only.*
