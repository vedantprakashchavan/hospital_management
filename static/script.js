// ============================================================
// HOSPITAL APPOINTMENT MANAGER - JAVASCRIPT
// ============================================================

// Data Storage (using localStorage for persistence)
const AppState = {
    patients: [],
    doctors: [],
    appointments: [],
    activities: [],

    // Load data from localStorage
    load() {
        this.patients = JSON.parse(localStorage.getItem('patients')) || [];
        this.doctors = JSON.parse(localStorage.getItem('doctors')) || [];
        this.appointments = JSON.parse(localStorage.getItem('appointments')) || [];
        this.activities = JSON.parse(localStorage.getItem('activities')) || [];
    },

    // Save all data to localStorage
    save() {
        localStorage.setItem('patients', JSON.stringify(this.patients));
        localStorage.setItem('doctors', JSON.stringify(this.doctors));
        localStorage.setItem('appointments', JSON.stringify(this.appointments));
        localStorage.setItem('activities', JSON.stringify(this.activities));
    },

    // Add activity log
    addActivity(message) {
        this.activities.unshift({
            message,
            timestamp: new Date().toLocaleTimeString()
        });
        if (this.activities.length > 10) this.activities.pop();
        this.save();
    },

    // Get next ID
    getNextId(array, field) {
        if (array.length === 0) return 1;
        return Math.max(...array.map(item => item[field])) + 1;
    }
};

// ============================================================
// UI HELPER FUNCTIONS
// ============================================================

function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast show ${type}`;
    setTimeout(() => toast.classList.remove('show'), 3000);
}

function updateStats() {
    document.getElementById('totalPatients').textContent = AppState.patients.length;
    document.getElementById('totalDoctors').textContent = AppState.doctors.length;
    document.getElementById('totalAppointments').textContent = AppState.appointments.length;
    
    const scheduled = AppState.appointments.filter(a => a.status === 'Scheduled').length;
    const cancelled = AppState.appointments.filter(a => a.status === 'Cancelled').length;
    
    document.getElementById('dashScheduled').textContent = scheduled;
    document.getElementById('dashCancelled').textContent = cancelled;
}

function updateRecentActivity() {
    const activityList = document.getElementById('recentActivity');
    if (AppState.activities.length === 0) {
        activityList.innerHTML = '<p class="empty-state">No recent activities</p>';
        return;
    }
    
    activityList.innerHTML = AppState.activities
        .map(activity => `
            <div class="activity-item">
                ${activity.message}
                <div class="activity-time">${activity.timestamp}</div>
            </div>
        `)
        .join('');
}

function updateSelectOptions() {
    const patientSelect = document.getElementById('apptPatient');
    const doctorSelect = document.getElementById('apptDoctor');
    
    patientSelect.innerHTML = '<option value="">Choose a patient</option>' +
        AppState.patients.map(p => `<option value="${p.patient_id}">${p.name} (ID: ${p.patient_id})</option>`).join('');
    
    doctorSelect.innerHTML = '<option value="">Choose a doctor</option>' +
        AppState.doctors.map(d => `<option value="${d.doctor_id}">${d.name} - ${d.specialization} (ID: ${d.doctor_id})</option>`).join('');
}

// ============================================================
// TAB NAVIGATION
// ============================================================

document.querySelectorAll('.tab-btn').forEach(button => {
    button.addEventListener('click', () => {
        const tabName = button.dataset.tab;
        
        // Remove active class from all buttons and tabs
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
        
        // Add active class to clicked button and corresponding tab
        button.classList.add('active');
        document.getElementById(tabName).classList.add('active');
    });
});

// ============================================================
// PATIENT MANAGEMENT
// ============================================================

const patientForm = document.getElementById('patientForm');
const patientFormContainer = document.getElementById('patientFormContainer');
const togglePatientFormBtn = document.getElementById('togglePatientForm');
const cancelPatientFormBtn = document.getElementById('cancelPatientForm');

togglePatientFormBtn.addEventListener('click', () => {
    patientFormContainer.classList.toggle('hidden');
});

cancelPatientFormBtn.addEventListener('click', () => {
    patientFormContainer.classList.add('hidden');
    patientForm.reset();
});

patientForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const patient = {
        patient_id: AppState.getNextId(AppState.patients, 'patient_id'),
        name: document.getElementById('patientName').value.trim(),
        age: parseInt(document.getElementById('patientAge').value),
        gender: document.getElementById('patientGender').value,
        phone: document.getElementById('patientPhone').value.trim()
    };
    
    AppState.patients.push(patient);
    AppState.save();
    AppState.addActivity(`Patient registered: ${patient.name} (ID: ${patient.patient_id})`);
    
    showToast(`Patient registered successfully. ID: ${patient.patient_id}`, 'success');
    patientForm.reset();
    patientFormContainer.classList.add('hidden');
    renderPatients();
    updateStats();
    updateSelectOptions();
});

function renderPatients() {
    const table = document.getElementById('patientsTable');
    
    if (AppState.patients.length === 0) {
        table.innerHTML = '<p class="empty-state">No patients registered yet</p>';
        return;
    }
    
    const html = `
        <table>
            <thead>
                <tr>
                    <th>Patient ID</th>
                    <th>Name</th>
                    <th>Age</th>
                    <th>Gender</th>
                    <th>Phone</th>
                </tr>
            </thead>
            <tbody>
                ${AppState.patients.map(patient => `
                    <tr>
                        <td><strong>#${patient.patient_id}</strong></td>
                        <td>${patient.name}</td>
                        <td>${patient.age}</td>
                        <td>${patient.gender}</td>
                        <td>${patient.phone}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
    
    table.innerHTML = html;
}

// ============================================================
// DOCTOR MANAGEMENT
// ============================================================

const doctorForm = document.getElementById('doctorForm');
const doctorFormContainer = document.getElementById('doctorFormContainer');
const toggleDoctorFormBtn = document.getElementById('toggleDoctorForm');
const cancelDoctorFormBtn = document.getElementById('cancelDoctorForm');

toggleDoctorFormBtn.addEventListener('click', () => {
    doctorFormContainer.classList.toggle('hidden');
});

cancelDoctorFormBtn.addEventListener('click', () => {
    doctorFormContainer.classList.add('hidden');
    doctorForm.reset();
});

doctorForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const doctor = {
        doctor_id: AppState.getNextId(AppState.doctors, 'doctor_id'),
        name: document.getElementById('doctorName').value.trim(),
        specialization: document.getElementById('doctorSpec').value.trim(),
        phone: document.getElementById('doctorPhone').value.trim(),
        fee: parseFloat(document.getElementById('doctorFee').value)
    };
    
    AppState.doctors.push(doctor);
    AppState.save();
    AppState.addActivity(`Doctor added: ${doctor.name} (${doctor.specialization})`);
    
    showToast(`Doctor added successfully. ID: ${doctor.doctor_id}`, 'success');
    doctorForm.reset();
    doctorFormContainer.classList.add('hidden');
    renderDoctors();
    updateStats();
    updateSelectOptions();
});

function renderDoctors() {
    const table = document.getElementById('doctorsTable');
    
    if (AppState.doctors.length === 0) {
        table.innerHTML = '<p class="empty-state">No doctors added yet</p>';
        return;
    }
    
    const html = `
        <table>
            <thead>
                <tr>
                    <th>Doctor ID</th>
                    <th>Name</th>
                    <th>Specialization</th>
                    <th>Phone</th>
                    <th>Consultation Fee (₹)</th>
                </tr>
            </thead>
            <tbody>
                ${AppState.doctors.map(doctor => `
                    <tr>
                        <td><strong>#${doctor.doctor_id}</strong></td>
                        <td>${doctor.name}</td>
                        <td>${doctor.specialization}</td>
                        <td>${doctor.phone}</td>
                        <td>₹${doctor.fee.toLocaleString()}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
    
    table.innerHTML = html;
}

// ============================================================
// APPOINTMENT MANAGEMENT
// ============================================================

const appointmentForm = document.getElementById('appointmentForm');
const appointmentFormContainer = document.getElementById('appointmentFormContainer');
const toggleAppointmentFormBtn = document.getElementById('toggleAppointmentForm');
const cancelAppointmentFormBtn = document.getElementById('cancelAppointmentForm');

toggleAppointmentFormBtn.addEventListener('click', () => {
    if (AppState.patients.length === 0 || AppState.doctors.length === 0) {
        showToast('Please add at least one patient and one doctor first.', 'warning');
        return;
    }
    appointmentFormContainer.classList.toggle('hidden');
});

cancelAppointmentFormBtn.addEventListener('click', () => {
    appointmentFormContainer.classList.add('hidden');
    appointmentForm.reset();
});

appointmentForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const patientId = parseInt(document.getElementById('apptPatient').value);
    const doctorId = parseInt(document.getElementById('apptDoctor').value);
    const date = document.getElementById('apptDate').value;
    const time = document.getElementById('apptTime').value;
    const reason = document.getElementById('apptReason').value.trim();
    
    // Validate patient and doctor exist
    const patient = AppState.patients.find(p => p.patient_id === patientId);
    const doctor = AppState.doctors.find(d => d.doctor_id === doctorId);
    
    if (!patient) {
        showToast('Invalid patient ID.', 'error');
        return;
    }
    
    if (!doctor) {
        showToast('Invalid doctor ID.', 'error');
        return;
    }
    
    // Check for time conflicts
    const conflict = AppState.appointments.find(a =>
        a.doctor_id === doctorId &&
        a.date === date &&
        a.time === time &&
        a.status === 'Scheduled'
    );
    
    if (conflict) {
        showToast('This doctor already has an appointment at that time.', 'warning');
        return;
    }
    
    const appointment = {
        appointment_id: AppState.getNextId(AppState.appointments, 'appointment_id'),
        patient_id: patientId,
        doctor_id: doctorId,
        date,
        time,
        reason,
        status: 'Scheduled'
    };
    
    AppState.appointments.push(appointment);
    AppState.save();
    AppState.addActivity(`Appointment booked: ${patient.name} with Dr. ${doctor.name}`);
    
    showToast(`Appointment booked successfully. ID: ${appointment.appointment_id}`, 'success');
    appointmentForm.reset();
    appointmentFormContainer.classList.add('hidden');
    renderAppointments();
    updateStats();
});

function renderAppointments() {
    const table = document.getElementById('appointmentsTable');
    
    if (AppState.appointments.length === 0) {
        table.innerHTML = '<p class="empty-state">No appointments booked yet</p>';
        return;
    }
    
    const html = `
        <table>
            <thead>
                <tr>
                    <th>Appointment ID</th>
                    <th>Patient</th>
                    <th>Doctor</th>
                    <th>Specialization</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Reason</th>
                    <th>Status</th>
                    <th>Fee (₹)</th>
                    <th>Action</th>
                </tr>
            </thead>
            <tbody>
                ${AppState.appointments.map(appt => {
                    const patient = AppState.patients.find(p => p.patient_id === appt.patient_id);
                    const doctor = AppState.doctors.find(d => d.doctor_id === appt.doctor_id);
                    const statusClass = `status-${appt.status.toLowerCase()}`;
                    
                    return `
                        <tr>
                            <td><strong>#${appt.appointment_id}</strong></td>
                            <td>${patient?.name || 'N/A'}</td>
                            <td>Dr. ${doctor?.name || 'N/A'}</td>
                            <td>${doctor?.specialization || 'N/A'}</td>
                            <td>${appt.date}</td>
                            <td>${appt.time}</td>
                            <td>${appt.reason}</td>
                            <td><span class="status-badge ${statusClass}">${appt.status}</span></td>
                            <td>₹${doctor?.fee.toLocaleString() || 'N/A'}</td>
                            <td>
                                ${appt.status === 'Scheduled' ? `
                                    <button class="btn btn-sm btn-danger" onclick="cancelAppointment(${appt.appointment_id})">Cancel</button>
                                ` : '<span class="text-muted">-</span>'}
                            </td>
                        </tr>
                    `;
                }).join('')}
            </tbody>
        </table>
    `;
    
    table.innerHTML = html;
}

function cancelAppointment(appointmentId) {
    if (!confirm('Are you sure you want to cancel this appointment?')) return;
    
    const appointment = AppState.appointments.find(a => a.appointment_id === appointmentId);
    if (appointment) {
        appointment.status = 'Cancelled';
        const patient = AppState.patients.find(p => p.patient_id === appointment.patient_id);
        AppState.save();
        AppState.addActivity(`Appointment cancelled: ${patient?.name}`);
        showToast('Appointment cancelled successfully.', 'success');
        renderAppointments();
        updateStats();
    }
}

// ============================================================
// SEARCH FUNCTIONALITY
// ============================================================

document.getElementById('searchBtn').addEventListener('click', searchPatientAppointments);
document.getElementById('searchPatient').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') searchPatientAppointments();
});

function searchPatientAppointments() {
    const searchName = document.getElementById('searchPatient').value.trim().toLowerCase();
    
    if (!searchName) {
        showToast('Please enter a patient name to search.', 'warning');
        return;
    }
    
    const matchedPatients = AppState.patients.filter(p =>
        p.name.toLowerCase().includes(searchName)
    );
    
    const searchResults = document.getElementById('searchResults');
    
    if (matchedPatients.length === 0) {
        searchResults.innerHTML = '<p class="empty-state">No patient found with that name.</p>';
        return;
    }
    
    const appointmentsForPatients = AppState.appointments.filter(a =>
        matchedPatients.some(p => p.patient_id === a.patient_id)
    );
    
    if (appointmentsForPatients.length === 0) {
        searchResults.innerHTML = `
            <div class="table-container">
                <h3>Appointments for ${matchedPatients.map(p => p.name).join(', ')}</h3>
                <p class="empty-state">No appointments found for these patients.</p>
            </div>
        `;
        return;
    }
    
    const html = `
        <div class="table-container">
            <h3>Appointments for ${matchedPatients.map(p => p.name).join(', ')}</h3>
            <table>
                <thead>
                    <tr>
                        <th>Appointment ID</th>
                        <th>Patient</th>
                        <th>Doctor</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Reason</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
                    ${appointmentsForPatients.map(appt => {
                        const patient = AppState.patients.find(p => p.patient_id === appt.patient_id);
                        const doctor = AppState.doctors.find(d => d.doctor_id === appt.doctor_id);
                        const statusClass = `status-${appt.status.toLowerCase()}`;
                        
                        return `
                            <tr>
                                <td><strong>#${appt.appointment_id}</strong></td>
                                <td>${patient?.name || 'N/A'}</td>
                                <td>Dr. ${doctor?.name || 'N/A'}</td>
                                <td>${appt.date}</td>
                                <td>${appt.time}</td>
                                <td>${appt.reason}</td>
                                <td><span class="status-badge ${statusClass}">${appt.status}</span></td>
                            </tr>
                        `;
                    }).join('')}
                </tbody>
            </table>
        </div>
    `;
    
    searchResults.innerHTML = html;
}

// ============================================================
// INITIALIZATION
// ============================================================

document.addEventListener('DOMContentLoaded', () => {
    AppState.load();
    updateStats();
    updateRecentActivity();
    updateSelectOptions();
    renderPatients();
    renderDoctors();
    renderAppointments();
    
    // Set minimum date to today
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('apptDate').setAttribute('min', today);
    
    console.log('✅ Hospital Appointment Manager Loaded Successfully!');
    console.log('📊 Data persisted in browser localStorage');
});

// ============================================================
// DATA EXPORT (for integration with Python backend)
// ============================================================

function exportData() {
    return {
        patients: AppState.patients,
        doctors: AppState.doctors,
        appointments: AppState.appointments
    };
}

function importData(data) {
    if (data.patients) AppState.patients = data.patients;
    if (data.doctors) AppState.doctors = data.doctors;
    if (data.appointments) AppState.appointments = data.appointments;
    AppState.save();
    
    // Refresh all views
    updateStats();
    updateRecentActivity();
    updateSelectOptions();
    renderPatients();
    renderDoctors();
    renderAppointments();
}

// ============================================================
// KEYBOARD SHORTCUTS
// ============================================================

document.addEventListener('keydown', (e) => {
    // Alt + P: Open Patient form
    if (e.altKey && e.key === 'p') {
        e.preventDefault();
        document.getElementById('togglePatientForm').click();
    }
    // Alt + D: Open Doctor form
    if (e.altKey && e.key === 'd') {
        e.preventDefault();
        document.getElementById('toggleDoctorForm').click();
    }
    // Alt + A: Open Appointment form
    if (e.altKey && e.key === 'a') {
        e.preventDefault();
        document.getElementById('toggleAppointmentForm').click();
    }
});

console.log('🎯 Keyboard Shortcuts:');
console.log('Alt + P: Open Patient form');
console.log('Alt + D: Open Doctor form');
console.log('Alt + A: Open Appointment form');
