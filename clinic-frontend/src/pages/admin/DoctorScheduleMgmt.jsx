export default function DoctorScheduleMgmt() {
    return (
        <div className="fade-in">
            <div className="page-header">
                <h1>Doctor Schedule Management</h1>
                <p>Manage shifts, availability, and blocked dates</p>
            </div>
            <div className="card">
                <p style={{ color: 'var(--color-text-muted)', fontSize: 15 }}>
                    📅 Doctor weekly schedule builder and blocked-date management coming here.
                    Connects to <code>/api/v1/schedules</code>.
                </p>
            </div>
        </div>
    );
}
