# Data Structure & Database Schema

## 1. CORE TABLES

### 1.1 Users Table
**Purpose**: Store all system users with role assignment

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| user_id | UUID | Yes | Primary key |
| email | String (Email) | Yes | Unique, login identifier |
| password_hash | String | Yes | Hashed password |
| first_name | String | Yes | |
| last_name | String | Yes | |
| phone | String | Yes | Mobile number |
| role | Select | Yes | Values: Staff, Supervisor, Owner |
| status | Select | Yes | Values: Active, Inactive, On Leave |
| hire_date | Date | Yes | |
| profile_photo | Image | No | Avatar URL |
| address | String | No | Home address |
| emergency_contact | String | No | Name + phone |
| created_at | DateTime | Auto | System timestamp |
| updated_at | DateTime | Auto | Last modified timestamp |

**Indexes**: email, role, status

---

### 1.2 Clients Table
**Purpose**: Store information about clients receiving care

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| client_id | UUID | Yes | Primary key |
| first_name | String | Yes | |
| last_name | String | Yes | |
| date_of_birth | Date | Yes | For age calculation |
| gender | Select | Yes | M/F/Other |
| phone | String | No | Client or emergency contact |
| address | String | Yes | Service location |
| city | String | Yes | |
| state | String | Yes | |
| zip_code | String | Yes | |
| medical_history | Text | No | Description (allergies, conditions) |
| emergency_contact_name | String | Yes | |
| emergency_contact_phone | String | Yes | |
| primary_contact_person | String | No | Person responsible for referral |
| primary_contact_email | String | No | |
| contract_start_date | Date | Yes | |
| contract_end_date | Date | No | Null if ongoing |
| visit_frequency | Select | Yes | Values: Daily, 3x/week, 2x/week, Weekly, As-needed |
| visit_duration_hours | Number | Yes | Typical visit length (1-4 hours) |
| assigned_staff | Array/LinkField | No | FK to Users (staff assigned) |
| status | Select | Yes | Values: Active, Paused, Completed, Inactive |
| monthly_rate | Currency | No | Service rate per visit or monthly |
| special_instructions | Text | No | Care notes, preferences |
| created_at | DateTime | Auto | |
| updated_at | DateTime | Auto | |

**Indexes**: status, contract_start_date, assigned_staff

---

### 1.3 Schedules Table
**Purpose**: Track scheduled visits (one record per visit)

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| schedule_id | UUID | Yes | Primary key |
| client_id | UUID (FK) | Yes | Link to client |
| assigned_staff_id | UUID (FK) | Yes | Link to staff member |
| scheduled_date | Date | Yes | |
| scheduled_start_time | Time | Yes | |
| scheduled_end_time | Time | Yes | |
| visit_type | Select | Yes | Values: Standard, Assessment, Follow-up, Respite |
| status | Select | Yes | Values: Scheduled, Confirmed, In-Progress, Completed, Cancelled, No-Show |
| created_at | DateTime | Auto | When schedule was created |
| updated_at | DateTime | Auto | |
| notes | Text | No | Special instructions for this visit |
| approval_status | Select | Yes | Values: Pending, Approved, Rejected |
| approved_by | UUID (FK) | No | Link to supervisor who approved |
| approved_at | DateTime | No | When approved |

**Indexes**: scheduled_date, assigned_staff_id, client_id, status, approval_status

---

### 1.4 Visit Logs Table
**Purpose**: Record what actually happened during a visit

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| log_id | UUID | Yes | Primary key |
| schedule_id | UUID (FK) | Yes | Link to schedule |
| staff_id | UUID (FK) | Yes | Staff member who submitted |
| client_id | UUID (FK) | Yes | Client visited |
| log_date | Date | Yes | Date of visit |
| check_in_time | DateTime | Yes | Staff arrival time |
| check_out_time | DateTime | Yes | Staff departure time |
| actual_duration_minutes | Number | Auto | Calculated from check-in/out |
| **CARE TASKS COMPLETED** | | | Use Checkbox or Boolean fields |
| personal_care | Boolean | Yes | Hygiene, bathing, etc. |
| meal_prep | Boolean | Yes | Prepared meal/snacks |
| medications | Boolean | Yes | Administered/reminded meds |
| housekeeping | Boolean | Yes | Cleaning, laundry, etc. |
| companionship | Boolean | Yes | Social interaction |
| transportation | Boolean | Yes | Accompanied client somewhere |
| care_tasks_notes | Text | No | Details on care tasks |
| **ACTIVITIES** | | | |
| activities_completed | Array/MultiSelect | Yes | Values: See Activity List Below |
| activity_count | Number | Auto | Count of selected activities |
| activity_notes | Text | No | Detailed notes on activities |
| **CLIENT CONDITION** | | | |
| client_mood | Select | Yes | Values: Excellent, Good, Fine, Low, Distressed |
| client_energy | Select | Yes | Values: High, Normal, Low, Very Low |
| engagement_level | Select | Yes | Values: Highly engaged, Engaged, Neutral, Withdrawn |
| appetite | Select | Yes | Values: Good, Normal, Poor, Refused |
| **GENERAL NOTES** | | | |
| general_notes | Text | No | Free-form observations |
| concerns_observed | Text | No | Any health or safety concerns |
| quality_score | Number | No | 1-5 rating (supervisor-assigned) |
| submitted_at | DateTime | Yes | When log was submitted |
| approved_by | UUID (FK) | No | Supervisor approval |
| status | Select | Yes | Values: Draft, Submitted, Approved, Under Review |

**Indexes**: log_date, staff_id, client_id, schedule_id, status

---

### 1.5 Activities Reference Table
**Purpose**: Lookup table for activity options (read-only list)

| Field | Type | Notes |
|-------|------|-------|
| activity_id | UUID | Primary key |
| activity_name | String | |
| category | Select | Values: Cognitive, Physical, Creative, Social, Entertainment |
| description | Text | Why it's beneficial |

**Sample Data**:
| Category | Activities |
|----------|-----------|
| Cognitive | Crosswords, Memory games, Journaling, Planning, Reading |
| Physical | Short walks, Chair exercises, Movement games |
| Creative | Coloring, Painting, Crafting, Music |
| Social | Family photos, Phone calls, Storytelling, Cooking/snacks, Cards/board games |
| Entertainment | Movie/TV, Gardening |

---

### 1.6 Incidents Table
**Purpose**: Track safety issues, accidents, behavioral incidents

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| incident_id | UUID | Yes | Primary key |
| report_date | Date | Yes | When incident occurred |
| report_time | Time | Yes | |
| reported_by | UUID (FK) | Yes | Staff member or supervisor |
| client_id | UUID (FK) | Yes | Client involved |
| staff_id | UUID (FK) | No | Staff involved (if applicable) |
| incident_type | Select | Yes | Values: Injury, Medication Error, Behavioral, Fall, Verbal Abuse, Breach of Protocol, Other |
| severity | Select | Yes | Values: Critical, High, Medium, Low |
| description | Text | Yes | Detailed explanation |
| action_taken | Text | Yes | Immediate response |
| witnesses | Text | No | Names of people present |
| emergency_services | Boolean | Yes | Was 911/ambulance called? |
| review_status | Select | Yes | Values: Pending, Reviewed, Resolved, Escalated |
| reviewed_by | UUID (FK) | No | Supervisor/Owner review |
| reviewed_date | DateTime | No | |
| review_notes | Text | No | Comments from reviewer |
| created_at | DateTime | Auto | |

**Indexes**: report_date, client_id, staff_id, severity, review_status

---

### 1.7 Staff Performance / Warning Records Table
**Purpose**: Track performance issues and corrective actions

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| warning_id | UUID | Yes | Primary key |
| staff_id | UUID (FK) | Yes | Employee |
| warning_date | Date | Yes | When issue occurred |
| issue_category | Select | Yes | Values: Tardiness, Incomplete Work, Absence, Breach of Protocol, Performance, Other |
| description | Text | Yes | Specific issue |
| severity | Select | Yes | Values: Verbal, Written, Final |
| documented_by | UUID (FK) | Yes | Supervisor |
| action_required | Text | No | What staff needs to improve |
| follow_up_date | Date | No | When to reassess |
| follow_up_notes | Text | No | Results of follow-up |
| resolved | Boolean | Yes | Issue addressed? |
| created_at | DateTime | Auto | |

**Indexes**: staff_id, warning_date

---

### 1.8 Background Checks Table
**Purpose**: Track hiring/compliance requirements

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| bg_check_id | UUID | Yes | Primary key |
| staff_id | UUID (FK) | Yes | Employee |
| check_type | Select | Yes | Values: CORI, FBI, Abuse Registry, References |
| status | Select | Yes | Values: Pending, Completed, Approved, Rejected |
| completion_date | Date | No | |
| approval_date | Date | No | When owner approved |
| approved_by | UUID (FK) | No | Owner approval |
| notes | Text | No | |
| expiry_date | Date | No | When renewal needed |
| created_at | DateTime | Auto | |

**Indexes**: staff_id, status, expiry_date

---

### 1.9 Client Feedback Table
**Purpose**: Collect ratings and feedback from clients/families

| Field | Type | Required | Notes |
|----------|---------|----------|-------|
| feedback_id | UUID | Yes | Primary key |
| log_id | UUID (FK) | Yes | Link to visit log |
| staff_id | UUID (FK) | Yes | Who was evaluated |
| client_id | UUID (FK) | Yes | |
| feedback_date | Date | Yes | |
| overall_rating | Select | Yes | Values: 1-5 stars |
| punctuality_rating | Number (1-5) | No | |
| professionalism_rating | Number (1-5) | No | |
| care_quality_rating | Number (1-5) | No | |
| engagement_rating | Number (1-5) | No | |
| comments | Text | No | Open feedback |
| would_request_again | Boolean | Yes | Would like same caregiver? |
| created_at | DateTime | Auto | |

**Indexes**: staff_id, feedback_date

---

### 1.10 Spot Checks Table
**Purpose**: Record supervisor quality assurance visits

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| spot_check_id | UUID | Yes | Primary key |
| schedule_id | UUID (FK) | Yes | Visit being checked |
| supervisor_id | UUID (FK) | Yes | Supervisor conducting check |
| client_id | UUID (FK) | Yes | |
| check_date | Date | Yes | |
| check_time | Time | Yes | |
| attended | Boolean | Yes | Was staff present? |
| tasks_being_completed | Boolean | Yes | Were tasks underway? |
| quality_score | Number (1-5) | Yes | Rating |
| observations | Text | Yes | What was observed |
| concerns_noted | Text | No | Issues identified |
| praise_points | Text | No | Positive feedback |
| follow_up_required | Boolean | Yes | |
| follow_up_notes | Text | No | Next steps |
| created_at | DateTime | Auto | |

**Indexes**: check_date, supervisor_id, schedule_id

---

### 1.11 Revenue/Billing Table
**Purpose**: Track billable visits and revenue

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| invoice_id | UUID | Yes | Primary key |
| client_id | UUID (FK) | Yes | |
| billing_month | Date | Yes | Month billed for |
| visit_count | Number | Yes | Completed visits |
| hours_worked | Number | Yes | Total hours |
| rate_per_visit | Currency | Yes | |
| rate_per_hour | Currency | No | If hourly |
| subtotal | Currency | Auto | |
| taxes | Currency | No | Calculated |
| total_amount | Currency | Auto | |
| status | Select | Yes | Values: Draft, Sent, Paid, Overdue |
| invoice_date | Date | Yes | |
| due_date | Date | Yes | |
| payment_received_date | Date | No | |
| payment_method | Select | No | Values: Check, Bank Transfer, Credit Card |
| created_at | DateTime | Auto | |

**Indexes**: client_id, billing_month, status

---

### 1.12 Mentoring Sessions Table
**Purpose**: Track supervisor coaching and development

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| mentoring_id | UUID | Yes | Primary key |
| staff_id | UUID (FK) | Yes | Staff being mentored |
| supervisor_id | UUID (FK) | Yes | Supervisor |
| session_date | Date | Yes | |
| session_duration_minutes | Number | Yes | |
| topics_discussed | Text | Yes | What was covered |
| feedback_provided | Text | No | Coaching points |
| goals_set | Text | No | Development goals |
| follow_up_date | Date | No | Next session |
| notes | Text | No | |
| created_at | DateTime | Auto | |

**Indexes**: staff_id, session_date

---

## 2. RELATIONSHIP DIAGRAM

```
Users (1) ──────→ (M) Schedules ──────→ (1) Clients
  │                    │
  │                    └─→ (M) Visit Logs
  │
  ├─→ (M) Incidents
  ├─→ (M) Staff Performance
  ├─→ (M) Background Checks
  ├─→ (M) Client Feedback
  ├─→ (M) Mentoring Sessions
  └─→ (M) Spot Checks

Activities (Reference) ──→ (M) Visit Logs
Schedules ──→ (1) Revenue/Billing
```

---

## 3. VIEW/QUERY REQUIREMENTS

### For Staff Dashboard
- **Today's Visits**: All schedules for logged-in staff today
- **Visit Details**: Single schedule with client info, special instructions
- **My Performance**: Monthly average ratings, incidents count

### For Supervisor Dashboard
- **Pending Approvals**: Schedules with approval_status = Pending
- **Weekly Summary**: All logs for week, compliance metrics
- **Staff Performance**: Average log quality, activity engagement, incident rate
- **Performance Issues**: All warnings for staff member

### For Owner Dashboard
- **Monthly Revenue**: Sum of Revenue table for current month
- **Client Status**: All clients with visit frequency, contract dates
- **Staff Metrics**: Hours worked, incidents, feedback scores
- **Financial Dashboard**: Revenue vs expenses vs profit

---

## 4. NO-CODE PLATFORM DATA MAPPING

### Bubble.io
- Tables → Database Collections
- Relationships → Linked Records
- Workflows → Bubble Workflows
- API → Bubble's API Connector

### Airtable (with Glide/Softr)
- Tables → Airtable Bases
- Records → Rows
- Fields → Columns
- Linked Records → Airtable Links
- View filtering built into Glide/Softr

### Google Sheets (Glide)
- Sheets → Glide Tables
- Rows → Records
- Columns → Fields
- Multiple sheets for each table

---

## 5. DATA VALIDATION RULES

### Users
- Email must be unique and valid format
- Phone must be valid format (10+ digits)
- Role must be Staff, Supervisor, or Owner

### Schedules
- Scheduled end time must be after start time
- Visit duration must match contract duration
- Assigned staff must have Active status

### Visit Logs
- Check-out time must be after check-in time
- At least 1 activity must be selected
- Cannot submit log without care tasks marked

### Incidents
- Severity & type must be selected
- Description required (minimum 20 characters)
- Reviewed_by required before status changes to Resolved

### Billing
- Total amount must equal (visit_count × rate) + taxes
- Due date must be after invoice date

---

## 6. AUDIT LOG REQUIREMENTS

Log all changes to:
- User role or status changes
- Schedule approvals/rejections
- Incident status changes
- Staff warning documentation
- Background check approvals

**Include**: timestamp, user_id, action, before_value, after_value, reason
