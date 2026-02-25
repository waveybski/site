# UI/Forms Layout & Components

## 1. STAFF DASHBOARD - DETAILED UI LAYOUTS

### 1.1 Login Page
```
═══════════════════════════════════════════
        HOME CARE AGENCY LOGIN
───────────────────────────────────────────

[Logo Image]

Email Address:
[_____________________]

Password:
[_____________________]

[ ] Remember me

[LOGIN BUTTON - Primary Blue]

Forgot Password?

═══════════════════════════════════════════
```

**Form Fields**:
- Email input (required, email validation)
- Password input (required, 8+ characters)
- "Forgot Password" link
- Submit button (disabled until valid)
- Error messaging (red text below field)

---

### 1.2 Staff Home Dashboard (Mobile View)
```
═══════════════════════════════════════════
   📱 TODAY'S SUMMARY - Mobile Layout
───────────────────────────────────────────

[Profile Header - Sticky]
Hi, Sarah! ⭐ 4.8/5 rating
[Profile Photo] [Settings ⚙️]

[QUICK STATS ROW - Horizontal Scroll]
3 Visits      8 hrs        2 Activities
Scheduled     Logged       Completed

[TODAY'S VISITS - Card List]

┌─────────────────────────────┐
│ 9:00 AM - Martha Smith      │
│ 📍 123 Oak Street           │
│ ⏱ 2 hours                   │
│ ✓ Assigned                  │
│ [VIEW/START] →              │
└─────────────────────────────┘

┌─────────────────────────────┐
│ 11:30 AM - James Johnson    │
│ 📍 456 Elm Ave              │
│ ⏱ 1.5 hours                 │
│ ⚪ Pending                   │
│ [VIEW/START] →              │
└─────────────────────────────┘

┌─────────────────────────────┐
│ 2:00 PM - Robert Lee        │
│ 📍 789 Pine Road            │
│ ⏱ 2 hours                   │
│ ⚪ Not Started              │
│ [VIEW/START] →              │
└─────────────────────────────┘

[BOTTOM NAVIGATION]
🏠 Home | 📋 Visits | 👤 Profile
```

**Components**:
- Sticky header with staff name, rating, settings
- Quick stats (next visit time, hours remaining, etc.)
- Visit cards in chronological order
- Color coding: Green (completed), Blue (in progress), Gray (pending)
- One-tap access to each visit

---

### 1.3 Visit Details Page (During Visit)
```
═══════════════════════════════════════════
              VISIT DETAILS
───────────────────────────────────────────

[Back Button] ← Exit [Menu ⋮]

CLIENT INFORMATION
─────────────────
Name: Martha Smith
Age: 78 | Gender: Female
Address: 123 Oak Street
Emergency Contact: John Smith (555-1234)

SPECIAL INSTRUCTIONS
─────────────────
"Martha prefers company over tasks. She takes 
insulin at noon. Ensure she drinks water."

┌─────────────────────────────┐
│ ✓ CHECK-IN COMPLETE        │
│ Arrived: 9:02 AM           │
│ Start Time: 9:00 AM        │
│ Duration: 2 hours          │
└─────────────────────────────┘

[VISIT CHECKLIST - Interactive Checkboxes]
─────────────────────────────
☑ Personal Care (hygiene, grooming, etc.)
☐ Meal Preparation (breakfast/lunch/snacks)
☑ Medications (reminders, administration)
☑ Housekeeping (dishes, laundry, tidying)
☐ Companionship (conversation, entertainment)
☑ Transportation (appointment, shopping, etc.)

[PROCEED TO ACTIVITIES] →
```

**Components**:
- Client details read-only
- Special instructions prominently displayed
- Check-in status with timestamp
- Interactive checkboxes for care tasks
- Each task can have optional note area
- Progress indicator (4/6 tasks complete)

---

### 1.4 Activity Selection Page
```
═══════════════════════════════════════════
        SELECT ACTIVITIES (Required: ≥1)
───────────────────────────────────────────

[Back] [Info ℹ]

SELECT AT LEAST 1 ACTIVITY

COGNITIVE 🧩
─────────────
☐ Crosswords / Word Games
☐ Memory Games / Brain Teasers  
☑ Journaling / Writing (Selected)
☐ Planning (Calendar, Goals)
☐ Reading (Books, News, Poetry)

PHYSICAL 💪
─────────────
☐ Short Walks (Around home/yard)
☑ Chair Exercises / Stretching (Selected)
☐ Movement Games (Simon Says, etc.)

CREATIVE 🎨
─────────────
☐ Coloring / Painting / Sketching
☐ Crafting (Knitting, DIY projects)
☐ Music (Playing, Singing, Listening)

SOCIAL 👥
─────────────
☐ Family Photos (Looking at/organizing)
☐ Phone Calls (Talking to loved ones)
☐ Storytelling / Personal Memories
☐ Cooking / Snacks (Preparing together)
☑ Cards / Board Games (Selected)

ENTERTAINMENT 🎬
─────────────────
☐ Movies / TV (Watching together)
☐ Gardening (Indoor/outdoor activities)

[Selected: 3 activities]

[ADD ACTIVITY NOTES]
Activity Details (Optional):
[___________________________
___________________________]

[✓ CONTINUE TO NOTES] →
```

**Components**:
- Visual checkboxes (not traditional list)
- Category headers with icons
- Counter showing selected activities
- Optional notes area for details
- Visual feedback for selected items (highlight)
- Prevent proceeding without ≥1 activity

---

### 1.5 Visit Notes & Completion Page
```
═══════════════════════════════════════════
              COMPLETE VISIT LOG
───────────────────────────────────────────

[Back] [SAVE DRAFT] [Submit ✓]

CLIENT CONDITION
─────────────────
Overall Mood: [Good ▼]
      └─ Excellent / Good / Fine / Low / Distressed

Energy Level: [Normal ▼]
      └─ High / Normal / Low / Very Low

Engagement: [Engaged ▼]
      └─ Highly Engaged / Engaged / Neutral / Withdrawn

Appetite: [Normal ▼]
      └─ Good / Normal / Poor / Refused

VISIT NOTES
─────────────────
General Observations:
[___________________________
___________________________
___________________________]

Any Concerns Observed?
[___________________________
___________________________]

Medication administered successfully? ✓ Yes ☐ No
If no: [Description: _________________]

CLIENT CHECKOUT
─────────────────
Checkout Time: 11:02 AM (Auto-filled)
Actual Duration: 2h 2min

[🔴 IF INCIDENT - REPORT NOW]
  ☐ Switch to Incident Report Form

SUMMARY
─────────────────
✓ All required fields complete
✓ 3 activities logged
✓ Client feedback: 4/5 stars
Ready to submit?

[❌ CANCEL] [💾 SAVE DRAFT] [✓ SUBMIT LOG]
```

**Components**:
- Mood/condition dropdowns with emojis
- Multi-line text areas for notes
- Yes/No for medication verification
- Incident escalation button
- Summary checklist before submit
- Auto-save draft functionality

---

### 1.6 Incident Report Form
```
═══════════════════════════════════════════
           FILE INCIDENT REPORT
───────────────────────────────────────────

⚠️ INCIDENT DETAILS - Required Fields

Incident Type: [Select ▼]
   └─ Injury / Medication Error / Fall / 
      Behavioral / Verbal Abuse / 
      Breach of Protocol / Other

Severity: [High ▼]
   └─ Critical / High / Medium / Low

Date/Time of Incident:
   [2026-02-24] [3:45 PM]

Client Involved: Martha Smith (Pre-filled)

Staff Involved (if applicable):
   [_________________]

DETAILED DESCRIPTION
─────────────────
What happened?
[___________________________
___________________________
___________________________
___________________________]

Action Taken Immediately:
[___________________________
___________________________]

Witnesses (Names):
[_________________]

Emergency Services Called? ☑ Yes ☐ No
  └─ If yes: Who responded? When?
     [_________________] [_______]

ATTACHMENTS (Photos if safe/appropriate)
─────────────────
[📷 ATTACH PHOTOS] - Max 3 files

[❌ CANCEL] [💾 SAVE] [✓ SUBMIT INCIDENT]

═══════════════════════════════════════════
```

**Components**:
- Clear incident type taxonomy
- Severity level indicator
- Required field validation
- Detailed narrative section with character count
- Witness documentation
- Emergency services tracking
- Photo/document attachment

---

## 2. SUPERVISOR DASHBOARD - UI LAYOUTS

### 2.1 Supervisor Home Dashboard
```
═══════════════════════════════════════════
      SUPERVISOR DASHBOARD
───────────────────────────────────────────

WEEKLY OVERVIEW
┌────────────────────┬────────────────────┐
│ Scheduled Visits   │ Completed Visits   │
│      38 / 40       │        34 / 40     │
│      95%           │       85%          │
└────────────────────┴────────────────────┘

┌────────────────────┬────────────────────┐
│ Pending Incidents  │ Performance Issues │
│        3           │         1          │
│    Review Now →    │   John's Tardiness │
└────────────────────┴────────────────────┘

QUICK ALERTS
───────────
🔴 HIGH: Fall at 456 Elm Ave (1:30 PM)
🟡 MED: Incomplete log from Sarah (9 AM visit)
🟡 MED: Schedule approval pending (4 visits)

STAFF PERFORMANCE THIS WEEK
───────────────────────────────
Name | Visits | Avg Rating | Incidents | Status
────────────────────────────────────────────
Sarah | 12 | 4.8/5 | 0 | ✓ Excellent
John  | 11 | 3.2/5 | 1 | ⚠ Monitor
Maria | 10 | 4.6/5 | 0 | ✓ Good
David | 9  | 4.1/5 | 0 | ✓ Good

[VIEW DETAILED PERFORMANCE] →

APPROVAL QUEUE
───────────────
☐ Schedule: 4 pending approvals
  [REVIEW NOW] →
  
☐ Incident Reports: 3 pending review
  [REVIEW NOW] →
  
☐ Warning Documentation: 1 pending
  [REVIEW NOW] →

CALENDAR VIEW (Weekly)
─────────────────────
Mon | Tue | Wed | Thu | Fri | Sat | Sun
 10 |  8  |  9  |  8  |  5  |  --  | --

[GENERATE WEEKLY REPORT] →
```

**Components**:
- 4-stat KPI cards
- Alert stack (color-coded)
- Staff performance table with sort/filter
- Approval queue with counts
- Weekly calendar heatmap
- Quick action buttons

---

### 2.2 Schedule Approval & Assignment Screen
```
═══════════════════════════════════════════
     SCHEDULE REVIEW & ASSIGNMENTS
───────────────────────────────────────────

[Filter by: Week ▼] [All Staff ▼] [All Clients ▼]

PENDING APPROVALS (4)
───────────────────────

┌─────────────────────────────────────┐
│ Mon, Feb 24 - 10:00 AM             │
│ Martha Smith (Client)               │
│ Requested: Sarah Johnson (Staff)    │
│ Duration: 2 hours                  │
│ Status: 🟡 PENDING APPROVAL        │
│ ─────────────────────────────────── │
│ [APPROVE] [REJECT] [REASSIGN]      │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│ Mon, Feb 24 - 2:00 PM              │
│ James Johnson (Client)              │
│ Requested: Maria Garcia (Staff)     │
│ Duration: 1.5 hours                │
│ Status: 🟡 PENDING ASSIGNMENT      │
│ ─────────────────────────────────── │
│ [ASSIGN] [HOLD] [CANCEL]           │
└─────────────────────────────────────┘

DRAG-DROP ASSIGNMENT (Alternative View)
───────────────────────────────────────

CLIENTS NEEDING COVERAGE    AVAILABLE STAFF
────────────────────────    ────────────────
🔴 Martha Smith             ✓ Sarah (2h avail)
   Feb 24, 10 AM            ✓ John (1.5h avail)
   2 hours                  ✓ Maria (3h avail)

🟡 James Johnson            ✓ David (4h avail)
   Feb 24, 2 PM
   1.5 hours

[Drag staff to client → Assignments appear]

[✓ SAVE ASSIGNMENTS]
```

**Components**:
- Filter/sort options
- Approval cards with status badges
- Quick action buttons
- Optional drag-drop interface
- Mobile: Form-based assignment
- Desktop: Drag-drop possible

---

### 2.3 Visit Log Review Screen
```
═══════════════════════════════════════════
         REVIEW VISIT LOGS
───────────────────────────────────────────

[Filter by: Week ▼] [Staff ▼] [Client ▼]
[Sort by: Date | Staff | Client | Rating] ▼
[Status: All ▼] [Unreviewed ▼]

LOGS PENDING REVIEW (7)
─────────────────────────

Log #2456
────────────────────────────────────────
Sarah Johnson | Martha Smith | Feb 24
Check-in: 9:02 AM | Check-out: 11:04 AM
Duration: 2h 2m

Status: ✓ Completed   Quality: Pending Review

CARE TASKS
✓ Personal Care | ✗ Meals | ✓ Medications
✓ Housekeeping | ✓ Company | ✓ Transportation

ACTIVITIES (3)
✓ Journaling | ✓ Chair Exercises | ✓ Board Games

CLIENT CONDITION
Mood: Good | Energy: Normal | Engagement: Engaged

GENERAL NOTES
"Martha was in good spirits. We did some light 
exercises and she enjoyed the card game. She 
took her noon medication without issue."

QUALITY ASSESSMENT
─────────────────
Your Rating: [3/5 ★★★☆☆] (Assign)
  └─ Areas to improve: Activity engagement low
  └─ Positive: Excellent medication administration

SUPERVISOR NOTES
[___________________________]

[APPROVE] [REQUEST REVISION] [FLAG FOR COACHING]

─────────────────────────────────────────

Log #2457
...

[LOAD MORE]
```

**Components**:
- Filter/sort toolbar
- Log card layout
- Care task checklist display
- Activities listed with checkmarks
- Client condition summary
- Quality rating assignment
- Notes and decision buttons

---

### 2.4 Spot Check Form
```
═══════════════════════════════════════════
          CONDUCT SPOT CHECK
───────────────────────────────────────────

Client: Martha Smith
Address: 123 Oak Street
Scheduled Visit: Sarah Johnson, 9 AM
Spot Check Time: 9:32 AM

VERIFICATION
─────────────
☑ Staff present and on time?  [Yes/No]
☑ Client available?  [Yes/No]
☐ Work in progress? [Yes/No - Describe]:
   [_________________]

OBSERVATIONS
──────────────

What activities are occurring?
[___________________________
___________________________]

Is staff providing care tasks?
☑ Yes - Describe: [___________]
☐ No - Why? [___________]

Professional Appearance
Staff is casually/appropriately/formal dressed?
[Select ▼]

QUALITY RATING
──────────────
Overall Quality: [★★★★☆ 4/5]

Rate each area:
• Attention to Client: [★★★★☆]
• Task Completion: [★★★★☆]
• Communication: [★★★★☆]
• Safety Practices: [★★★★☆]

PRAISE POINTS (Positive Feedback)
[___________________________]

AREAS TO IMPROVE
[___________________________]

FOLLOW-UP REQUIRED?
☐ Yes - Schedule coaching session:
   [Date: ________] [Topics: _________]

[✓ COMPLETE SPOT CHECK]
```

**Components**:
- Pre-filled client/visit info
- Yes/No verification checkboxes
- Observation text areas
- Star rating system
- Positive/constructive feedback fields
- Follow-up scheduling option

---

### 2.5 Weekly Report Generation
```
═══════════════════════════════════════════
      GENERATE WEEKLY REPORT
───────────────────────────────────────────

Week of: February 24, 2026

REPORT TYPE
○ Executive Summary (for Owner)
● Detailed Report (for Records)
○ Staff Performance Only
○ Client Performance Only

INCLUDE SECTIONS
☑ Schedule Summary
☑ Staffing Metrics  
☑ Quality Metrics
☑ Incidents & Warnings
☑ Staff Recognition
☑ Areas for Improvement
☑ Recommendations

FORMAT
● PDF (Print-friendly)
○ Excel (Data export)
○ Google Sheets (Share)

[GENERATE REPORT]

┌─────────────────────────────────────┐
│ ✓ Report Generated!                 │
│                                     │
│ Weekly Summary: Feb 24-Mar 2, 2026 │
│ • 40 visits scheduled               │
│ • 38 visits completed (95%)        │
│ • 3 incidents reported             │
│ • Staff satisfaction: 4.2/5        │
│                                     │
│ [📥 DOWNLOAD PDF] [📧 EMAIL]      │
│ [👁 PREVIEW] [🗂 ARCHIVES]        │
└─────────────────────────────────────┘
```

**Components**:
- Report template selector
- Section checkboxes
- Format options (PDF/Excel/Sheets)
- Generation confirmation
- Download/email/preview options

---

## 3. OWNER DASHBOARD - UI LAYOUTS

### 3.1 Owner Executive Dashboard
```
═══════════════════════════════════════════
      OWNER EXECUTIVE DASHBOARD
───────────────────────────────────────────

FINANCIAL SUMMARY - February 2026
┌──────────────┬──────────────┬──────────────┐
│ Revenue      │ Costs        │ Net Profit   │
│ $24,850      │ $14,200      │ $10,650      │
│ +5% vs Jan   │ -2% vs Jan   │ +12% vs Jan  │
└──────────────┴──────────────┴──────────────┘

OPERATIONAL KPIs
┌──────────────┬──────────────┬──────────────┐
│ Clients      │ Staff        │ Visits       │
│ 28 active    │ 12 (2 new)   │ 380 / 385    │
│ +2 this mo   │ 1 vacancy    │ 98.7%        │
└──────────────┴──────────────┴──────────────┘

ALERTS & EXCEPTIONS
───────────────────
🔴 CRITICAL: 1 serious incident (fall,ambulance called)
🟡 WARNING: Staff turnover spike (1 resignation)
🟢 POSITIVE: New client acquisition +25%

TOP PERFORMERS
──────────────
1. Sarah Johnson - 4.8/5 (180 hrs)
2. Maria Garcia - 4.6/5 (165 hrs)
3. David Lee - 4.1/5 (140 hrs)

UNDERPERFORMERS
────────────────
⚠️ John Smith - 3.2/5 (Low engagement)
   Action: Coaching scheduled

CLIENT SATISFACTION TREND
  Feb: 4.3/5 ★★★★☆
  Jan: 4.1/5 ★★★★☆
  Dec: 3.9/5 ★★★☆☆

[📊 DETAILED ANALYTICS] [📄 FULL MONTHLY REPORT]
```

**Components**:
- 3-metric KPI cards with trends
- Critical alerts stack
- Top/bottom performer lists
- Satisfaction trend chart
- Quick navigation to detailed reports

---

### 3.2 Staff Management & Hiring
```
═══════════════════════════════════════════
        STAFF HIRING & APPROVALS
───────────────────────────────────────────

NEW APPLICANTS PENDING APPROVAL (2)
──────────────────────────────────────

┌─────────────────────────────────────┐
│ Amanda Peterson                      │
│ Position: Home Care Aide             │
│ Application Date: Feb 20, 2026       │
│ Status: 🟡 PENDING BG CHECK        │
│ ─────────────────────────────────── │
│ Background Check: 🟠 In Progress   │
│   CORI: ✓ Completed (Clear)        │
│   FBI: ⚙️ Processing                │
│   Abuse Registry: ⏳ Pending        │
│   References: ✓ Checked (Excellent)│
│ ─────────────────────────────────── │
│ [APPROVE] [REQUEST MORE INFO]       │
│ [HOLD] [REJECT]                     │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│ Michael Torres                       │
│ Position: Home Care Aide             │
│ Application Date: Feb 15, 2026       │
│ Status: 🟡 READY FOR APPROVAL      │
│ ─────────────────────────────────── │
│ ✓ All BG Checks Passed              │
│ ✓ References Verified (Good)        │
│ ✓ Interview Completed               │
│ ⏳ Onboarding Training: Feb 28       │
│ ─────────────────────────────────── │
│ [✓ APPROVE HIRE] [HOLD] [REJECT]   │
└─────────────────────────────────────┘

ACTIVE STAFF DIRECTORY
──────────────────────

[Search by name...] [Filter by status ▼]

Name | Position | Hours | Rating | Status
──────────────────────────────────────────
Sarah | Aide | 480 | 4.8/5 | ✓ Active
John | Aide | 420 | 3.2/5 | ⚠️ Watch
Maria | Aide | 450 | 4.6/5 | ✓ Active
David | Aide | 380 | 4.1/5 | ✓ Active
...

[+ ADD NEW STAFF MEMBER]
```

**Components**:
- Applicant cards with BG check status
- Background check progress tracker
- Approval decision buttons
- Active staff directory with filtering
- Add new staff button

---

### 3.3 Financial Summary & Reports
```
═══════════════════════════════════════════
        FINANCIAL OVERVIEW
───────────────────────────────────────────

PERIOD: February 2026   [Select Month ▼]

REVENUE BREAKDOWN
─────────────────
By Client:
• Martha Smith: $3,200 (12 visits)
• James Johnson: $2,800 (10 visits)
• Robert Lee: $2,400 (9 visits)
• Other (25 clients): $16,450

Total Revenue: $24,850

By Service Type:
• Standard Care: $22,100 (89%)
• Assessment/Eval: $1,850 (7%)
• Respite Care: $900 (4%)

EXPENSES
─────────────
Salaries: $12,100 (81%)
  • Wages: $11,500
  • Taxes/Benefits: $600

Operations: $2,100 (19%)
  • Supplies: $800
  • Office: $600
  • Insurance: $700

Total Costs: $14,200

PROFITABILITY
──────────────
Revenue: $24,850
Costs: $14,200
Net Profit: $10,650
Margin: 42.8%

HOURS SUMMARY
──────────────
Total Billable Hours: 380 hrs
Average Hourly Rate: $65/hr
Total Staff Hours Worked: 420 hrs
(Includes training/admin time)

[📥 EXPORT EXCEL] [🖨️ PRINT PDF] 
[📊 DETAILED ANALYSIS]
```

**Components**:
- Period selector
- Revenue breakdown by client/service
- Expense summary with percentages
- Profitability metrics
- Hours analysis
- Export options

---

### 3.4 Client Acquisition Tracking
```
═══════════════════════════════════════════
      CLIENT ACQUISITION FUNNEL
───────────────────────────────────────────

Month: February 2026

PIPELINE
─────────
Inquiries:        15
└─> Convert: 33%

Consultations:    5
└─> Convert: 60%

Offers Sent:      3
└─> Convert: 66%

☑ Clients Signed: 2 (New)

DETAILS
───────

New Leads (This Month)
• Grace Park - Inquiry Feb 15 (Not Yet Contacted)
• Henry Davis - Inquiry Feb 18 (Consultation Scheduled)
• Patricia Johnson - Inquiry Feb 22 (Pending)

In Progress
☐ Susan Miller - Consultation Feb 25
  Status: Sent proposal on Feb 23
  
☐ George Brown - Consultation Feb 26
  Status: Good fit, awaiting decision

Recently Signed
✓ Richard White - Signed Feb 20
  Service Start: Mar 3, 2026
  Frequency: 3x weekly (6 hrs)
  
✓ Dorothy Hayes - Signed Feb 22
  Service Start: Mar 1, 2026
  Frequency: 2x weekly (4 hrs)

CONVERSION RATE TREND
Feb: 33% (2 of 6 moved forward)
Jan: 28% (1 of 5 moved forward)
Dec: 25% (1 of 4 moved forward)

[ADD NEW LEAD] [IMPROVE CONVERSION PROCESS]
```

**Components**:
- Pipeline funnel visual
- Conversion percentages
- Lead list with status
- In-progress tracking
- Recently signed clients
- Trend chart

---

## 4. MOBILE-RESPONSIVE DESIGN CHECKLIST

### All Screens Must Support:
- **Single-column layout** on phones (< 768px)
- **Two-column on tablets** (768px-1024px)
- **Multi-column on desktop** (> 1024px)

### Touch-Friendly Elements:
- Buttons minimum 44px × 44px
- Spacing between buttons (8px minimum)
- Tap target size adequate for finger
- No hover-only interactions
- Swipeable lists/cards

### Performance:
- Images optimized (< 100KB per image)
- Lazy loading for lists
- Minimize API calls
- Cache session data locally
- Offline capability (basic functions)

### Accessibility:
- Alt text on all images
- ARIA labels for buttons
- Color contrast ratio > 4.5:1
- Keyboard navigation support
- Screen reader compatible

---

## 5. FORM VALIDATION EXAMPLES

### Real-Time Validation
```
Email field:
• As user types → Check format
• "user@example" → ❌ Missing domain
• "user@example.com" → ✓ Valid

Phone field:
• "555-1234" → ⚠️ Missing area code
• "555-123-4567" → ✓ Valid
• "+1-555-123-4567" → ✓ Valid

Dates:
• Must be > Today for future visits
• Past visits cannot be edited
• End time > Start time
```

### Error Messages
```
Clear, actionable errors:
✓ "Email format invalid. Use name@domain.com"
✗ "Error 422"

✓ "Password must include 1 uppercase letter"
✗ "Invalid password"

✓ "Check-out time must be after check-in"
✗ "Times invalid"
```

---

## 6. NO-CODE PLATFORM UI RECOMMENDATIONS

### Bubble.io
- Use **Repeating Groups** for lists
- **Input elements** for forms
- **Workflows** for interactions
- **Responsive Engine** for mobile

### Glide
- Use **Tables** for view data
- **Details screens** for drill-down
- **Bottom sheets** for modals (mobile)
- Built-in responsive design

### Softr
- Use **Blocks** for UI sections
- **Collections** for lists
- **Forms** for data entry
- Responsive by default
