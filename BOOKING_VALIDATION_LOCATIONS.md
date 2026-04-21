# Validation Locations - Appointment Booking Only

## Overview
This document shows validation locations specifically for the **BOOKING** functionality (excluding cancel and reschedule features).

---

## FRONTEND VALIDATIONS

### File: `clinic-frontend/src/pages/patient/PatientBooking.jsx`

#### 1. Required Fields Validation
**Line Number**: 26
**Code**:
```javascript
const canProceed = form.doctorId && form.date && form.slotId;
```
**What it validates**:
- Doctor must be selected (doctorId not empty)
- Date must be selected (date not empty)
- Time slot must be selected (slotId not empty)

**Purpose**: Ensures all mandatory fields are filled before proceeding

---

#### 2. Continue Button Disabled State
**Line Number**: 235
**Code**:
```javascript
<button
    className="btn btn-primary"
    disabled={!canProceed}
    onClick={() => setStep(2)}
>
    Continue →
</button>
```
**What it validates**: Button is disabled if any required field is missing

**Visual Effect**: Button appears grayed out and cannot be clicked

---

#### 3. Past Date Prevention
**Line Number**: 205
**Code**:
```javascript
<input
    id="date" 
    type="date"
    className="form-control"
    min={today}
    value={form.date}
    onChange={(e) => setForm((p) => ({ ...p, date: e.target.value, slotId: '', slotTime: '' }))}
/>
```
**What it validates**: Only future dates can be selected

**Implementation**: HTML5 `min` attribute set to today's date

---

#### 4. Doctor Selection Required
**Line Number**: 175
**Code**:
```javascript
<select
    id="doctor"
    className="form-control"
    value={form.doctorId}
    onChange={(e) => setForm((p) => ({ ...p, doctorId: e.target.value, slotId: '', slotTime: '' }))}
>
    <option value="">— Choose a specialist —</option>
    {filteredDoctors.map((d) => (
        <option key={d.uuid} value={d.uuid}>
            Dr. {d.firstName} {d.lastName}{d.specialization ? ` · ${d.specialization}` : ''}
        </option>
    ))}
</select>
```
**What it validates**: Doctor must be selected from dropdown

**Default State**: Empty string (invalid)

---

#### 5. Booked Slot Prevention
**Line Number**: 220-230
**Code**:
```javascript
<button
    key={slot.id}
    disabled={!slot.isAvailable}
    className={`${styles.slot} ${!slot.isAvailable ? styles.slotBooked : form.slotId === slot.id ? styles.slotSelected : styles.slotFree}`}
    onClick={() => slot.isAvailable && setForm((p) => ({ ...p, slotId: slot.id, slotTime: slot.startTime }))}
>
    {slot.startTime}
</button>
```
**What it validates**: Already booked slots cannot be selected

**Visual Effect**: Booked slots appear grayed out

---

#### 6. Empty Slots Handling
**Line Number**: 210-218
**Code**:
```javascript
{slotsLoading ? (
    <div className={styles.slotLoadingRow}>
        <div className="spinner spinner-sm" /><span>Loading slots…</span>
    </div>
) : slots.length === 0 ? (
    <div className="empty-state">
        <div className="empty-icon"><Inbox size={48} color="#94a3b8" /></div>
        <p>No available slots for this date.</p>
    </div>
) : (
    // Display slots
)}
```
**What it validates**: Shows appropriate message when no slots available

**States Handled**:
- Loading state
- No slots available
- Slots available

---

## BACKEND VALIDATIONS

### File: `clinic-backend/src/main/java/com/medicare/clinic/controller/AppointmentController.java`

#### 7. Authentication & Authorization
**Line Number**: 65-70
**Code**:
```java
@PostMapping("/book")
@PreAuthorize("hasRole('PATIENT')")
public ResponseEntity<AppointmentResponse> bookAppointment(
        @Valid @RequestBody AppointmentBookRequest request,
        @AuthenticationPrincipal UserDetails userDetails) {
    User patient = resolveUser(userDetails.getUsername());
    return ResponseEntity.status(HttpStatus.CREATED)
            .body(appointmentService.bookAppointment(request, patient));
}
```
**What it validates**:
- User must be authenticated (JWT token)
- User must have PATIENT role

**Error Response**: 401 Unauthorized or 403 Forbidden

---

#### 8. Request Body Validation
**Line Number**: 65
**Code**:
```java
@Valid @RequestBody AppointmentBookRequest request
```
**What it validates**: Triggers validation annotations in DTO class

**Validates**: All fields in AppointmentBookRequest

---

#### 9. User Existence Check
**Line Number**: 150-153
**Code**:
```java
private User resolveUser(String email) {
    return userRepository.findByEmail(email)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));
}
```
**What it validates**: User exists in database

**Error Response**: 401 Unauthorized

---

### File: `clinic-backend/src/main/java/com/medicare/clinic/service/AppointmentService.java`

#### 10. Doctor Existence Validation
**Line Number**: 70-75
**Code**:
```java
public AppointmentResponse bookAppointment(AppointmentBookRequest request, User patient) {
    User doctor = userRepository.findByUuid(request.getDoctorUuid())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Doctor not found"));
    
    // Continue booking...
}
```
**What it validates**: Selected doctor exists in database

**Error Response**: 404 Not Found

---

#### 11. Double Booking Prevention (MOST IMPORTANT)
**Line Number**: 85-92
**Code**:
```java
boolean conflict = appointmentRepository.existsByDoctorIdAndAppointmentDateAndStartTimeAndStatusNot(
        doctor.getId(), 
        request.getAppointmentDate(), 
        request.getStartTime(), 
        AppointmentStatus.CANCELLED
);

if (conflict) {
    throw new ResponseStatusException(HttpStatus.CONFLICT, 
        "This time slot is already booked.");
}
```
**What it validates**: 
- Checks if slot is already booked
- Excludes cancelled appointments
- Prevents two patients booking same slot

**Error Response**: 409 Conflict

**Business Logic**: 
- Query checks: doctor + date + time + status != CANCELLED
- If exists → slot is taken
- If not exists → slot is available

---

#### 12. Slot Availability Calculation
**Line Number**: 40-50
**Code**:
```java
public List<LocalTime> getAvailableSlots(Long doctorId, LocalDate date) {
    // Get doctor's schedule for the day
    List<DoctorSchedule> schedules = doctorScheduleRepository
            .findByDoctorIdAndDayOfWeekAndActiveTrue(doctorId, date.getDayOfWeek());
    
    if (schedules.isEmpty()) {
        return List.of(); // No schedule = no slots
    }
    
    // Get already booked slots
    Set<LocalTime> bookedSlots = appointmentRepository
            .findByDoctorIdAndAppointmentDateAndStatusNot(doctorId, date, AppointmentStatus.CANCELLED)
            .stream()
            .map(Appointment::getStartTime)
            .collect(Collectors.toSet());
    
    // Generate 30-minute slots and exclude booked ones
    // Return only available slots
}
```
**What it validates**:
- Doctor has schedule for selected day
- Excludes already booked slots
- Returns only available time slots

---

### File: `clinic-backend/src/main/java/com/medicare/clinic/dto/AppointmentBookRequest.java`

#### 13. DTO Field Validations
**Code**:
```java
public class AppointmentBookRequest {
    
    @NotBlank(message = "Doctor UUID is required")
    private String doctorUuid;
    
    @NotNull(message = "Appointment date is required")
    @Future(message = "Appointment date must be in the future")
    private LocalDate appointmentDate;
    
    @NotNull(message = "Start time is required")
    private LocalTime startTime;
    
    @Size(max = 500, message = "Notes cannot exceed 500 characters")
    private String notes; // Optional field
}
```
**What it validates**:
- `@NotBlank`: Doctor UUID is required and not empty
- `@NotNull`: Date and time are required
- `@Future`: Date must be in the future
- `@Size`: Notes limited to 500 characters

**Error Response**: 400 Bad Request with validation messages

---

### File: `clinic-backend/src/main/java/com/medicare/clinic/entity/Appointment.java`

#### 14. Database Constraints
**Code**:
```java
@Entity
@Table(name = "appointments")
public class Appointment {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(unique = true, nullable = false)
    private String uuid;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "patient_id", nullable = false)
    private User patient;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "doctor_id", nullable = false)
    private User doctor;
    
    @Column(nullable = false)
    private LocalDate appointmentDate;
    
    @Column(nullable = false)
    private LocalTime startTime;
    
    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    @Builder.Default
    private AppointmentStatus status = AppointmentStatus.PENDING;
}
```
**What it validates**:
- UUID must be unique
- Patient, doctor, date, time, status cannot be NULL
- Foreign key constraints on patient_id and doctor_id

**Error Response**: SQL Exception if constraints violated

---

## VALIDATION SUMMARY TABLE

| # | Validation | File | Line | Layer | Type |
|---|------------|------|------|-------|------|
| 1 | Required Fields (Doctor, Date, Slot) | PatientBooking.jsx | 26 | Frontend | Logic |
| 2 | Continue Button Disabled | PatientBooking.jsx | 235 | Frontend | UI |
| 3 | Past Date Prevention | PatientBooking.jsx | 205 | Frontend | HTML5 |
| 4 | Doctor Selection Required | PatientBooking.jsx | 175 | Frontend | UI |
| 5 | Booked Slot Prevention | PatientBooking.jsx | 220 | Frontend | UI |
| 6 | Empty Slots Handling | PatientBooking.jsx | 210 | Frontend | Logic |
| 7 | Authentication & Authorization | AppointmentController.java | 65 | Backend | Security |
| 8 | Request Body Validation | AppointmentController.java | 65 | Backend | DTO |
| 9 | User Existence Check | AppointmentController.java | 150 | Backend | Database |
| 10 | Doctor Existence | AppointmentService.java | 70 | Backend | Database |
| 11 | **Double Booking Prevention** | AppointmentService.java | 85 | Backend | Business Logic |
| 12 | Slot Availability Calculation | AppointmentService.java | 40 | Backend | Business Logic |
| 13 | DTO Field Validations | AppointmentBookRequest.java | - | Backend | Annotation |
| 14 | Database Constraints | Appointment.java | - | Database | Schema |

---

## VALIDATION FLOW

```
User Opens Booking Page
    ↓
1. Select Doctor → Validation: Must select from dropdown (Line 175)
    ↓
2. Select Date → Validation: Must be future date (Line 205)
    ↓
3. System Loads Slots → Validation: Check doctor schedule (Service Line 40)
    ↓
4. Select Time Slot → Validation: Slot must be available (Line 220)
    ↓
5. Click Continue → Validation: All fields required (Line 26, 235)
    ↓
6. Review & Confirm → Click "Confirm Booking"
    ↓
7. Frontend Sends Request → API: POST /api/appointments/book
    ↓
8. Backend Validates:
   ├─ JWT Token Valid? (Controller Line 65)
   ├─ User is Patient? (Controller Line 65)
   ├─ DTO Fields Valid? (DTO Annotations)
   ├─ Doctor Exists? (Service Line 70)
   └─ Slot Available? (Service Line 85) ← CRITICAL
    ↓
9. Database Validates:
   ├─ UUID Unique?
   ├─ Foreign Keys Valid?
   └─ NOT NULL Constraints?
    ↓
10. Success → Appointment Created with Status: PENDING
```

---

## FOR VIVA DEMONSTRATION

### Show These 3 Key Validations:

#### 1. Frontend: Required Fields (Easy to Demo)
**Location**: PatientBooking.jsx, Line 26
**Demo**: 
- Open booking page
- Try to click "Continue" without selecting doctor
- Button is disabled (grayed out)
- Select doctor → still disabled
- Select date → still disabled
- Select time slot → button becomes enabled

#### 2. Frontend: Past Date Prevention (Easy to Demo)
**Location**: PatientBooking.jsx, Line 205
**Demo**:
- Open booking page
- Click on date picker
- Show that past dates are not selectable
- Only today and future dates can be selected

#### 3. Backend: Double Booking Prevention (Show Code)
**Location**: AppointmentService.java, Line 85-92
**Demo**:
- Show the code
- Explain: "This query checks if the slot is already booked"
- Explain: "We exclude cancelled appointments"
- Explain: "If conflict exists, we return 409 Conflict error"

---

## QUICK ANSWERS FOR VIVA

**Q: Where is validation done?**
**A**: "We have three layers:
1. Frontend (Lines 26, 205, 220 in PatientBooking.jsx) - for user experience
2. Backend (Lines 65, 70, 85 in Controller and Service) - for security
3. Database (Appointment.java entity) - for data integrity"

**Q: How do you prevent double booking?**
**A**: "In AppointmentService.java at line 85, we check if the slot is already booked using a database query. If the slot exists with a non-cancelled status, we throw a 409 Conflict error."

**Q: Why validate on both frontend and backend?**
**A**: "Frontend validation provides immediate feedback to users and improves UX. Backend validation ensures security because users can bypass frontend validation using browser tools or API calls directly."

---

**Document Version**: 1.0  
**Last Updated**: April 4, 2026  
**Purpose**: Viva Preparation - Booking Validation Reference Only
