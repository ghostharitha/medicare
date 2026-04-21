# Validation Locations - Appointment Booking Module

## Overview
This document lists all validation points in the appointment booking system, organized by location (Frontend/Backend) and type.

---

## 1. FRONTEND VALIDATIONS

### A. PatientBooking.jsx (Line-by-Line)

**File Location**: `clinic-frontend/src/pages/patient/PatientBooking.jsx`

#### Validation 1: Required Fields Check
**Location**: Line ~26
```javascript
const canProceed = form.doctorId && form.date && form.slotId;
```
**Purpose**: Ensures all required fields are filled before proceeding
**Fields Validated**: 
- Doctor selection (doctorId)
- Date selection (date)
- Time slot selection (slotId)

#### Validation 2: Continue Button Disabled State
**Location**: Line ~235
```javascript
<button
    className="btn btn-primary"
    disabled={!canProceed}
    onClick={() => setStep(2)}
>
    Continue →
</button>
```
**Purpose**: Prevents user from proceeding without completing required fields
**Visual Feedback**: Button appears grayed out when disabled

#### Validation 3: Date Picker - Future Dates Only
**Location**: Line ~205
```javascript
<input
    id="date" 
    type="date"
    className="form-control"
    min={today}  // ← Validation here
    value={form.date}
    onChange={(e) => setForm((p) => ({ ...p, date: e.target.value, slotId: '', slotTime: '' }))}
/>
```
**Purpose**: Prevents booking appointments in the past
**Implementation**: HTML5 `min` attribute set to today's date

#### Validation 4: Doctor Selection Required
**Location**: Line ~175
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
**Purpose**: Ensures a doctor is selected
**Default**: Empty string (invalid state)

#### Validation 5: Slot Selection Required
**Location**: Line ~220-230
```javascript
<button
    key={slot.id}
    disabled={!slot.isAvailable}  // ← Validation here
    className={`${styles.slot} ${!slot.isAvailable ? styles.slotBooked : ...}`}
    onClick={() => slot.isAvailable && setForm((p) => ({ ...p, slotId: slot.id, slotTime: slot.startTime }))}
>
    {slot.startTime}
</button>
```
**Purpose**: Prevents selection of already booked slots
**Visual Feedback**: Booked slots appear grayed out

#### Validation 6: Loading State Check
**Location**: Line ~210-215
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
    // Show slots
)}
```
**Purpose**: Prevents interaction during data loading and shows appropriate message when no slots available

---

### B. AppointmentHistory.jsx (Line-by-Line)

**File Location**: `clinic-frontend/src/pages/patient/AppointmentHistory.jsx`

#### Validation 1: Status-Based Action Buttons
**Location**: Line ~85-95
```javascript
const isPending = a.status === 'PENDING';

{isPending && (
    <div style={{ display: 'flex', gap: 8 }}>
        <button onClick={() => handleReschedule(a)} className="btn-secondary">
            <Calendar size={14} />
            Reschedule
        </button>
        <button onClick={() => handleCancelClick(a)} className="btn-danger">
            <X size={14} />
            Cancel
        </button>
    </div>
)}
{!isPending && <span style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>—</span>}
```
**Purpose**: Only PENDING appointments can be cancelled or rescheduled
**Business Rule**: Confirmed/Completed/Cancelled appointments cannot be modified

#### Validation 2: Cancellation Reason Required
**Location**: Line ~40-45
```javascript
const handleCancelConfirm = async () => {
    if (!cancelReason.trim()) {  // ← Validation here
        toast.error('Please provide a cancellation reason');
        return;
    }
    // Proceed with cancellation
}
```
**Purpose**: Ensures cancellation reason is provided
**Feedback**: Toast error message

#### Validation 3: Cancel Button Disabled State
**Location**: Line ~130
```javascript
<button
    onClick={handleCancelConfirm}
    className="btn-danger"
    disabled={cancellingId || !cancelReason.trim()}  // ← Validation here
>
    {cancellingId ? 'Cancelling...' : 'Cancel Appointment'}
</button>
```
**Purpose**: Prevents submission without reason or during processing
**States**: 
- Disabled when reason is empty
- Disabled during API call (cancellingId is set)

---

## 2. BACKEND VALIDATIONS

### A. AppointmentController.java

**File Location**: `clinic-backend/src/main/java/com/medicare/clinic/controller/AppointmentController.java`

#### Validation 1: Authentication Required
**Location**: Line ~65-70
```java
@PostMapping("/book")
@PreAuthorize("hasRole('PATIENT')")  // ← Validation here
public ResponseEntity<AppointmentResponse> bookAppointment(
        @Valid @RequestBody AppointmentBookRequest request,
        @AuthenticationPrincipal UserDetails userDetails) {
    // ...
}
```
**Purpose**: Only authenticated patients can book appointments
**Security**: JWT token validation + role check

#### Validation 2: Request Body Validation
**Location**: Line ~65
```java
@Valid @RequestBody AppointmentBookRequest request
```
**Purpose**: Validates request data using Bean Validation annotations
**Triggers**: Validation in DTO class

#### Validation 3: User Resolution
**Location**: Line ~150-153
```java
private User resolveUser(String email) {
    return userRepository.findByEmail(email)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));
}
```
**Purpose**: Ensures user exists in database
**Error**: 401 UNAUTHORIZED if user not found

#### Validation 4: Appointment UUID Validation
**Location**: Line ~85-90
```java
@PutMapping("/{uuid}/cancel")
public ResponseEntity<AppointmentResponse> cancelAppointment(
        @PathVariable String uuid,
        @RequestBody AppointmentCancelRequest request,
        @AuthenticationPrincipal UserDetails userDetails) {
    Appointment appointment = appointmentRepository.findByUuid(uuid)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Appointment not found"));
    // ...
}
```
**Purpose**: Validates appointment exists
**Error**: 404 NOT_FOUND if appointment doesn't exist

---

### B. AppointmentService.java

**File Location**: `clinic-backend/src/main/java/com/medicare/clinic/service/AppointmentService.java`

#### Validation 1: Doctor Existence Check
**Location**: Line ~70-75
```java
public AppointmentResponse bookAppointment(AppointmentBookRequest request, User patient) {
    User doctor = userRepository.findByUuid(request.getDoctorUuid())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Doctor not found"));
    // ...
}
```
**Purpose**: Ensures selected doctor exists
**Error**: 404 NOT_FOUND

#### Validation 2: Slot Availability Check (Double Booking Prevention)
**Location**: Line ~85-92
```java
boolean conflict = appointmentRepository.existsByDoctorIdAndAppointmentDateAndStartTimeAndStatusNot(
        doctor.getId(), 
        request.getAppointmentDate(), 
        request.getStartTime(), 
        AppointmentStatus.CANCELLED
);
if (conflict) {
    throw new ResponseStatusException(HttpStatus.CONFLICT, "This time slot is already booked.");
}
```
**Purpose**: Prevents double booking of same slot
**Error**: 409 CONFLICT
**Logic**: Checks if slot is already booked (excluding cancelled appointments)

#### Validation 3: Appointment Status Validation (Cancel)
**Location**: Line ~118-122
```java
public AppointmentResponse cancelAppointment(Long appointmentId, String reason, User requestingUser) {
    Appointment appointment = findById(appointmentId);
    if (appointment.getStatus() == AppointmentStatus.CANCELLED) {
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Appointment is already cancelled");
    }
    // ...
}
```
**Purpose**: Prevents cancelling already cancelled appointments
**Error**: 400 BAD_REQUEST

#### Validation 4: Appointment Status Validation (Reschedule)
**Location**: Line ~150-154
```java
public AppointmentResponse rescheduleAppointment(String uuid, AppointmentBookRequest request) {
    Appointment appointment = appointmentRepository.findByUuid(uuid)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Appointment not found"));

    if (appointment.getStatus() == AppointmentStatus.CANCELLED || 
        appointment.getStatus() == AppointmentStatus.COMPLETED) {
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, 
            "Cannot reschedule a completed or cancelled appointment");
    }
    // ...
}
```
**Purpose**: Only PENDING/CONFIRMED appointments can be rescheduled
**Error**: 400 BAD_REQUEST

#### Validation 5: Reschedule Slot Conflict Check
**Location**: Line ~156-162
```java
boolean conflict = appointmentRepository.existsByDoctorIdAndAppointmentDateAndStartTimeAndStatusNot(
        appointment.getDoctor().getId(), 
        request.getAppointmentDate(), 
        request.getStartTime(), 
        AppointmentStatus.CANCELLED
);
if (conflict) {
    throw new ResponseStatusException(HttpStatus.CONFLICT, "This time slot is already booked.");
}
```
**Purpose**: Ensures new slot is available when rescheduling
**Error**: 409 CONFLICT

#### Validation 6: Available Slots Calculation
**Location**: Line ~40-50
```java
public List<LocalTime> getAvailableSlots(Long doctorId, LocalDate date) {
    // Get doctor schedules
    List<DoctorSchedule> schedules = doctorScheduleRepository
            .findByDoctorIdAndDayOfWeekAndActiveTrue(doctorId, date.getDayOfWeek());
    
    if (schedules.isEmpty()) {
        return List.of(); // No schedule = no slots
    }
    
    // Get booked slots (excluding cancelled)
    Set<LocalTime> bookedSlots = appointmentRepository
            .findByDoctorIdAndAppointmentDateAndStatusNot(doctorId, date, AppointmentStatus.CANCELLED)
            .stream()
            .map(Appointment::getStartTime)
            .collect(Collectors.toSet());
    
    // Generate and filter slots
    // ...
}
```
**Purpose**: 
- Validates doctor has schedule for selected day
- Excludes already booked slots
- Returns only available slots

---

### C. DTO Validations (Request Objects)

**File Location**: `clinic-backend/src/main/java/com/medicare/clinic/dto/`

#### AppointmentBookRequest.java
```java
public class AppointmentBookRequest {
    @NotBlank(message = "Doctor UUID is required")
    private String doctorUuid;
    
    @NotNull(message = "Appointment date is required")
    @Future(message = "Appointment date must be in the future")
    private LocalDate appointmentDate;
    
    @NotNull(message = "Start time is required")
    private LocalTime startTime;
    
    private String notes; // Optional
}
```
**Validations**:
- `@NotBlank`: Doctor UUID required
- `@NotNull`: Date and time required
- `@Future`: Date must be in future

#### AppointmentCancelRequest.java
```java
public class AppointmentCancelRequest {
    @NotBlank(message = "Cancellation reason is required")
    @Size(min = 10, max = 500, message = "Reason must be between 10 and 500 characters")
    private String reason;
}
```
**Validations**:
- `@NotBlank`: Reason required
- `@Size`: Minimum 10 characters, maximum 500

---

## 3. DATABASE CONSTRAINTS

**File Location**: `clinic-backend/src/main/java/com/medicare/clinic/entity/Appointment.java`

### Entity-Level Validations
```java
@Entity
@Table(name = "appointments")
public class Appointment {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(unique = true, nullable = false)
    private String uuid;  // Unique constraint
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "patient_id", nullable = false)
    private User patient;  // Not null
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "doctor_id", nullable = false)
    private User doctor;  // Not null
    
    @Column(nullable = false)
    private LocalDate appointmentDate;  // Not null
    
    @Column(nullable = false)
    private LocalTime startTime;  // Not null
    
    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    @Builder.Default
    private AppointmentStatus status = AppointmentStatus.PENDING;
}
```

**Database Constraints**:
- UUID must be unique
- Patient, doctor, date, time, status are NOT NULL
- Foreign key constraints on patient_id and doctor_id

---

## 4. VALIDATION SUMMARY TABLE

| # | Validation Type | Location | Layer | Error Handling |
|---|----------------|----------|-------|----------------|
| 1 | Required Fields (Doctor, Date, Slot) | PatientBooking.jsx:26 | Frontend | Button disabled |
| 2 | Future Dates Only | PatientBooking.jsx:205 | Frontend | HTML5 min attribute |
| 3 | Slot Availability | PatientBooking.jsx:220 | Frontend | Button disabled |
| 4 | Status Check (Cancel/Reschedule) | AppointmentHistory.jsx:85 | Frontend | Buttons hidden |
| 5 | Cancellation Reason Required | AppointmentHistory.jsx:40 | Frontend | Toast error |
| 6 | Authentication | AppointmentController.java:65 | Backend | 401 Unauthorized |
| 7 | Doctor Exists | AppointmentService.java:70 | Backend | 404 Not Found |
| 8 | Double Booking Prevention | AppointmentService.java:85 | Backend | 409 Conflict |
| 9 | Already Cancelled Check | AppointmentService.java:118 | Backend | 400 Bad Request |
| 10 | Reschedule Status Check | AppointmentService.java:150 | Backend | 400 Bad Request |
| 11 | DTO Field Validation | AppointmentBookRequest.java | Backend | 400 Bad Request |
| 12 | Database Constraints | Appointment.java | Database | SQL Exception |

---

## 5. VALIDATION FLOW DIAGRAM

```
User Action: Book Appointment
    ↓
[Frontend Validation]
    ├─ Doctor selected? → No → Button disabled
    ├─ Date selected? → No → Button disabled
    ├─ Date in future? → No → HTML5 prevents
    ├─ Slot selected? → No → Button disabled
    └─ All valid? → Yes → Submit to backend
        ↓
[Backend Validation]
    ├─ JWT token valid? → No → 401 Unauthorized
    ├─ User has PATIENT role? → No → 403 Forbidden
    ├─ Doctor exists? → No → 404 Not Found
    ├─ Slot available? → No → 409 Conflict
    ├─ DTO fields valid? → No → 400 Bad Request
    └─ All valid? → Yes → Create appointment
        ↓
[Database Validation]
    ├─ UUID unique? → No → SQL Exception
    ├─ Foreign keys valid? → No → SQL Exception
    └─ All valid? → Yes → Appointment saved
        ↓
[Success Response]
    └─ Return AppointmentResponse with status PENDING
```

---

## 6. QUICK REFERENCE FOR VIVA

### Frontend Validations (Show in Browser)
1. **PatientBooking.jsx** - Line 26: `canProceed` variable
2. **PatientBooking.jsx** - Line 205: Date input `min={today}`
3. **AppointmentHistory.jsx** - Line 85: `isPending` check

### Backend Validations (Show in Code)
1. **AppointmentService.java** - Line 85: Double booking check
2. **AppointmentService.java** - Line 118: Status validation
3. **AppointmentBookRequest.java**: DTO annotations

### Key Points to Mention
- **Two-layer validation**: Frontend (UX) + Backend (Security)
- **Frontend**: Prevents invalid input, improves UX
- **Backend**: Ensures data integrity, prevents malicious requests
- **Database**: Final safety net with constraints

---

**Document Version**: 1.0  
**Last Updated**: April 4, 2026  
**Purpose**: Viva Preparation - Validation Reference
