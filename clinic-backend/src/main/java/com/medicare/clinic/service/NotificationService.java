package com.medicare.clinic.service;

import com.medicare.clinic.entity.Appointment;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import java.time.format.DateTimeFormatter;

@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username:noreply@clinic.com}")
    private String fromEmail;

    @Value("${app.notifications.email-enabled:false}")
    private boolean emailEnabled;

    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.ofPattern("EEEE, MMMM d, yyyy");
    private static final DateTimeFormatter TIME_FMT = DateTimeFormatter.ofPattern("hh:mm a");

    // ── Booking Received ─────────────────────────────────────────────────

    public void sendBookingReceivedEmail(Appointment appointment) {
        if (!emailEnabled) {
            log.info("[MAIL SIM] Booking-received email → {}", appointment.getPatient().getEmail());
            return;
        }
        String doctorName = "Dr. " + appointment.getDoctor().getFirstName() + " " + appointment.getDoctor().getLastName();
        String patientName = appointment.getPatient().getFirstName() + " " + appointment.getPatient().getLastName();
        String html = buildHtml(
            appointment,
            doctorName,
            patientName,
            "#f59e0b",                   // amber badge colour
            "&#9203;",                    // ⏳ hourglass icon
            "Booking Received — Pending Confirmation",
            "Your appointment request has been received and is currently <strong>awaiting confirmation</strong> "
            + "from our medical team. You will receive another email once it is confirmed.",
            "PENDING",
            null
        );
        sendHtml(appointment.getPatient().getEmail(),
                 "Appointment Booking Received \u2013 Medicare Clinic",
                 html,
                 "booking-received");
    }

    // ── Booking Confirmed ────────────────────────────────────────────────

    public void sendBookingConfirmation(Appointment appointment) {
        if (!emailEnabled) {
            log.info("[MAIL SIM] Booking-confirmed email → {}", appointment.getPatient().getEmail());
            return;
        }
        String doctorName = "Dr. " + appointment.getDoctor().getFirstName() + " " + appointment.getDoctor().getLastName();
        String patientName = appointment.getPatient().getFirstName() + " " + appointment.getPatient().getLastName();
        String html = buildHtml(
            appointment,
            doctorName,
            patientName,
            "#10b981",                   // green badge colour
            "&#10003;",                  // ✓ check icon
            "Appointment Confirmed",
            "Great news! Your appointment has been <strong>confirmed</strong>. "
            + "Please arrive at least <strong>10 minutes early</strong> and bring any relevant medical records.",
            "CONFIRMED",
            null
        );
        sendHtml(appointment.getPatient().getEmail(),
                 "Appointment Confirmed \u2013 Medicare Clinic",
                 html,
                 "booking-confirmed");
    }

    // ── Cancellation Notice ──────────────────────────────────────────────

    public void sendCancellationNotice(Appointment appointment) {
        if (!emailEnabled) {
            log.info("[MAIL SIM] Cancellation notice email → {}", appointment.getPatient().getEmail());
            return;
        }
        String doctorName = "Dr. " + appointment.getDoctor().getFirstName() + " " + appointment.getDoctor().getLastName();
        String patientName = appointment.getPatient().getFirstName() + " " + appointment.getPatient().getLastName();
        String reason = appointment.getCancellationReason() != null
                ? appointment.getCancellationReason() : "No reason provided";
        String html = buildHtml(
            appointment,
            doctorName,
            patientName,
            "#ef4444",                   // red badge colour
            "&#10005;",                  // ✕ cross icon
            "Appointment Cancelled",
            "Your appointment has been <strong>cancelled</strong>. "
            + "If you did not request this cancellation or wish to reschedule, please contact us or "
            + "book a new appointment through our patient portal.",
            "CANCELLED",
            reason
        );
        sendHtml(appointment.getPatient().getEmail(),
                 "Appointment Cancelled \u2013 Medicare Clinic",
                 html,
                 "cancellation-notice");
    }

    // ── Shared HTML builder ──────────────────────────────────────────────

    private String buildHtml(Appointment appt, String doctorName, String patientName,
                              String badgeColor, String badgeIcon,
                              String headline, String bodyText,
                              String statusLabel, String cancellationReason) {

        String dateStr = appt.getAppointmentDate().format(DATE_FMT);
        String startStr = appt.getStartTime().format(TIME_FMT);
        String endStr   = appt.getEndTime().format(TIME_FMT);
        String refId    = appt.getUuid().substring(0, 8).toUpperCase();

        String reasonRow = (cancellationReason != null)
            ? "<tr><td style='padding:8px 12px;color:#64748b;font-size:14px;border-bottom:1px solid #f1f5f9;'>Reason</td>"
            + "<td style='padding:8px 12px;font-size:14px;font-weight:600;border-bottom:1px solid #f1f5f9;color:#ef4444;'>"
            + escHtml(cancellationReason) + "</td></tr>"
            : "";

        String notesRow = (appt.getNotes() != null && !appt.getNotes().isBlank())
            ? "<tr><td style='padding:8px 12px;color:#64748b;font-size:14px;'>Notes</td>"
            + "<td style='padding:8px 12px;font-size:14px;'>" + escHtml(appt.getNotes()) + "</td></tr>"
            : "";

        return "<!DOCTYPE html>"
            + "<html lang='en'><head><meta charset='UTF-8'>"
            + "<meta name='viewport' content='width=device-width,initial-scale=1'>"
            + "<title>Medicare Clinic</title></head>"
            + "<body style='margin:0;padding:0;background:#f0f4f8;font-family:\"Segoe UI\",Roboto,Arial,sans-serif;'>"

            // ── Wrapper
            + "<table width='100%' cellpadding='0' cellspacing='0' style='background:#f0f4f8;padding:40px 0;'><tr><td align='center'>"
            + "<table width='600' cellpadding='0' cellspacing='0' style='max-width:600px;width:100%;background:#ffffff;"
            + "border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);'>"

            // ── Header band
            + "<tr><td style='background:linear-gradient(135deg,#002845 0%,#1e4d8c 100%);padding:36px 40px;text-align:center;'>"
            + "<h1 style='margin:0;color:#ffffff;font-size:26px;font-weight:800;letter-spacing:-0.5px;'>Medicare Clinic</h1>"
            + "<p style='margin:6px 0 0;color:#93c5fd;font-size:13px;letter-spacing:1px;text-transform:uppercase;'>"
            + "Smart Healthcare Management</p></td></tr>"

            // ── Status badge row
            + "<tr><td style='padding:32px 40px 0;text-align:center;'>"
            + "<div style='display:inline-block;background:" + badgeColor + ";color:#fff;font-size:13px;font-weight:700;"
            + "letter-spacing:1.5px;text-transform:uppercase;padding:6px 20px;border-radius:100px;'>"
            + badgeIcon + "&nbsp;&nbsp;" + statusLabel + "</div></td></tr>"

            // ── Headline & body text
            + "<tr><td style='padding:20px 40px 0;text-align:center;'>"
            + "<h2 style='margin:0;font-size:22px;font-weight:800;color:#0f172a;'>" + escHtml(headline) + "</h2></td></tr>"
            + "<tr><td style='padding:12px 40px 24px;text-align:center;'>"
            + "<p style='margin:0;font-size:15px;color:#475569;line-height:1.7;'>Hello <strong>"
            + escHtml(patientName) + "</strong>,<br>" + bodyText + "</p></td></tr>"

            // ── Details card
            + "<tr><td style='padding:0 40px 32px;'>"
            + "<table width='100%' cellpadding='0' cellspacing='0' style='background:#f8fafc;border-radius:12px;"
            + "border:1px solid #e2e8f0;overflow:hidden;'>"

            + "<tr style='background:#002845;'>"
            + "<td colspan='2' style='padding:12px 16px;color:#93c5fd;font-size:11px;font-weight:700;"
            + "letter-spacing:1.5px;text-transform:uppercase;'>Appointment Details</td></tr>"

            + "<tr><td style='padding:8px 12px;color:#64748b;font-size:14px;border-bottom:1px solid #f1f5f9;'>Doctor</td>"
            + "<td style='padding:8px 12px;font-size:14px;font-weight:600;border-bottom:1px solid #f1f5f9;color:#0f172a;'>"
            + escHtml(doctorName) + "</td></tr>"

            + "<tr style='background:#fafbfc;'>"
            + "<td style='padding:8px 12px;color:#64748b;font-size:14px;border-bottom:1px solid #f1f5f9;'>Date</td>"
            + "<td style='padding:8px 12px;font-size:14px;font-weight:600;border-bottom:1px solid #f1f5f9;color:#0f172a;'>"
            + escHtml(dateStr) + "</td></tr>"

            + "<tr><td style='padding:8px 12px;color:#64748b;font-size:14px;border-bottom:1px solid #f1f5f9;'>Time</td>"
            + "<td style='padding:8px 12px;font-size:14px;font-weight:600;border-bottom:1px solid #f1f5f9;color:#0f172a;'>"
            + escHtml(startStr) + " &ndash; " + escHtml(endStr) + "</td></tr>"

            + reasonRow + notesRow

            + "<tr style='background:#fafbfc;'>"
            + "<td style='padding:8px 12px;color:#64748b;font-size:14px;'>Reference&nbsp;ID</td>"
            + "<td style='padding:8px 12px;font-size:13px;font-weight:700;font-family:monospace;color:#7c3aed;'>"
            + escHtml(refId) + "</td></tr>"

            + "</table></td></tr>"

            // ── Footer
            + "<tr><td style='background:#f8fafc;border-top:1px solid #e2e8f0;padding:24px 40px;text-align:center;'>"
            + "<p style='margin:0 0 6px;font-size:13px;color:#64748b;'>"
            + "If you have any questions, please contact our reception desk.</p>"
            + "<p style='margin:0;font-size:12px;color:#94a3b8;'>"
            + "&copy; 2026 Medicare Clinic &bull; This is an automated email — please do not reply directly.</p>"
            + "</td></tr>"

            + "</table></td></tr></table>"
            + "</body></html>";
    }

    // ── Send helper ──────────────────────────────────────────────────────

    private void sendHtml(String to, String subject, String html, String type) {
        try {
            MimeMessage mime = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mime, true, "UTF-8");
            helper.setFrom(fromEmail, "Medicare Clinic");
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(html, true);
            mailSender.send(mime);
            log.info("[MAIL] {} email sent → {}", type, to);
        } catch (Exception e) {
            log.error("[MAIL] Failed to send {} email to {}: {}", type, to, e.getMessage());
        }
    }

    // ── Escape HTML special chars ────────────────────────────────────────

    private static String escHtml(String s) {
        if (s == null) return "";
        return s.replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;");
    }
}
