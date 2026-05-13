// Abstract Dashboard Handler - Abstraction & Polymorphism
class DashboardHandler {
  #system;
  #currentPage;

  constructor(system, currentPage) {
    if (new.target === DashboardHandler) {
      throw new TypeError('Cannot instantiate abstract class DashboardHandler');
    }
    this.#system = system;
    this.#currentPage = currentPage;
  }

  get system() { return this.#system; }
  get currentPage() { return this.#currentPage; }

  // Abstract method
  initialize() {
    throw new Error('initialize() must be implemented by subclasses');
  }

  // Common method for all dashboards
  showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
      <div class="notification-content">
        <span class="notification-icon">${type === 'success' ? '✓' : type === 'error' ? '✗' : 'ℹ'}</span>
        <span class="notification-text">${message}</span>
      </div>
    `;
    
    // Add styles if not already added
    if (!document.getElementById('notification-styles')) {
      const styles = document.createElement('style');
      styles.id = 'notification-styles';
      styles.textContent = `
        .notification {
          position: fixed;
          top: 20px;
          right: 20px;
          padding: 15px 20px;
          border-radius: 10px;
          color: white;
          font-weight: 600;
          z-index: 10000;
          animation: slideIn 0.3s ease, slideOut 0.3s ease 2.7s;
          max-width: 300px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        }
        .notification.success { background: linear-gradient(135deg, #10b981, #059669); }
        .notification.error { background: linear-gradient(135deg, #ef4444, #dc2626); }
        .notification.warning { background: linear-gradient(135deg, #f59e0b, #d97706); }
        .notification.info { background: linear-gradient(135deg, #3b82f6, #1d4ed8); }
        .notification-content {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .notification-icon {
          font-size: 18px;
          font-weight: bold;
        }
        @keyframes slideIn {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOut {
          from { transform: translateX(0); opacity: 1; }
          to { transform: translateX(100%); opacity: 0; }
        }
      `;
      document.head.appendChild(styles);
    }
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
    }, 3000);
  }

  // Check authentication and redirect if not logged in
  checkAuthentication(userType) {
    const currentUser = this.system.getCurrentUser();
    console.log(`Checking authentication for ${userType}:`, currentUser);
    
    if (!currentUser || currentUser.type !== userType) {
      console.log(`Redirecting to ${userType}-login.html`);
      window.location.href = `${userType}-login.html`;
      return false;
    }
    return true;
  }

  // Modal management
  closeModal() {
    window.location.hash = '';
    history.pushState('', document.title, window.location.pathname + window.location.search);
  }
}

// Doctor Dashboard Handler - Inheritance & Polymorphism
class DoctorDashboardHandler extends DashboardHandler {
  #currentDoctor;

  initialize() {
    console.log('Initializing Doctor Dashboard...');
    
    if (!this.checkAuthentication('doctor')) return;
    
    const currentUser = this.system.getCurrentUser();
    console.log('Doctor dashboard - Current user:', currentUser);
    
    this.#currentDoctor = this.system.getDoctorById(currentUser.data.id);
    console.log('Doctor dashboard - Doctor found:', this.#currentDoctor);
    
    if (!this.#currentDoctor) {
      console.error('Doctor not found with ID:', currentUser.data.id);
      this.showNotification('Doctor profile not found', 'error');
      return;
    }
    
    // Display doctor info
    document.getElementById('doctor-name').textContent = this.#currentDoctor.name;
    document.getElementById('doctor-specialization').textContent = this.#currentDoctor.specialization;
    
    this.loadQueue();
    this.setupEventHandlers();
    
    // Debug: Check appointments
    console.log('All appointments in system:', this.system.appointments);
    const doctorAppointments = this.system.getAppointmentsByDoctor(this.#currentDoctor.id);
    console.log('Appointments for this doctor:', doctorAppointments);
  }

  loadQueue() {
    console.log('Loading queue for doctor:', this.#currentDoctor.name);
    
    const queueCards = document.getElementById('queue-cards');
    const emptyQueue = document.getElementById('empty-queue');
    
    if (!queueCards || !emptyQueue) {
      console.error('Queue elements not found');
      return;
    }
    
    const appointments = this.system.getAppointmentsByDoctor(this.#currentDoctor.id)
      .filter(apt => apt.status === 'scheduled');
    
    console.log('Scheduled appointments found:', appointments);
    
    if (appointments.length === 0) {
      emptyQueue.style.display = 'flex';
      queueCards.innerHTML = '';
      console.log('No appointments in queue');
      return;
    }
    
    emptyQueue.style.display = 'none';
    queueCards.innerHTML = appointments.map((apt, index) => {
      console.log('Rendering appointment:', apt);
      const patient = apt.patient;
      const schedule = apt.schedule;
      
      return `
        <div class="card">
          <div class="badge">
            <svg viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="2"/>
            </svg>
            #${index + 1}
          </div>
          <div class="clock">
            <svg viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="7" stroke="currentColor" stroke-width="2"/>
              <path d="M12 9v3l2 1" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            </svg>
          </div>
          <div class="name">${patient?.name || 'Unknown Patient'}</div>
          <div class="sub">Age: ${patient?.age || 'N/A'} • ${apt.checkupType || 'N/A'}</div>
          <div class="sub">Schedule: ${schedule?.day || 'N/A'} at ${schedule?.startTime || 'N/A'}</div>
          <div class="nav">
            <a class="btn" href="#visit-p1" onclick="window.loadPatientData('${patient?.id}', '${apt.id}')">
              <svg viewBox="0 0 24 24" fill="none" width="16" height="16" style="margin-right: 6px;">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke="currentColor" stroke-width="2"/>
                <circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="2"/>
              </svg>
              View Medical Records
            </a>
          </div>
        </div>
      `;
    }).join('');
    
    console.log('Queue loaded successfully');
  }

  setupEventHandlers() {
    const saveButton = document.getElementById('save-diagnosis-btn');
    if (saveButton) {
      saveButton.addEventListener('click', () => this.handleSaveDiagnosis());
    }

    // Refresh button
    const refreshBtn = document.querySelector('.btn.refresh');
    if (refreshBtn) {
      refreshBtn.addEventListener('click', () => this.loadQueue());
    }

    // Test data button
    const testBtn = document.querySelector('.btn.test');
    if (testBtn) {
      testBtn.addEventListener('click', () => this.createTestData());
    }
  }

  handleSaveDiagnosis() {
    const diagnosis = document.getElementById('diagnosis-input')?.value || '';
    const medications = document.getElementById('medications-input')?.value || '';
    const procedures = document.getElementById('procedures-input')?.value || '';
    
    if (!diagnosis) {
      this.showNotification('Please enter a diagnosis', 'error');
      document.getElementById('diagnosis-input').focus();
      return;
    }
    
    if (!medications) {
      this.showNotification('Please enter prescribed medications', 'error');
      document.getElementById('medications-input').focus();
      return;
    }

    const currentAppointmentId = window.currentAppointmentId;
    const currentPatientId = window.currentPatientId;
    
    console.log('Saving diagnosis for:', { currentAppointmentId, currentPatientId });
    
    if (currentAppointmentId && currentPatientId) {
      // Create medical record
      const record = this.system.createMedicalRecord(
        currentPatientId,
        this.#currentDoctor.id,
        diagnosis,
        medications,
        procedures,
        currentAppointmentId
      );
      
      // Update appointment status
      const success = this.system.updateAppointmentStatus(currentAppointmentId, 'completed');
      
      if (success && record) {
        this.showNotification('Diagnosis saved and visit completed!', 'success');
        
        // Close modal
        this.closeModal();
        
        // Reload queue after a short delay
        setTimeout(() => {
          this.loadQueue();
        }, 1000);
      } else {
        this.showNotification('Error saving diagnosis', 'error');
      }
    } else {
      this.showNotification('Error: Missing patient or appointment data', 'error');
    }
  }

  createTestData() {
    console.log('Creating test data for doctor...');
    
    // Create test patients
    const testPatients = [
      { name: 'Test Patient 1', phone: '01000000001', nid: '11111111111111', dob: '1990-01-01', age: 34, type: 'Examination' },
      { name: 'Test Patient 2', phone: '01000000002', nid: '22222222222222', dob: '1985-05-15', age: 39, type: 'Consultation' }
    ];
    
    testPatients.forEach(patientData => {
      try {
        const patient = this.system.registerPatient(
          patientData.name,
          patientData.phone,
          patientData.nid,
          patientData.dob,
          patientData.age,
          patientData.type
        );
        console.log('Created test patient:', patient.name);

        // Create appointment for this patient
        const schedule = this.#currentDoctor.availableSlots[0] || { day: 'Monday', startTime: '09:00', endTime: '12:00' };
        const appointment = this.system.createAppointment(
          patient,
          this.#currentDoctor,
          this.#currentDoctor.specialization,
          schedule,
          patient.checkupType
        );
        console.log('Created appointment for:', patient.name);
      } catch (error) {
        console.error('Error creating test patient:', error);
      }
    });

    this.showNotification('Test data created successfully!', 'success');
    
    // Reload queue
    setTimeout(() => {
      this.loadQueue();
    }, 1000);
  }
}

// IT Dashboard Handler - Inheritance & Polymorphism
class ITDashboardHandler extends DashboardHandler {
  initialize() {
    console.log('Initializing IT Dashboard...');
    
    if (!this.checkAuthentication('it')) return;
    
    this.loadDoctors();
    this.loadReceptionists();
    this.setupEventHandlers();
  }

  loadDoctors() {
    const doctorsList = document.getElementById('doctors-list');
    const doctors = this.system.getAllDoctors();
    
    if (!doctorsList) {
      console.error('Doctors list element not found');
      return;
    }
    
    if (doctors.length === 0) {
      doctorsList.innerHTML = `
        <div class="empty">
          <div class="msg"><strong>No doctors added yet.</strong></div>
        </div>`;
      return;
    }
    
    doctorsList.innerHTML = doctors.map(doctor => `
      <div class="card">
        <div class="card-left">
          <div class="avatar">
            <svg viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="8" r="3" stroke="#1cb6e0" stroke-width="2"/>
              <path d="M6 18c1.5-3 10.5-3 12 0" stroke="#1cb6e0" stroke-width="2" stroke-linecap="round"/>
            </svg>
          </div>
          <div>
            <div class="name">${doctor.name}</div>
            <div class="role">${doctor.specialization}</div>
            <div class="contact">${doctor.email}<br>${doctor.phone}</div>
            ${doctor.availableSlots.length > 0 ? `
              <div class="schedule-list">
                ${doctor.availableSlots.map(slot => 
                  `<div class="schedule-item" data-doc="${doctor.id}" data-day="${slot.day}" data-start="${slot.startTime}" data-end="${slot.endTime}">
                    ${slot.day} ${slot.startTime}–${slot.endTime}
                    <button class="icon-btn edit-btn" data-action="edit" title="Edit" style="margin-left:6px;">✏️</button>
                    <button class="icon-btn trash" data-action="delete" title="Delete" style="margin-left:6px;">🗑️</button>
                  </div>`
                ).join('')}
              </div>
            ` : '<div style="margin-top:8px; color:#94a3b8;">No schedule set</div>'}
          </div>
        </div>
        <div class="card-right">
          <a class="icon-btn edit-btn" href="#edit-doctor" onclick="window.editDoctor('${doctor.id}')">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" stroke="currentColor" stroke-width="2"/>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" stroke="currentColor" stroke-width="2"/>
            </svg>
          </a>
          <a class="icon-btn trash" href="#" onclick="window.dashboardManager.deleteDoctor('${doctor.id}')">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M6 7h12M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M10 11v6M14 11v6" 
                    stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            </svg>
          </a>
        </div>
      </div>
    `).join('');

    // Remove old listener if exists
    const oldListener = doctorsList._scheduleClickListener;
    if (oldListener) {
      doctorsList.removeEventListener('click', oldListener);
    }

    // Create new event handler
    const scheduleClickHandler = (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      const action = btn.getAttribute('data-action');
      const container = btn.closest('.schedule-item');
      if (!container) return;
      
      // Prevent multiple clicks
      if (btn.disabled) return;
      btn.disabled = true;
      setTimeout(() => btn.disabled = false, 1000);
      
      const doctorId = container.getAttribute('data-doc');
      const day = container.getAttribute('data-day');
      const start = container.getAttribute('data-start');
      const end = container.getAttribute('data-end');
      const doctor = this.system.getDoctorById(doctorId);
      if (!doctor) return alert('Doctor not found');

      if (action === 'delete') {
        // Show delete confirmation ONCE
        const confirmDelete = confirm(`Delete schedule ${day} ${start}–${end} for ${doctor.name}? This will not cancel existing appointments.`);
        if (!confirmDelete) {
          btn.disabled = false;
          return;
        }
        
        const remaining = (doctor.availableSlots || []).filter(s => !(s.day === day && s.startTime === start && s.endTime === end));
        doctor.availableSlots.length = 0;
        remaining.forEach(s => doctor.availableSlots.push(s));
        const saved = this.system.storage.saveDoctors(this.system.getAllDoctors());
        if (saved) {
          this.showNotification('Schedule deleted', 'success');
          // Auto-refresh page
          setTimeout(() => {
            this.loadDoctors();
          }, 500);
        } else {
          this.showNotification('Failed to delete schedule', 'error');
          btn.disabled = false;
        }
      }

      if (action === 'edit') {
        // Open Edit Schedule Modal instead of prompts
        document.getElementById('edit-sched-doctor').value = doctorId;
        document.getElementById('edit-sched-orig-day').value = day;
        document.getElementById('edit-sched-orig-start').value = start;
        document.getElementById('edit-sched-orig-end').value = end;
        document.getElementById('edit-sched-day').value = day;
        document.getElementById('edit-sched-start').value = start;
        document.getElementById('edit-sched-end').value = end;
        
        // Open modal by setting hash
        window.location.hash = 'edit-schedule';
        btn.disabled = false;
      }
    };

    // Store and attach new listener
    doctorsList._scheduleClickListener = scheduleClickHandler;
    doctorsList.addEventListener('click', scheduleClickHandler);
  }

  loadReceptionists() {
    const receptionistsList = document.getElementById('receptionists-list');
    const receptionists = this.system.receptionists;
    
    if (!receptionistsList) {
      console.error('Receptionists list element not found');
      return;
    }
    
    if (receptionists.length === 0) {
      receptionistsList.innerHTML = `
        <div class="empty">
          <div class="msg"><strong>No receptionists added yet.</strong></div>
        </div>`;
      return;
    }
    
    receptionistsList.innerHTML = receptionists.map(receptionist => `
      <div class="card">
        <div class="card-left">
          <div class="avatar">
            <svg viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="9" r="3" stroke="#1cb6e0" stroke-width="2"/>
              <path d="M6 14a6 6 0 0 1 12 0" stroke="#1cb6e0" stroke-width="2" stroke-linecap="round"/>
            </svg>
          </div>
          <div>
            <div class="name">${receptionist.name}</div>
            <div class="role">Receptionist</div>
            <div class="contact">${receptionist.email}<br>${receptionist.phone}</div>
          </div>
        </div>
        <div class="card-right">
          <a class="icon-btn edit-btn" href="#edit-receptionist" onclick="window.editReceptionist('${receptionist.id}')">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" stroke="currentColor" stroke-width="2"/>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" stroke="currentColor" stroke-width="2"/>
            </svg>
          </a>
          <a class="icon-btn trash" href="#" onclick="window.dashboardManager.deleteReceptionist('${receptionist.id}')">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M6 7h12M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M10 11v6M14 11v6" 
                    stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            </svg>
          </a>
        </div>
      </div>
    `).join('');
  }

  setupEventHandlers() {
    // Add Doctor Form
    const addDoctorForm = document.getElementById('form-add-doctor');
    if (addDoctorForm) {
      addDoctorForm.addEventListener('submit', (e) => this.handleAddDoctor(e));
    }

    // Add Schedule Form
    const addScheduleForm = document.getElementById('form-add-schedule');
    if (addScheduleForm) {
      addScheduleForm.addEventListener('submit', (e) => this.handleAddSchedule(e));
      this.populateDoctorDropdown();
    }

    // Edit Schedule Form
    const editScheduleForm = document.getElementById('form-edit-schedule');
    if (editScheduleForm) {
      editScheduleForm.addEventListener('submit', (e) => this.handleEditSchedule(e));
    }

    // Add Receptionist Form
    const addReceptionistForm = document.getElementById('form-add-receptionist');
    if (addReceptionistForm) {
      addReceptionistForm.addEventListener('submit', (e) => this.handleAddReceptionist(e));
    }

    // Edit Doctor Form
    const editDoctorForm = document.getElementById('form-edit-doctor');
    if (editDoctorForm) {
      editDoctorForm.addEventListener('submit', (e) => this.handleEditDoctor(e));
    }

    // Edit Receptionist Form
    const editReceptionistForm = document.getElementById('form-edit-receptionist');
    if (editReceptionistForm) {
      editReceptionistForm.addEventListener('submit', (e) => this.handleEditReceptionist(e));
    }
  }

  populateDoctorDropdown() {
    const doctorSelect = document.getElementById('sched-doctor');
    if (!doctorSelect) return;

    const doctors = this.system.getAllDoctors();
    doctorSelect.innerHTML = '<option value="">Select doctor</option>';
    
    doctors.forEach(doctor => {
      const option = document.createElement('option');
      option.value = doctor.id;
      option.textContent = doctor.name;
      doctorSelect.appendChild(option);
    });
  }

  handleAddDoctor(e) {
    e.preventDefault();
    try {
      const name = document.getElementById('doc-name').value;
      const email = document.getElementById('doc-email').value;
      const phone = document.getElementById('doc-phone').value;
      const password = document.getElementById('doc-pass').value;
      const specialization = document.getElementById('doc-spec').value;
      const REQUIRED_DOMAIN = '@medicare.com';
      if (!email || !email.toLowerCase().endsWith(REQUIRED_DOMAIN)) {
        this.showNotification(`Email must end with ${REQUIRED_DOMAIN}`, 'error');
        return;
      }

      const doctor = this.system.addDoctor(name, phone, email, password, specialization);
      
      if (doctor) {
        this.showNotification(`Doctor ${name} added successfully!`, 'success');
        this.closeModal();
        this.loadDoctors();
        this.populateDoctorDropdown();
        e.target.reset();
      }
    } catch (error) {
      this.showNotification(error.message, 'error');
    }
  }

  handleAddSchedule(e) {
    e.preventDefault();
    const doctorId = document.getElementById('sched-doctor').value;
    const day = document.getElementById('sched-day').value;
    const startTime = document.getElementById('sched-start').value;
    const endTime = document.getElementById('sched-end').value;
    const doctor = this.system.getDoctorById(doctorId);
    if (!doctor) {
      this.showNotification('Doctor not found!', 'error');
      return;
    }
    try {
      // Use core validation that enforces conflicts
      this.system.addDoctorSchedule(doctor.name, day, startTime, endTime);
      this.showNotification(`Schedule added successfully for ${doctor.name}`, 'success');
      this.closeModal();
      this.loadDoctors();
      e.target.reset();
    } catch (err) {
      this.showNotification(err.message, 'error');
    }
  }

  handleEditSchedule(e) {
    e.preventDefault();
    const doctorId = document.getElementById('edit-sched-doctor').value;
    const origDay = document.getElementById('edit-sched-orig-day').value;
    const origStart = document.getElementById('edit-sched-orig-start').value;
    const origEnd = document.getElementById('edit-sched-orig-end').value;
    const newDay = document.getElementById('edit-sched-day').value;
    const newStart = document.getElementById('edit-sched-start').value;
    const newEnd = document.getElementById('edit-sched-end').value;
    
    const doctor = this.system.getDoctorById(doctorId);
    if (!doctor) {
      this.showNotification('Doctor not found!', 'error');
      return;
    }

    try {
      // Duplicate within doctor (excluding current slot)
      const duplicateOwn = (doctor.availableSlots || []).some(s => s.day === newDay && s.startTime === newStart && s.endTime === newEnd && !(s.day === origDay && s.startTime === origStart && s.endTime === origEnd));
      if (duplicateOwn) {
        this.showNotification('Duplicate schedule for this doctor', 'error');
        return;
      }
      
      // Clinic-wide exact overlap rule: same specialization
      const conflict = this.system.getAllDoctors().some(d => d.specialization === doctor.specialization && d.id !== doctor.id && (d.availableSlots||[]).some(s => s.day === newDay && s.startTime === newStart && s.endTime === newEnd));
      if (conflict) {
        this.showNotification('Schedule conflict: another doctor in the same clinic has the same day and time', 'error');
        return;
      }

      // Update the slot
      const updated = (doctor.availableSlots || []).map(s => {
        if (s.day === origDay && s.startTime === origStart && s.endTime === origEnd) {
          return { day: newDay, startTime: newStart, endTime: newEnd };
        }
        return s;
      });
      doctor.availableSlots.length = 0;
      updated.forEach(s => doctor.availableSlots.push(s));
      const saved = this.system.storage.saveDoctors(this.system.getAllDoctors());
      if (saved) {
        this.showNotification('Schedule updated successfully', 'success');
        this.closeModal();
        this.loadDoctors();
        e.target.reset();
      } else {
        this.showNotification('Failed to update schedule', 'error');
      }
    } catch (error) {
      this.showNotification(error.message, 'error');
    }
  }

  handleAddReceptionist(e) {
    e.preventDefault();
    try {
      const name = document.getElementById('recep-name').value;
      const email = document.getElementById('recep-email').value;
      const phone = document.getElementById('recep-phone').value;
      const password = document.getElementById('recep-pass').value;
      const REQUIRED_DOMAIN = '@medicare.com';
      if (!email || !email.toLowerCase().endsWith(REQUIRED_DOMAIN)) {
        this.showNotification(`Email must end with ${REQUIRED_DOMAIN}`, 'error');
        return;
      }

      const receptionist = this.system.addReceptionist(name, phone, email, password);
      
      if (receptionist) {
        this.showNotification(`Receptionist ${name} added successfully!`, 'success');
        this.closeModal();
        this.loadReceptionists();
        e.target.reset();
      }
    } catch (error) {
      this.showNotification(error.message, 'error');
    }
  }

  handleEditDoctor(e) {
    e.preventDefault();
    const doctorId = document.getElementById('edit-doctor-id').value;
    const updateData = {
      name: document.getElementById('edit-doc-name').value,
      email: document.getElementById('edit-doc-email').value,
      phone: document.getElementById('edit-doc-phone').value,
      specialization: document.getElementById('edit-doc-spec').value
    };
    const REQUIRED_DOMAIN = '@medicare.com';
    if (!updateData.email || !updateData.email.toLowerCase().endsWith(REQUIRED_DOMAIN)) {
      this.showNotification(`Email must end with ${REQUIRED_DOMAIN}`, 'error');
      return;
    }

    const success = this.system.updateDoctor(doctorId, updateData);
    
    if (success) {
      this.showNotification('Doctor updated successfully!', 'success');
      this.closeModal();
      this.loadDoctors();
      this.populateDoctorDropdown();
    } else {
      this.showNotification('Failed to update doctor', 'error');
    }
  }

  handleEditReceptionist(e) {
    e.preventDefault();
    const receptionistId = document.getElementById('edit-receptionist-id').value;
    const updateData = {
      name: document.getElementById('edit-recep-name').value,
      email: document.getElementById('edit-recep-email').value,
      phone: document.getElementById('edit-recep-phone').value
    };
    const REQUIRED_DOMAIN = '@medicare.com';
    if (!updateData.email || !updateData.email.toLowerCase().endsWith(REQUIRED_DOMAIN)) {
      this.showNotification(`Email must end with ${REQUIRED_DOMAIN}`, 'error');
      return;
    }

    const success = this.system.updateReceptionist(receptionistId, updateData);
    
    if (success) {
      this.showNotification('Receptionist updated successfully!', 'success');
      this.closeModal();
      this.loadReceptionists();
    } else {
      this.showNotification('Failed to update receptionist', 'error');
    }
  }

  deleteDoctor(doctorId) {
    if (confirm('Are you sure you want to delete this doctor? This will also delete all their appointments.')) {
      const success = this.system.deleteDoctor(doctorId);
      if (success) {
        this.showNotification('Doctor deleted successfully!', 'success');
        this.loadDoctors();
        this.populateDoctorDropdown();
      } else {
        this.showNotification('Failed to delete doctor', 'error');
      }
    }
  }

  deleteReceptionist(receptionistId) {
    if (confirm('Are you sure you want to delete this receptionist?')) {
      const success = this.system.deleteReceptionist(receptionistId);
      if (success) {
        this.showNotification('Receptionist deleted successfully!', 'success');
        this.loadReceptionists();
      } else {
        this.showNotification('Failed to delete receptionist', 'error');
      }
    }
  }
}

// Receptionist Dashboard Handler - Inheritance & Polymorphism
class ReceptionistDashboardHandler extends DashboardHandler {
  initialize() {
    if (!this.checkAuthentication('receptionist')) return;
    
    const currentUser = this.system.getCurrentUser();
    if (currentUser && currentUser.type === 'receptionist') {
      document.getElementById('recep-name').textContent = currentUser.data.name;
    }

    this.setupDateOfBirthHandler();
    this.loadPatients();
    this.setupFormHandler();
  }

  setupDateOfBirthHandler() {
    const dobInput = document.getElementById('dob');
    const ageInput = document.getElementById('age');
    
    if (dobInput && ageInput) {
      dobInput.addEventListener('change', function() {
        if (!this.value) {
          ageInput.value = '';
          return;
        }
        const dob = new Date(this.value);
        if (isNaN(dob.getTime())) {
          ageInput.value = '';
          return;
        }
        const today = new Date();
        let age = today.getFullYear() - dob.getFullYear();
        const monthDiff = today.getMonth() - dob.getMonth();
        
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
          age--;
        }
        
        ageInput.value = age;
      });
    }

    // Also setup for edit form
    const editDobInput = document.getElementById('edit-patient-dob');
    const editAgeInput = document.getElementById('edit-patient-age');
    if (editDobInput && editAgeInput) {
      editDobInput.addEventListener('change', function() {
        if (!this.value) {
          editAgeInput.value = '';
          return;
        }
        const dob = new Date(this.value);
        if (isNaN(dob.getTime())) {
          editAgeInput.value = '';
          return;
        }
        const today = new Date();
        let age = today.getFullYear() - dob.getFullYear();
        const monthDiff = today.getMonth() - dob.getMonth();
        
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
          age--;
        }
        
        editAgeInput.value = age;
      });
    }
  }

  loadPatients() {
    const patientsGrid = document.getElementById('patients');
    const patients = this.system.getAllPatients();
    
    if (patients.length === 0) {
      patientsGrid.innerHTML = `
        <div class="card" style="grid-column: 1 / -1;">
          <div style="text-align:center; color:#6b8096;">No registered patients yet.</div>
        </div>`;
      return;
    }
    
    patientsGrid.innerHTML = patients.map(patient => {
      // Get patient's appointment status
      const appointments = this.system.getAppointmentsByPatient(patient.id);
      const medicalRecords = this.system.getMedicalRecordsByPatient(patient.id);
      
      let appointmentStatus = 'No Appointment';
      let statusColor = '#6b8096';
      let statusBg = '#f0f0f0';
      
      if (appointments.length > 0) {
        const latestAppointment = appointments[appointments.length - 1];
        appointmentStatus = latestAppointment.status.charAt(0).toUpperCase() + latestAppointment.status.slice(1);
        
        if (latestAppointment.status === 'scheduled') {
          statusColor = '#f59e0b';
          statusBg = '#fef3c7';
        } else if (latestAppointment.status === 'completed') {
          statusColor = '#10b981';
          statusBg = '#d1fae5';
        }
      }
      
      // Check if returning patient
      const isReturningPatient = appointments.length > 1 || medicalRecords.length > 0;
      if (isReturningPatient) {
        statusColor = '#0369a1';
        statusBg = '#e0f2fe';
        appointmentStatus = `Returning (${appointments.length} visits)`;
      }
      
      return `
      <div class="card">
        <div class="card-actions">
          <a class="icon-btn edit-btn" href="#edit-patient" onclick="window.editPatient('${patient.id}')">✏️</a>
          <a class="icon-btn delete-btn" href="#" onclick="window.deletePatient('${patient.id}')">🗑️</a>
        </div>
        <div class="name">${patient.name}</div>
        <div class="sub">ID: ${patient.nationalId}</div>
        <div class="sub">Phone: ${patient.phone}</div>
        <div class="sub">Age: ${patient.age} years</div>
        <div class="sub">DOB: ${patient.dateOfBirth}</div>
        <div class="sub">Checkup: ${patient.checkupType}</div>
        <div class="sub">Registered: ${new Date(patient.registrationDate).toLocaleDateString()}</div>
        <div class="status" style="background: ${statusBg}; color: ${statusColor}; border-color: ${statusColor};">${appointmentStatus}</div>
      </div>
    `;
    }).join('');
  }

  setupFormHandler() {
    const registerForm = document.getElementById('register-form');
    if (registerForm) {
      registerForm.addEventListener('submit', (e) => this.handleRegisterPatient(e));
    }

    const editForm = document.getElementById('edit-patient-form');
    if (editForm) {
      editForm.addEventListener('submit', (e) => this.handleEditPatient(e));
    }
  }

  handleRegisterPatient(e) {
    e.preventDefault();
    
    try {
      const inputs = e.target.querySelectorAll('input, select');
      const name = inputs[0].value;
      const dob = inputs[1].value;
      const nid = inputs[2].value;
      const phone = inputs[3].value;
      const age = inputs[4].value;
      const checkupType = inputs[5].value;
      
      // Check for returning patient
      const existingPatient = this.system.getPatientByPhone(phone) || 
                             this.system.patients.find(p => p.nationalId === nid);
      
      let patient;
      if (existingPatient) {
        // Update existing patient
        patient = existingPatient;
        const updateData = {
          name: name,
          dateOfBirth: dob,
          age: parseInt(age),
          checkupType: checkupType
        };
        this.system.updatePatient(patient.id, updateData);
        this.showNotification(`Welcome back ${patient.name}! Updated patient information.`, 'info');
      } else {
        // Register new patient
        patient = this.system.registerPatient(name, phone, nid, dob, age, checkupType);
        if (patient) {
          this.showNotification(`Patient ${name} registered successfully!`, 'success');
        }
      }
      
      if (patient) {
        // Clear form
        e.target.reset();
        document.getElementById('age').value = '';
        
        // Redirect to select clinic
        const params = new URLSearchParams({
          patientId: patient.id,
          patientName: patient.name,
          checkupType: patient.checkupType,
          dob: patient.dateOfBirth,
          age: patient.age
        });
        
        window.location.href = `select-clinic.html?${params.toString()}`;
      }
    } catch (error) {
      this.showNotification(error.message, 'error');
    }
  }

  handleEditPatient(e) {
    e.preventDefault();
    
    const patientId = document.getElementById('edit-patient-id').value;
    const name = document.getElementById('edit-patient-name').value;
    const nid = document.getElementById('edit-patient-nid').value;
    const phone = document.getElementById('edit-patient-phone').value;
    const dob = document.getElementById('edit-patient-dob').value;
    const age = document.getElementById('edit-patient-age').value;
    const checkupType = document.getElementById('edit-patient-type').value;
    
    try {
      // Get current patient for comparison
      const currentPatient = this.system.getPatientById(patientId);
      if (!currentPatient) {
        this.showNotification('Patient not found!', 'error');
        return;
      }
      
      // Check for duplicates
      if (phone !== currentPatient.phone) {
        const existingByPhone = this.system.getPatientByPhone(phone);
        if (existingByPhone && existingByPhone.id !== patientId) {
          this.showNotification('Another patient with this phone number already exists!', 'error');
          return;
        }
      }
      
      if (nid !== currentPatient.nationalId) {
        const existingByNid = this.system.patients.find(p => p.nationalId === nid && p.id !== patientId);
        if (existingByNid) {
          this.showNotification('Another patient with this National ID already exists!', 'error');
          return;
        }
      }
      
      const success = this.system.updatePatient(patientId, {
        name,
        nationalId: nid,
        phone,
        dateOfBirth: dob,
        age: parseInt(age),
        checkupType
      });
      
      if (success) {
        this.showNotification('Patient updated successfully!', 'success');
        this.closeModal();
        this.loadPatients();
      } else {
        this.showNotification('Failed to update patient', 'error');
      }
    } catch (error) {
      this.showNotification('Error updating patient: ' + error.message, 'error');
    }
  }
}

// Patient Dashboard Handler - Inheritance & Polymorphism
class PatientDashboardHandler extends DashboardHandler {
  initialize() {
    if (!this.checkAuthentication('patient')) return;
    
    const currentUser = this.system.getCurrentUser();
    const patient = this.system.getPatientById(currentUser.data.id);
    
    if (!patient) {
      this.showNotification('Patient profile not found', 'error');
      return;
    }
    
    document.getElementById('pname').textContent = patient.name;
    document.getElementById('pphone').textContent = patient.phone;
    document.getElementById('page').textContent = `${patient.age} years`;
    document.getElementById('pdob').textContent = patient.dateOfBirth;
    document.getElementById('pnid').textContent = patient.nationalId;
    
    this.loadHistory(patient);
  }

  loadHistory(patient) {
    const historyDiv = document.getElementById('history');
    const appointments = this.system.getAppointmentsByPatient(patient.id);
    const medicalRecords = this.system.getMedicalRecordsByPatient(patient.id);
    
    console.log('Patient appointments:', appointments);
    console.log('Patient medical records:', medicalRecords);
    
    if (appointments.length === 0) {
      historyDiv.innerHTML = `
        <div class="history-card">
          <div class="note">No medical history available yet.</div>
        </div>`;
      return;
    }
    
    historyDiv.innerHTML = appointments.map(apt => {
      const record = medicalRecords.find(r => r.appointmentId === apt.id);
      const appointmentDate = new Date(apt.createdAt).toLocaleDateString();
      const doctorName = apt.doctor?.name || 'Unknown Doctor';
      const clinic = apt.clinic || 'Unknown Clinic';
      const schedule = apt.schedule ? `${apt.schedule.day} at ${apt.schedule.startTime}` : 'Unknown Schedule';
      
      return `
        <div class="history-card">
          <div class="hist-head">
            <div class="hist-left">
              <div class="icon">
                <svg viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="2"/>
                  <path d="M12 8v8M8 12h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                </svg>
              </div>
              <div>
                <div class="doc-line">${doctorName}</div>
                <div class="meta">${clinic} • ${schedule}</div>
                <div class="meta">Appointment Date: ${appointmentDate}</div>
              </div>
            </div>
            <div class="pill ${apt.status === 'scheduled' ? 'pending' : ''}">
              ${apt.status === 'scheduled' ? 'Scheduled' : 'Completed'}
            </div>
          </div>
          <div class="details">
            <div><strong>Checkup Type:</strong> ${apt.checkupType}</div>
            ${record ? `
              <div style="margin-top: 12px;">
                <div class="detail-title">Diagnosis:</div>
                <div>${record.diagnosis}</div>
                <div class="detail-title" style="margin-top: 8px;">Medications:</div>
                <div>${record.medications}</div>
                ${record.procedures ? `
                  <div class="detail-title" style="margin-top: 8px;">Procedures:</div>
                  <div>${record.procedures}</div>
                ` : ''}
                <div class="detail-title" style="margin-top: 8px;">Visit Date:</div>
                <div>${new Date(record.date).toLocaleDateString()}</div>
              </div>
            ` : apt.status === 'scheduled' ? 
              '<div style="margin-top: 12px; color: #f59e0b; font-weight: 600;">Appointment scheduled - awaiting doctor visit</div>' : 
              '<div style="margin-top: 12px; color: #6b7280;">No medical record available for this visit</div>'}
          </div>
        </div>
      `;
    }).join('');
  }
}

// Select Clinic Handler - Inheritance & Polymorphism
class SelectClinicHandler extends DashboardHandler {
  initialize() {
    const params = new URLSearchParams(window.location.search);
    const patientId = params.get('patientId');
    const patient = this.system.getPatientById(patientId);
    
    if (!patient) {
      this.showNotification('Patient not found!', 'error');
      window.location.href = 'receptionist-dashboard.html';
      return;
    }
    
    this.setupSelects(patient);
  }

  setupSelects(patient) {
    const clinicSelect = document.getElementById('clinic');
    const doctorSelect = document.getElementById('doctor');
    const scheduleSelect = document.getElementById('schedule');
    
    clinicSelect.addEventListener('change', () => this.onClinicChange());
    doctorSelect.addEventListener('change', () => this.onDoctorChange());
    
    document.getElementById('next').addEventListener('click', (e) => this.handleNext(e, patient));
  }

  onClinicChange() {
    const selectedClinic = document.getElementById('clinic').value;
    const doctorSelect = document.getElementById('doctor');
    const scheduleSelect = document.getElementById('schedule');
    
    const doctors = this.system.getDoctorsByClinic(selectedClinic);
    
    doctorSelect.innerHTML = '<option value="" disabled selected>Select Doctor</option>';
    scheduleSelect.innerHTML = '<option value="" disabled selected>Select Schedule</option>';
    
    doctors.forEach(doctor => {
      const option = document.createElement('option');
      option.value = doctor.id;
      option.textContent = `${doctor.name} - ${doctor.specialization}`;
      doctorSelect.appendChild(option);
    });
  }

  onDoctorChange() {
    const doctorId = document.getElementById('doctor').value;
    const scheduleSelect = document.getElementById('schedule');
    const doctor = this.system.getDoctorById(doctorId);
    
    scheduleSelect.innerHTML = '<option value="" disabled selected>Select Schedule</option>';
    
    if (doctor && doctor.availableSlots) {
      doctor.availableSlots.forEach(slot => {
        const option = document.createElement('option');
        option.value = JSON.stringify(slot);
        option.textContent = `${slot.day} - ${slot.startTime} to ${slot.endTime}`;
        scheduleSelect.appendChild(option);
      });
    }
  }

  handleNext(e, patient) {
    e.preventDefault();
    
    const clinicSelect = document.getElementById('clinic');
    const doctorSelect = document.getElementById('doctor');
    const scheduleSelect = document.getElementById('schedule');

    if (!clinicSelect.value || !doctorSelect.value || !scheduleSelect.value) {
      this.showNotification('Please select Clinic, Doctor, and Schedule', 'error');
      return;
    }

    const doctor = this.system.getDoctorById(doctorSelect.value);
    const schedule = JSON.parse(scheduleSelect.value);

    console.log('Creating appointment with:', { patient, doctor, clinic: clinicSelect.value, schedule });

    // Create appointment
    const appointment = this.system.createAppointment(patient, doctor, clinicSelect.value, schedule, patient.checkupType);
    
    if (!appointment) {
      this.showNotification('Failed to create appointment', 'error');
      return;
    }

    // Generate receipt
    const amount = this.system.getCheckupPrice(patient.checkupType);
    const receipt = this.system.generateReceipt(patient, patient.checkupType, amount, appointment.id);

    // Populate receipt
    document.getElementById('r-patient').textContent = patient.name;
    document.getElementById('r-type').textContent = patient.checkupType;
    document.getElementById('r-date').textContent = receipt.date;
    document.getElementById('r-amount').textContent = `${amount} EGP`;

    // Show receipt and hide form
    document.getElementById('clinic-form').style.display = 'none';
    document.getElementById('receipt').style.display = 'block';

    this.showNotification('Appointment created successfully!', 'success');

    // Auto-print after delay
    setTimeout(() => {
      window.print();
    }, 500);
  }
}

// Appointments Handler - Inheritance & Polymorphism
class AppointmentsHandler extends DashboardHandler {
  initialize() {
    const clinicSelect = document.getElementById('clinic');
    
    this.loadDoctors('');
    
    clinicSelect.addEventListener('change', () => {
      this.loadDoctors(clinicSelect.value);
    });
  }

  loadDoctors(clinicName = '') {
    const docsDiv = document.getElementById('docs');
    const doctors = clinicName ? this.system.getDoctorsByClinic(clinicName) : this.system.getAllDoctors();
    
    if (doctors.length === 0) {
      docsDiv.innerHTML = `
        <div style="grid-column: 1 / -1; text-align:center; padding:40px; color:#6b8096;">
          ${clinicName ? 'No doctors available for this clinic.' : 'No doctors available.'}
        </div>`;
      return;
    }
    
    docsDiv.innerHTML = doctors.map(doctor => `
      <div class="doc">
        <div class="avatar">
          <svg viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="8" r="3" stroke="#1cb6e0" stroke-width="2"/>
            <path d="M6 18c1.5-3 10.5-3 12 0" stroke="#1cb6e0" stroke-width="2" stroke-linecap="round"/>
          </svg>
        </div>
        <div style="flex:1;">
          <div class="name">${doctor.name}</div>
          <div class="spec">${doctor.specialization}</div>
          <div class="contact">${doctor.email} • ${doctor.phone}</div>
          ${doctor.availableSlots.length > 0 ? `
            <div class="schedules">
              ${doctor.availableSlots.map(slot => `
                <span class="pill">${slot.day} ${slot.startTime}</span>
              `).join('')}
            </div>
          ` : '<div class="schedules"><span class="pill">No schedule available</span></div>'}
        </div>
      </div>
    `).join('');
  }
}

// Dashboard Manager - Facade Pattern
class DashboardManager {
  #system;
  #handlers;

  constructor(system) {
    this.#system = system;
    this.#handlers = {};
  }

  initialize(currentPage) {
    let handler;
    
    if (currentPage === 'it-dashboard.html') {
      handler = new ITDashboardHandler(this.#system, currentPage);
    } else if (currentPage === 'receptionist-dashboard.html') {
      handler = new ReceptionistDashboardHandler(this.#system, currentPage);
    } else if (currentPage === 'doctor-dashboard.html') {
      handler = new DoctorDashboardHandler(this.#system, currentPage);
    } else if (currentPage === 'patient-dashboard.html') {
      handler = new PatientDashboardHandler(this.#system, currentPage);
    } else if (currentPage === 'select-clinic.html') {
      handler = new SelectClinicHandler(this.#system, currentPage);
    } else if (currentPage === 'appointments.html') {
      handler = new AppointmentsHandler(this.#system, currentPage);
    }
    
    if (handler) {
      this.#handlers[currentPage] = handler;
      handler.initialize();
    }
  }

  deleteDoctor(doctorId) {
    const handler = Object.values(this.#handlers)[0];
    if (handler instanceof ITDashboardHandler) {
      handler.deleteDoctor(doctorId);
    }
  }

  deleteReceptionist(receptionistId) {
    const handler = Object.values(this.#handlers)[0];
    if (handler instanceof ITDashboardHandler) {
      handler.deleteReceptionist(receptionistId);
    }
  }
}

// Global functions for HTML onclick handlers
window.editDoctor = function(doctorId) {
  const doctor = hospitalSystem.getDoctorById(doctorId);
  if (doctor) {
    document.getElementById('edit-doctor-id').value = doctorId;
    document.getElementById('edit-doc-name').value = doctor.name;
    document.getElementById('edit-doc-email').value = doctor.email;
    document.getElementById('edit-doc-phone').value = doctor.phone;
    document.getElementById('edit-doc-spec').value = doctor.specialization;
  }
};

window.editReceptionist = function(receptionistId) {
  const receptionist = hospitalSystem.receptionists.find(r => r.id === receptionistId);
  if (receptionist) {
    document.getElementById('edit-receptionist-id').value = receptionistId;
    document.getElementById('edit-recep-name').value = receptionist.name;
    document.getElementById('edit-recep-email').value = receptionist.email;
    document.getElementById('edit-recep-phone').value = receptionist.phone;
  }
};

window.editPatient = function(patientId) {
  const patient = hospitalSystem.getPatientById(patientId);
  if (patient) {
    document.getElementById('edit-patient-id').value = patientId;
    document.getElementById('edit-patient-name').value = patient.name;
    document.getElementById('edit-patient-nid').value = patient.nationalId;
    document.getElementById('edit-patient-phone').value = patient.phone;
    document.getElementById('edit-patient-dob').value = patient.dateOfBirth;
    document.getElementById('edit-patient-age').value = patient.age;
    document.getElementById('edit-patient-type').value = patient.checkupType;
  }
};

window.deletePatient = function(patientId) {
  if (confirm('Are you sure you want to delete this patient? This will also delete all their appointments and medical records.')) {
    const success = hospitalSystem.deletePatient(patientId);
    if (success) {
      // Reload the page to refresh the patient list
      window.location.reload();
    } else {
      alert('Failed to delete patient');
    }
  }
};

// Global function to load patient data into modal
window.loadPatientData = function(patientId, appointmentId) {
  console.log('Loading patient data:', patientId, appointmentId);
  
  const system = window.hospitalSystem;
  const patient = system.getPatientById(patientId);
  
  if (patient) {
    // Update modal with patient information
    document.getElementById('modal-patient-name').textContent = patient.name;
    document.getElementById('hist-patient-name').textContent = patient.name;
    document.getElementById('dob').textContent = patient.dateOfBirth || '—';
    document.getElementById('info-checkup-type').textContent = patient.checkupType || '—';
    document.getElementById('visit-date').textContent = new Date().toLocaleDateString();
    
    const currentUser = system.getCurrentUser();
    const doctor = system.getDoctorById(currentUser.data.id);
    document.getElementById('specialization').textContent = doctor?.specialization || '—';
    
    // Store current patient and appointment for saving diagnosis
    window.currentPatientId = patientId;
    window.currentAppointmentId = appointmentId;
    
    // Load medical history
    const records = system.getMedicalRecordsByPatient(patientId);
    const historyContent = document.getElementById('history-content');
    const historyCount = document.getElementById('history-count');
    const histCount = document.getElementById('hist-count');
    
    // Update history counts
    const count = records.length;
    historyCount.textContent = count;
    histCount.textContent = count;
    
    if (records.length === 0) {
      historyContent.innerHTML = '<div class="empty">No previous visits</div>';
    } else {
      historyContent.innerHTML = records.map(record => `
        <div class="panel">
          <div><strong>Visit Date: ${new Date(record.date).toLocaleDateString()}</strong></div>
          <div style="margin-top:8px;">
            <div><strong>Diagnosis:</strong> ${record.diagnosis}</div>
            <div><strong>Medications:</strong> ${record.medications}</div>
            ${record.procedures ? `<div><strong>Procedures:</strong> ${record.procedures}</div>` : ''}
          </div>
        </div>
      `).join('');
    }
    
    // Clear form inputs
    document.getElementById('diagnosis-input').value = '';
    document.getElementById('medications-input').value = '';
    document.getElementById('procedures-input').value = '';
    
  } else {
    console.error('Patient not found:', patientId);
    alert('Patient data not found');
  }
};

// Initialize Dashboard Manager
document.addEventListener('DOMContentLoaded', function() {
  const system = window.hospitalSystem;
  const currentPage = window.location.pathname.split('/').pop();
  
  console.log('Initializing dashboard for page:', currentPage);
  
  const dashboardManager = new DashboardManager(system);
  dashboardManager.initialize(currentPage);
  
  // Make it global for backward compatibility
  window.dashboardManager = dashboardManager;
});