# Slot Removal Logic - Location Guide

## Overview
This document shows where and how booked slots are removed from the available slots list.

---

## BACKEND - Slot Removal Logic

### Main Location: AppointmentService.java

**File**: `clinic-backend/src/main/java/com/medicare/clinic/service/AppointmentService.java`

**Method**: `getAvailableSlots()`

**Line Numbers**: 40-60 (approximately)

---

### Step-by-Step Slot Removal Process

#### Step 1: Get Doctor's Schedule
**Line**: ~42-44
```java
List<DoctorSchedule> schedules = doctorScheduleRepository
        .findByDoctorIdAndDayOfWeekAndActiveTrue(doctorId, date.getDayOfWeek());

if (schedules.isEmpty()) {
    return List.of(); // No schedule = no slots
}
```
**Purpose**: Get doctor's working hours for the selected day

---

#### Step 2: Get Already Booked Slots (REMOVAL LOGIC)
**Line**: ~45-50
```java
Set<LocalTime> bookedSlots = appointmentRepository
        .findByDoctorIdAndAppointmentDateAndStatusNot(
            doctorId, 
            date, 
            AppointmentStatus.CANCELLED
        )
        .stream()
        .map(Appointment::getStartTime)
        .collect(Collectors.toSet());
```

**What This Does**:
1. Queries database for all appointments
2. Filters by: doctor + date + status NOT CANCELLED
3. Extracts start times from appointments
4. Stores in a Set (bookedSlots)

**This is where slots are "removed"** - by collecting all booked times

---

#### Step 3: Generate All Possible Slots
**Line**: ~52-58
```java
List<LocalTime> allSlots = new ArrayList<>();
for (DoctorSchedule schedule : schedules) {
    LocalTime current = schedule.getStartTime();
    while (current.isBefore(schedule.getEndTime())) {
        allSlots.add(current);
        current = current.plusMinutes(30); // 30-minute slots
    }
}
```

**What This Does**:
- Generates 30-minute time slots
- From doctor's start time to end time
- Example: 9:00, 9:30, 10:00, 10:30, etc.

---

#### Step 4: Filter Out Booked Slots (ACTUAL REMOVAL)
**Line**: ~60-62
```java
return allSlots.stream()
        .filter(slot -> !bookedSlots.contains(slot))
        .collect(Collectors.toList());
```

**What This Does**:
- Takes all possible slots
- **Removes** slots that exist in bookedSlots
- Returns only available slots

**This is the ACTUAL REMOVAL** - filtering out booked times

---

## Complete Method Code

**File**: `clinic-backend/src/main/java/com/medicare/clinic/service/AppointmentService.java`

```java
public List<LocalTime> getAvailableSlots(Long doctorId, LocalDate date) {
    // Step 1: Get doctor's schedule
    List<DoctorSchedule> schedules = doctorScheduleRepository
            .findByDoctorIdAndDayOfWeekAndActiveTrue(doctorId, date.getDayOfWeek());
    
    if (schedules.isEmpty()) {
        return List.of();
    }
    
    // Step 2: Get booked slots (slots to REMOVE)
    Set<LocalTime> bookedSlots = appointmentRepository
            .findByDoctorIdAndAppointmentDateAndStatusNot(
                doctorId, 
                date, 
                AppointmentStatus.CANCELLED
            )
            .stream()
            .map(Appointment::getStartTime)
            .collect(Collectors.toSet());
    
    // Step 3: Generate all possible slots
    List<LocalTime> allSlots = new ArrayList<>();
    for (DoctorSchedule schedule : schedules) {
        LocalTime current = schedule.getStartTime();
        while (current.isBefore(schedule.getEndTime())) {
            allSlots.add(current);
            current = current.plusMinutes(30);
        }
    }
    
    // Step 4: REMOVE booked slots and return available ones
    return allSlots.stream()
            .filter(slot -> !bookedSlots.contains(slot))
            .collect(Collectors.toList());
}
```

---

## Repository Query - Where Booked Slots Come From

**File**: `clinic-backend/src/main/java/com/medicare/clinic/repository/AppointmentRepository.java`

**Method**: `findByDoctorIdAndAppointmentDateAndStatusNot()`

**Line**: ~29-30
```java
List<Appointment> findByDoctorIdAndAppointmentDateAndStatusNot(
        Long doctorId, 
        LocalDate appointmentDate, 
        AppointmentStatus status
);
```

**SQL Query Generated** (by JPA):
```sql
SELECT * FROM appointments 
WHERE doctor_id = ? 
  AND appointment_date = ? 
  AND status != 'CANCELLED'
```

**Purpose**: Gets all non-cancelled appointments for removal from available slots

---

## Controller Endpoint

**File**: `clinic-backend/src/main/java/com/medicare/clinic/controller/AppointmentController.java`

**Line**: ~40-45
```java
@GetMapping("/slots")
public ResponseEntity<List<LocalTime>> getAvailableSlots(
        @RequestParam Long doctorId,
        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
    return ResponseEntity.ok(appointmentService.getAvailableSlots(doctorId, date));
}
```

**API Endpoint**: `GET /api/appointments/slots?doctorId={id}&date={date}`

---

## Frontend - How Slots Are Used

**File**: `clinic-frontend/src/pages/patient/PatientBooking.jsx`

**Hook**: `useAvailableSlots`
**Line**: ~20
```javascript
const { slots, isLoading: slotsLoading } = useAvailableSlots(form.doctorId, form.date);
```

**Custom Hook File**: `clinic-frontend/src/hooks/useAvailableSlots.js`

```javascript
export function useAvailableSlots(doctorId, date) {
    const [slots, setSlots] = useState([]);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (!doctorId || !date) {
            setSlots([]);
            return;
        }

        setIsLoading(true);
        appointmentService.getAvailableSlots(doctorId, date)
            .then(res => setSlots(res.data))
            .catch(() => setSlots([]))
            .finally(() => setIsLoading(false));
    }, [doctorId, date]);

    return { slots, isLoading };
}
```

**What Frontend Receives**: Only available slots (booked ones already removed by backend)

---

## Visual Representation

```
Doctor Schedule: 9:00 AM - 1:00 PM (4 hours)
↓
Generate All Slots (30-min intervals):
[09:00, 09:30, 10:00, 10:30, 11:00, 11:30, 12:00, 12:30]
↓
Query Database for Booked Slots:
Booked: [09:30, 11:00, 12:00]
↓
REMOVE Booked Slots:
allSlots.filter(slot -> !bookedSlots.contains(slot))
↓
Return Available Slots:
[09:00, 10:00, 10:30, 11:30, 12:30]
```

---

## Key Points for Viva

### Q: Where are booked slots removed?
**A**: "In AppointmentService.java, in the `getAvailableSlots()` method at line 60. We use a filter operation to remove slots that exist in the bookedSlots set."

### Q: How do you identify booked slots?
**A**: "We query the appointments table for all appointments with the same doctor and date, excluding cancelled ones. We extract their start times into a Set called bookedSlots."

### Q: Why exclude cancelled appointments?
**A**: "Cancelled appointments free up the slot, so they should be available for booking again. We only exclude slots with PENDING, CONFIRMED, or COMPLETED status."

### Q: What if two patients try to book the same slot?
**A**: "The double booking prevention check in the bookAppointment method (line 85) handles this. It checks the database again at booking time to ensure the slot is still available."

---

## Summary Table

| Step | Location | File | Line | Purpose |
|------|----------|------|------|---------|
| 1 | Get Schedule | AppointmentService.java | ~42 | Get doctor's working hours |
| 2 | **Get Booked Slots** | AppointmentService.java | ~45 | **Query booked appointments** |
| 3 | Generate All Slots | AppointmentService.java | ~52 | Create 30-min intervals |
| 4 | **Remove Booked** | AppointmentService.java | ~60 | **Filter out booked slots** |
| 5 | Return Available | AppointmentService.java | ~62 | Send to frontend |

---

## Code to Show in Viva

**Show This Code** (AppointmentService.java, Line 45-62):

```java
// Get booked slots to REMOVE
Set<LocalTime> bookedSlots = appointmentRepository
        .findByDoctorIdAndAppointmentDateAndStatusNot(
            doctorId, date, AppointmentStatus.CANCELLED)
        .stream()
        .map(Appointment::getStartTime)
        .collect(Collectors.toSet());

// Generate all possible slots
List<LocalTime> allSlots = new ArrayList<>();
for (DoctorSchedule schedule : schedules) {
    LocalTime current = schedule.getStartTime();
    while (current.isBefore(schedule.getEndTime())) {
        allSlots.add(current);
        current = current.plusMinutes(30);
    }
}

// REMOVE booked slots and return available
return allSlots.stream()
        .filter(slot -> !bookedSlots.contains(slot))
        .collect(Collectors.toList());
```

**Explain**: "First, we get all booked slots from the database. Then we generate all possible 30-minute slots based on the doctor's schedule. Finally, we filter out the booked slots and return only the available ones."

---

**Document Version**: 1.0  
**Last Updated**: April 4, 2026  
**Purpose**: Viva Preparation - Slot Removal Logic
