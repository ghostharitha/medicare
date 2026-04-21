# Test Cases - Appointment Booking Module

## Test Case 1: Successful Appointment Booking

**Test Case ID**: TC_APT_001

**Test Title**: Verify successful appointment booking with valid data

**Description**: Test that a patient can successfully book an appointment by selecting a doctor, date, and time slot

**Preconditions**: 
- Patient is logged in
- At least one doctor is available in the system
- Doctor has available time slots for the selected date

**Test Steps**:
1. Navigate to "Book Appointment" page
2. Select a doctor from the dropdown (e.g., "Dr. Amara Perera · Cardiology")
3. Select a future date from the date picker
4. Wait for available slots to load
5. Click on an available time slot (e.g., "09:00")
6. Click "Continue →" button
7. Review the appointment details on confirmation page
8. Enter optional complaint: "Routine checkup"
9. Click "✓ Confirm Booking" button

**Test Data**:
- Doctor: Dr. Amara Perera (Cardiology)
- Date: Tomorrow's date
- Time: 09:00
- Complaint: "Routine checkup"

**Expected Output**:
- Success message: "Appointment booked successfully!"
- Confirmation page displays with appointment details
- Appointment status: PENDING
- Appointment fee displayed: Rs. 2,500.00

**Actual Output**: [To be filled during testing]

**Status**: [Pass/Fail/Blocked]

---

## Test Case 2: Booking Without Selecting Doctor

**Test Case ID**: TC_APT_002

**Test Title**: Verify validation when doctor is not selected

**Description**: Test that the system prevents booking without selecting a doctor

**Preconditions**: 
- Patient is logged in
- On the appointment booking page

**Test Steps**:
1. Navigate to "Book Appointment" page
2. Do not select any doctor
3. Select a date from the date picker
4. Attempt to click "Continue →" button

**Test Data**:
- Doctor: Not selected
- Date: Tomorrow's date

**Expected Output**:
- "Continue →" button remains disabled
- No time slots are displayed
- User cannot proceed to confirmation page

**Actual Output**: [To be filled during testing]

**Status**: [Pass/Fail/Blocked]

---

## Test Case 3: Booking Without Selecting Date

**Test Case ID**: TC_APT_003

**Test Title**: Verify validation when date is not selected

**Description**: Test that the system prevents booking without selecting a date

**Preconditions**: 
- Patient is logged in
- On the appointment booking page

**Test Steps**:
1. Navigate to "Book Appointment" page
2. Select a doctor from the dropdown
3. Do not select any date
4. Attempt to click "Continue →" button

**Test Data**:
- Doctor: Dr. Amara Perera
- Date: Not selected

**Expected Output**:
- "Continue →" button remains disabled
- No time slots are displayed
- User cannot proceed to confirmation page

**Actual Output**: [To be filled during testing]

**Status**: [Pass/Fail/Blocked]

---

## Test Case 4: Booking Without Selecting Time Slot

**Test Case ID**: TC_APT_004

**Test Title**: Verify validation when time slot is not selected

**Description**: Test that the system prevents booking without selecting a time slot

**Preconditions**: 
- Patient is logged in
- On the appointment booking page

**Test Steps**:
1. Navigate to "Book Appointment" page
2. Select a doctor from the dropdown
3. Select a future date
4. Wait for slots to load
5. Do not click on any time slot
6. Attempt to click "Continue →" button

**Test Data**:
- Doctor: Dr. Amara Perera
- Date: Tomorrow's date
- Time Slot: Not selected

**Expected Output**:
- "Continue →" button remains disabled
- User cannot proceed to confirmation page

**Actual Output**: [To be filled during testing]

**Status**: [Pass/Fail/Blocked]

---

## Test Case 5: No Available Slots for Selected Date

**Test Case ID**: TC_APT_005

**Test Title**: Verify behavior when no slots are available for selected date

**Description**: Test that the system displays appropriate message when no slots are available

**Preconditions**: 
- Patient is logged in
- Selected doctor has no available slots for the chosen date (all booked or no schedule)

**Test Steps**:
1. Navigate to "Book Appointment" page
2. Select a doctor from the dropdown
3. Select a date with no available slots
4. Wait for slots to load

**Test Data**:
- Doctor: Dr. Amara Perera
- Date: Date with no available slots

**Expected Output**:
- Empty state message displayed: "No available slots for this date."
- Empty state icon shown
- "Continue →" button remains disabled

**Actual Output**: [To be filled during testing]

**Status**: [Pass/Fail/Blocked]

---

## Test Case 6: Cancel Pending Appointment

**Test Case ID**: TC_APT_006

**Test Title**: Verify patient can cancel a pending appointment

**Description**: Test that a patient can cancel an appointment that is in PENDING status

**Preconditions**: 
- Patient is logged in
- Patient has at least one appointment with status PENDING
- Navigate to "Appointment History" page

**Test Steps**:
1. Navigate to "Appointment History" page
2. Locate a pending appointment
3. Click "Cancel" button for the pending appointment
4. Modal dialog appears
5. Enter cancellation reason: "Personal emergency"
6. Click "Cancel Appointment" button

**Test Data**:
- Appointment Status: PENDING
- Cancellation Reason: "Personal emergency"

**Expected Output**:
- Success message: "Appointment cancelled successfully"
- Appointment status changes to CANCELLED
- Appointment list refreshes
- Cancel and Reschedule buttons no longer visible for this appointment

**Actual Output**: [To be filled during testing]

**Status**: [Pass/Fail/Blocked]

---

## Test Case 7: Cancel Without Providing Reason

**Test Case ID**: TC_APT_007

**Test Title**: Verify validation when cancelling without reason

**Description**: Test that the system requires a cancellation reason

**Preconditions**: 
- Patient is logged in
- Patient has at least one appointment with status PENDING
- On "Appointment History" page

**Test Steps**:
1. Navigate to "Appointment History" page
2. Click "Cancel" button for a pending appointment
3. Modal dialog appears
4. Leave the cancellation reason field empty
5. Attempt to click "Cancel Appointment" button

**Test Data**:
- Cancellation Reason: Empty

**Expected Output**:
- Error message: "Please provide a cancellation reason"
- "Cancel Appointment" button is disabled
- Appointment is not cancelled

**Actual Output**: [To be filled during testing]

**Status**: [Pass/Fail/Blocked]

---

## Test Case 8: Reschedule Pending Appointment

**Test Case ID**: TC_APT_008

**Test Title**: Verify patient can reschedule a pending appointment

**Description**: Test that a patient can reschedule an appointment that is in PENDING status

**Preconditions**: 
- Patient is logged in
- Patient has at least one appointment with status PENDING
- On "Appointment History" page

**Test Steps**:
1. Navigate to "Appointment History" page
2. Locate a pending appointment
3. Click "Reschedule" button
4. System redirects to booking page with pre-filled doctor
5. Select a new date
6. Select a new time slot
7. Click "Continue →"
8. Review details and click "✓ Confirm Reschedule"

**Test Data**:
- Original Date: Today + 1 day
- New Date: Today + 3 days
- New Time: 10:00

**Expected Output**:
- Success message: "Appointment rescheduled successfully!"
- Appointment date and time updated
- Appointment status remains PENDING
- Original appointment details shown in warning banner

**Actual Output**: [To be filled during testing]

**Status**: [Pass/Fail/Blocked]

---

## Test Case 9: Cannot Cancel Confirmed Appointment

**Test Case ID**: TC_APT_009

**Test Title**: Verify patient cannot cancel/reschedule confirmed appointments

**Description**: Test that cancel and reschedule buttons are not available for confirmed appointments

**Preconditions**: 
- Patient is logged in
- Patient has at least one appointment with status CONFIRMED
- On "Appointment History" page

**Test Steps**:
1. Navigate to "Appointment History" page
2. Locate a confirmed appointment
3. Check for action buttons

**Test Data**:
- Appointment Status: CONFIRMED

**Expected Output**:
- No "Cancel" button visible for confirmed appointment
- No "Reschedule" button visible for confirmed appointment
- Actions column shows "—" (dash)

**Actual Output**: [To be filled during testing]

**Status**: [Pass/Fail/Blocked]

---

## Test Case 10: Booking with Past Date Prevention

**Test Case ID**: TC_APT_010

**Test Title**: Verify system prevents booking appointments for past dates

**Description**: Test that the date picker does not allow selection of past dates

**Preconditions**: 
- Patient is logged in
- On the appointment booking page

**Test Steps**:
1. Navigate to "Book Appointment" page
2. Select a doctor from the dropdown
3. Attempt to select a past date from the date picker
4. Observe date picker behavior

**Test Data**:
- Doctor: Dr. Amara Perera
- Date: Yesterday's date or any past date

**Expected Output**:
- Date picker has min attribute set to today's date
- Past dates are disabled/not selectable
- User can only select today or future dates

**Actual Output**: [To be filled during testing]

**Status**: [Pass/Fail/Blocked]

---

## Test Execution Summary

| Test Case ID | Test Title | Status | Executed By | Execution Date | Comments |
|--------------|------------|--------|-------------|----------------|----------|
| TC_APT_001 | Successful Appointment Booking | | | | |
| TC_APT_002 | Booking Without Selecting Doctor | | | | |
| TC_APT_003 | Booking Without Selecting Date | | | | |
| TC_APT_004 | Booking Without Selecting Time Slot | | | | |
| TC_APT_005 | No Available Slots | | | | |
| TC_APT_006 | Cancel Pending Appointment | | | | |
| TC_APT_007 | Cancel Without Reason | | | | |
| TC_APT_008 | Reschedule Pending Appointment | | | | |
| TC_APT_009 | Cannot Cancel Confirmed | | | | |
| TC_APT_010 | Past Date Prevention | | | | |

---

## Test Environment Details

- **Application URL**: http://localhost:5173
- **Backend API**: http://localhost:8080
- **Database**: MySQL (clinic_db)
- **Browser**: [Chrome/Firefox/Edge]
- **OS**: Windows 10
- **Test Data**: Use default seeded data from DataInitializer

---

## Notes for Testers

1. **Login Credentials for Testing**:
   - Patient 1: kamal@gmail.com / Patient@123
   - Patient 2: sitha@gmail.com / Patient@123
   - Patient 3: dilshan@gmail.com / Patient@123

2. **Test Data Setup**:
   - Ensure doctors have schedules configured
   - Verify database has sample appointments in different statuses
   - Check that time slots are available for testing

3. **Known Limitations**:
   - Appointment fee is fixed at Rs. 2,500.00
   - Only PENDING appointments can be cancelled/rescheduled
   - Receptionist must confirm appointments before they become CONFIRMED

4. **Defect Reporting**:
   - Include screenshots for visual issues
   - Provide browser console logs for errors
   - Note the exact steps to reproduce
   - Specify severity: Critical/High/Medium/Low

---

## Additional Test Scenarios (Optional)

### Boundary Value Testing
- TC_APT_011: Book appointment for maximum future date (e.g., 1 year ahead)
- TC_APT_012: Book multiple appointments for same doctor on same day

### Negative Testing
- TC_APT_013: Attempt to book when backend is down
- TC_APT_014: Book appointment with special characters in complaint field
- TC_APT_015: Rapid clicking on "Confirm Booking" button (double submission)

### Integration Testing
- TC_APT_016: Verify appointment appears in receptionist's dashboard
- TC_APT_017: Verify appointment appears in doctor's schedule
- TC_APT_018: Verify email notification sent after booking (if enabled)

### Performance Testing
- TC_APT_019: Load time for available slots with 100+ appointments
- TC_APT_020: Response time for booking confirmation

---

**Document Version**: 1.0  
**Last Updated**: April 4, 2026  
**Prepared By**: QA Team  
**Approved By**: Project Manager
