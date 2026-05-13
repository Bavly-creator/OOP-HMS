// ABSTRACT BASE CLASS - Person
class Person {
  #name;
  #phone;
  #nationalId;
  #dateOfBirth;
  #age;

  constructor(name, phone, nationalId = null, dateOfBirth = null, age = null, skipValidation = false) {
    if (new.target === Person) {
      throw new TypeError('Cannot instantiate abstract class Person');
    }
    
    // Skip validation for loading existing data
    if (!skipValidation) {
      // Validate Egyptian phone number for new data
      if (!this.#validateEgyptianPhone(phone)) {
        throw new Error('Invalid Egyptian phone number. Must start with 01 and be 11 digits');
      }
      
      // Validate Egyptian National ID for new data
      if (nationalId) {
        const nidValidation = this.#validateEgyptianNationalId(nationalId);
        if (nidValidation !== true) {
          throw new Error(`Invalid Egyptian National ID. ${nidValidation}`);
        }
      }
    }

    this.#name = name;
    this.#phone = phone;
    this.#nationalId = nationalId;
    this.#dateOfBirth = dateOfBirth;
    this.#age = age;
  }

  // Validation methods
  #validateEgyptianPhone(phone) {
    // More flexible validation for existing data
    if (typeof phone !== 'string') return false;
    const phoneRegex = /^01[0-2,5]{1}[0-9]{8}$/;
    return phoneRegex.test(phone);
  }

   #validateEgyptianNationalId(nationalId) {
    if (!nationalId) return true; // National ID is optional for existing data
    // Egyptian ID: 14 digits
    // 1st: century (2 => 1900s, 3 => 2000s)
    // 2-7: YYMMDD birth date
    // 8-9: Governorate code (01..88 with known set)
    // 10-13: serial number
    // 14: checksum (we'll validate structure and date; checksum often unused publicly)
    if (!/^[0-9]{14}$/.test(nationalId)) return 'Must be 14 digits';
    const digits = nationalId.split('').map(d => parseInt(d, 10));
    const century = digits[0];
    if (century !== 2 && century !== 3) return 'Invalid century digit (must be 2 or 3)';
    const yy = parseInt(nationalId.slice(1, 3), 10);
    const mm = parseInt(nationalId.slice(3, 5), 10);
    const dd = parseInt(nationalId.slice(5, 7), 10);
    const year = (century === 2 ? 1900 : 2000) + yy;
    // Validate date
    const date = new Date(year, mm - 1, dd);
    if (date.getFullYear() !== year || date.getMonth() !== mm - 1 || date.getDate() !== dd) return 'Invalid birth date in ID';
    // Governorate codes list (common official codes)
    const gov = parseInt(nationalId.slice(7, 9), 10);
    const validGovs = new Set([
      0o1,0o2,0o3,0o4,11,12,13,14,15,16,17,18,19,21,22,23,24,25,26,27,28,29,
      31,32,33,34,35,36,37,38,39,41,42,43,44,45,46,47,48,49,51,52,53,54,55,56,57,58,59,
      61,62,63,64,65,66,67,68,69,71,72,73,74,75,76,77,78,79,81,82,83,84,85,86,87,88
    ]);
    if (!validGovs.has(gov)) return 'Invalid governorate code';
    return true;
  }

  // Getters - Encapsulation
  get name() { return this.#name; }
  get phone() { return this.#phone; }
  get nationalId() { return this.#nationalId; }
  get dateOfBirth() { return this.#dateOfBirth; }
  get age() { return this.#age; }

  // Setters - Encapsulation with validation
  set name(value) { this.#name = value; }
  set phone(value) { 
    if (!this.#validateEgyptianPhone(value)) {
      throw new Error('Invalid Egyptian phone number. Must start with 01 and be 11 digits');
    }
    this.#phone = value; 
  }
  set age(value) { this.#age = value; }
  set nationalId(value) { 
    if (value) {
      const nidValidation = this.#validateEgyptianNationalId(value);
      if (nidValidation !== true) {
        throw new Error(`Invalid Egyptian National ID. ${nidValidation}`);
      }
    }
    this.#nationalId = value; 
  }
  set dateOfBirth(value) { this.#dateOfBirth = value; }

  // Abstract method - must be implemented by subclasses
  generateId() {
    throw new Error('generateId() must be implemented by subclasses');
  }

  // Polymorphic method - can be overridden
  toJSON() {
    return {
      name: this.#name,
      phone: this.#phone,
      nationalId: this.#nationalId,
      dateOfBirth: this.#dateOfBirth,
      age: this.#age
    };
  }
}




// Patient Class - Inheritance, Encapsulation, Polymorphism
class Patient extends Person {
  #checkupType;
  #id;
  #registrationDate;

  constructor(name, phone, nationalId, dateOfBirth, age, checkupType, skipValidation = false) {
    super(name, phone, nationalId, dateOfBirth, age, skipValidation);
    this.#checkupType = checkupType;
    this.#id = this.generateId();
    this.#registrationDate = new Date().toISOString();
  }

  // Getters
  get checkupType() { return this.#checkupType; }
  get id() { return this.#id; }
  get registrationDate() { return this.#registrationDate; }

  // Setters
  set checkupType(value) { this.#checkupType = value; }

  // Method to set private properties (for fromJSON)
  #setPrivateProperties(id, registrationDate) {
    this.#id = id;
    this.#registrationDate = registrationDate;
  }

  // Polymorphic method - overrides parent
  generateId() {
    return `PAT-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  // Polymorphic method - overrides parent
  toJSON() {
    return {
      id: this.#id,
      name: this.name,
      phone: this.phone,
      nationalId: this.nationalId,
      dateOfBirth: this.dateOfBirth,
      age: this.age,
      checkupType: this.#checkupType,
      registrationDate: this.#registrationDate
    };
  }

  static fromJSON(json) {
    if (!json || typeof json !== 'object') {
      console.error('Invalid JSON data for Patient:', json);
      return null;
    }

    try {
      const patient = new Patient(
        json.name || 'Unknown Patient',
        json.phone || '01000000000',
        json.nationalId || '00000000000000',
        json.dateOfBirth || null,
        json.age || 0,
        json.checkupType || 'Examination',
        true // Skip validation for existing data
      );
      
      // Use the private method to set private properties
      patient.#setPrivateProperties(
        json.id || patient.id,
        json.registrationDate || patient.registrationDate
      );
      
      return patient;
    } catch (error) {
      console.error('Error creating Patient from JSON:', error, json);
      return null;
    }
  }
}

// Doctor Class - Inheritance, Encapsulation, Polymorphism
class Doctor extends Person {
  #email;
  #password;
  #specialization;
  #availableSlots;
  #id;

  constructor(name, phone, email, password, specialization, availableSlots = [], skipValidation = false) {
    super(name, phone, null, null, null, skipValidation);
    
    // Skip validation for loading existing data
    if (!skipValidation) {
      // Validate corporate email for new data
      if (!this.#validateGoogleEmail(email)) {
        throw new Error('Only @medicare.com emails are allowed');
      }
    }

    this.#email = email;
    this.#password = password;
    this.#specialization = specialization;
    this.#availableSlots = availableSlots || [];
    this.#id = this.generateId();
  }

  // Corporate email validation (@medicare.com)
  #validateGoogleEmail(email) {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@medicare\.com$/;
    return emailRegex.test(email);
  }

  // Getters
  get email() { return this.#email; }
  get password() { return this.#password; }
  get specialization() { return this.#specialization; }
  get availableSlots() { return this.#availableSlots; }
  get id() { return this.#id; }

  // Setters with validation
  set email(value) { 
    if (!this.#validateGoogleEmail(value)) {
      throw new Error('Only @medicare.com emails are allowed');
    }
    this.#email = value; 
  }
  set specialization(value) { this.#specialization = value; }

  // Method to set private properties (for fromJSON)
  #setPrivateProperties(id) {
    this.#id = id;
  }

  // Polymorphic method - overrides parent
  generateId() {
    return `DOC-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  // Instance method
  addSlot(day, startTime, endTime) {
    this.#availableSlots.push({ day, startTime, endTime });
  }

  // Polymorphic method - overrides parent
  toJSON() {
    return {
      id: this.#id,
      name: this.name,
      phone: this.phone,
      email: this.#email,
      password: this.#password,
      specialization: this.#specialization,
      availableSlots: this.#availableSlots
    };
  }

  static fromJSON(json) {
    if (!json || typeof json !== 'object') {
      console.error('Invalid JSON data for Doctor:', json);
      return null;
    }

    try {
      const doctor = new Doctor(
        json.name || 'Unknown Doctor',
        json.phone || '01000000000',
        json.email || 'unknown@medicare.com',
        json.password || 'default123',
        json.specialization || 'General',
        json.availableSlots || [],
        true // Skip validation for existing data
      );
      
      // Use the private method to set private properties
      doctor.#setPrivateProperties(json.id || doctor.id);
      return doctor;
    } catch (error) {
      console.error('Error creating Doctor from JSON:', error, json);
      return null;
    }
  }
}

// Receptionist Class - Inheritance, Encapsulation, Polymorphism
class Receptionist extends Person {
  #email;
  #password;
  #id;

  constructor(name, phone, email, password, skipValidation = false) {
    super(name, phone, null, null, null, skipValidation);
    
    // Skip validation for loading existing data
    if (!skipValidation) {
      // Validate corporate email for new data
      if (!this.#validateGoogleEmail(email)) {
        throw new Error('Only @medicare.com emails are allowed');
      }
    }

    this.#email = email;
    this.#password = password;
    this.#id = this.generateId();
  }

  // Corporate email validation (@medicare.com)
  #validateGoogleEmail(email) {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@medicare\.com$/;
    return emailRegex.test(email);
  }

  // Getters
  get email() { return this.#email; }
  get password() { return this.#password; }
  get id() { return this.#id; }

  // Setters with validation
  set email(value) { 
    if (!this.#validateGoogleEmail(value)) {
      throw new Error('Only @medicare.com emails are allowed');
    }
    this.#email = value; 
  }

  // Method to set private properties (for fromJSON)
  #setPrivateProperties(id) {
    this.#id = id;
  }

  // Polymorphic method - overrides parent
  generateId() {
    return `REC-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  // Polymorphic method - overrides parent
  toJSON() {
    return {
      id: this.#id,
      name: this.name,
      phone: this.phone,
      email: this.#email,
      password: this.#password
    };
  }

  static fromJSON(json) {
    if (!json || typeof json !== 'object') {
      console.error('Invalid JSON data for Receptionist:', json);
      return null;
    }

    try {
      const receptionist = new Receptionist(
        json.name || 'Unknown Receptionist',
        json.phone || '01000000000',
        json.email || 'unknown@medicare.com',
        json.password || 'default123',
        true // Skip validation for existing data
      );
      
      // Use the private method to set private properties
      receptionist.#setPrivateProperties(json.id || receptionist.id);
      return receptionist;
    } catch (error) {
      console.error('Error creating Receptionist from JSON:', error, json);
      return null;
    }
  }
}

// Appointment Class - Encapsulation
class Appointment {
  #id;
  #patient;
  #doctor;
  #clinic;
  #schedule;
  #checkupType;
  #createdAt;
  #status;
  #appointmentDate;

  constructor(patient, doctor, clinic, schedule, checkupType, appointmentDate = null) {
    this.#id = this.generateId();
    this.#patient = patient;
    this.#doctor = doctor;
    this.#clinic = clinic;
    this.#schedule = schedule;
    this.#checkupType = checkupType;
    this.#createdAt = new Date().toISOString();
    this.#status = 'scheduled';
    this.#appointmentDate = appointmentDate; // YYYY-MM-DD (optional)
  }

  // Getters
  get id() { return this.#id; }
  get patient() { return this.#patient; }
  get doctor() { return this.#doctor; }
  get clinic() { return this.#clinic; }
  get schedule() { return this.#schedule; }
  get checkupType() { return this.#checkupType; }
  get createdAt() { return this.#createdAt; }
  get status() { return this.#status; }
  get appointmentDate() { return this.#appointmentDate; }

  // Setters
  set status(value) { this.#status = value; }

  // Method to set private properties (for fromJSON)
  #setPrivateProperties(id, createdAt, status, appointmentDate) {
    this.#id = id;
    this.#createdAt = createdAt;
    this.#status = status;
    this.#appointmentDate = appointmentDate;
  }

  generateId() {
    return `APT-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  toJSON() {
    return {
      id: this.#id,
      patient: this.#patient?.toJSON ? this.#patient.toJSON() : this.#patient,
      doctor: this.#doctor?.toJSON ? this.#doctor.toJSON() : this.#doctor,
      clinic: this.#clinic,
      schedule: this.#schedule,
      checkupType: this.#checkupType,
      createdAt: this.#createdAt,
      status: this.#status,
      appointmentDate: this.#appointmentDate
    };
  }

  static fromJSON(json) {
    if (!json || typeof json !== 'object') {
      console.error('Invalid JSON data for Appointment:', json);
      return null;
    }

    try {
      const patient = Patient.fromJSON(json.patient);
      const doctor = Doctor.fromJSON(json.doctor);
      
      if (!patient || !doctor) {
        console.error('Failed to create patient or doctor for appointment:', json);
        return null;
      }

      const appointment = new Appointment(
        patient,
        doctor,
        json.clinic || 'General',
        json.schedule || { day: 'Monday', startTime: '09:00', endTime: '17:00' },
        json.checkupType || 'Examination',
        json.appointmentDate || null
      );
      
      // Use the private method to set private properties
      appointment.#setPrivateProperties(
        json.id || appointment.id,
        json.createdAt || appointment.createdAt,
        json.status || appointment.status,
        json.appointmentDate || appointment.appointmentDate
      );
      
      return appointment;
    } catch (error) {
      console.error('Error creating Appointment from JSON:', error, json);
      return null;
    }
  }
}

// MedicalRecord Class - Encapsulation
class MedicalRecord {
  #id;
  #patientId;
  #doctorId;
  #diagnosis;
  #medications;
  #procedures;
  #date;
  #appointmentId;

  constructor(patientId, doctorId, diagnosis, medications, procedures, appointmentId) {
    this.#id = this.generateId();
    this.#patientId = patientId;
    this.#doctorId = doctorId;
    this.#diagnosis = diagnosis;
    this.#medications = medications;
    this.#procedures = procedures;
    this.#date = new Date().toISOString();
    this.#appointmentId = appointmentId;
  }

  // Getters
  get id() { return this.#id; }
  get patientId() { return this.#patientId; }
  get doctorId() { return this.#doctorId; }
  get diagnosis() { return this.#diagnosis; }
  get medications() { return this.#medications; }
  get procedures() { return this.#procedures; }
  get date() { return this.#date; }
  get appointmentId() { return this.#appointmentId; }

  // Method to set private properties (for fromJSON)
  #setPrivateProperties(id, date) {
    this.#id = id;
    this.#date = date;
  }

  generateId() {
    return `MR-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  toJSON() {
    return {
      id: this.#id,
      patientId: this.#patientId,
      doctorId: this.#doctorId,
      diagnosis: this.#diagnosis,
      medications: this.#medications,
      procedures: this.#procedures,
      date: this.#date,
      appointmentId: this.#appointmentId
    };
  }

  static fromJSON(json) {
    if (!json || typeof json !== 'object') {
      console.error('Invalid JSON data for MedicalRecord:', json);
      return null;
    }

    try {
      const record = new MedicalRecord(
        json.patientId || 'unknown',
        json.doctorId || 'unknown',
        json.diagnosis || 'No diagnosis',
        json.medications || 'No medications',
        json.procedures || 'No procedures',
        json.appointmentId || 'unknown'
      );
      
      // Use the private method to set private properties
      record.#setPrivateProperties(
        json.id || record.id,
        json.date || record.date
      );
      
      return record;
    } catch (error) {
      console.error('Error creating MedicalRecord from JSON:', error, json);
      return null;
    }
  }
}

// Receipt Class - Encapsulation
class Receipt {
  #id;
  #patientName;
  #checkupType;
  #date;
  #amount;
  #appointmentId;

  constructor(patient, checkupType, amount, appointmentId) {
    this.#id = this.generateId();
    this.#patientName = patient?.name || 'Unknown Patient';
    this.#checkupType = checkupType;
    this.#date = new Date().toISOString().split('T')[0];
    this.#amount = amount;
    this.#appointmentId = appointmentId;
  }

  // Getters
  get id() { return this.#id; }
  get patientName() { return this.#patientName; }
  get checkupType() { return this.#checkupType; }
  get date() { return this.#date; }
  get amount() { return this.#amount; }
  get appointmentId() { return this.#appointmentId; }

  generateId() {
    return `RCP-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  toJSON() {
    return {
      id: this.#id,
      patientName: this.#patientName,
      checkupType: this.#checkupType,
      date: this.#date,
      amount: this.#amount,
      appointmentId: this.#appointmentId
    };
  }
}

// Storage Manager - Abstraction & Encapsulation
class StorageManager {
  #storageKeys;

  constructor() {
    this.#storageKeys = {
      patients: 'hospital_patients',
      doctors: 'hospital_doctors',
      receptionists: 'hospital_receptionists',
      appointments: 'hospital_appointments',
      receipts: 'hospital_receipts',
      medicalRecords: 'hospital_medical_records',
      currentUser: 'hospital_current_user',
      dataVersion: 'hospital_data_version',
      notifications: 'hospital_notifications'
    };
  }

  // Getters
  get storageKeys() { return this.#storageKeys; }

  #save(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
      return true;
    } catch (error) {
      console.error('Error saving to localStorage:', error);
      return false;
    }
  }

  #load(key) {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Error loading from localStorage:', error);
      return null;
    }
  }

  savePatients(patients) {
    const patientData = patients.map(p => p.toJSON());
    return this.#save(this.#storageKeys.patients, patientData);
  }

  loadPatients() {
    const data = this.#load(this.#storageKeys.patients);
    if (!data) return [];
    
    return data.map(p => {
      try {
        const patient = Patient.fromJSON(p);
        return patient || this.#createFallbackPatient(p);
      } catch (error) {
        console.error('Error parsing patient:', error, p);
        return this.#createFallbackPatient(p);
      }
    }).filter(p => p !== null);
  }

  #createFallbackPatient(p) {
    try {
      const patient = new Patient(
        p?.name || 'Unknown Patient',
        p?.phone || '01000000000',
        p?.nationalId || '00000000000000',
        p?.dateOfBirth || null,
        p?.age || 0,
        p?.checkupType || 'Examination',
        true
      );
      return patient;
    } catch (error) {
      console.error('Error creating fallback patient:', error);
      return null;
    }
  }

  saveDoctors(doctors) {
    const doctorData = doctors.map(d => d.toJSON());
    return this.#save(this.#storageKeys.doctors, doctorData);
  }

  loadDoctors() {
    const data = this.#load(this.#storageKeys.doctors);
    if (!data) return [];
    
    return data.map(d => {
      try {
        const doctor = Doctor.fromJSON(d);
        return doctor || this.#createFallbackDoctor(d);
      } catch (error) {
        console.error('Error parsing doctor:', error, d);
        return this.#createFallbackDoctor(d);
      }
    }).filter(d => d !== null);
  }

  #createFallbackDoctor(d) {
    try {
      const doctor = new Doctor(
        d?.name || 'Unknown Doctor',
        d?.phone || '01000000000',
        d?.email || 'unknown@medicare.com',
        d?.password || 'default123',
        d?.specialization || 'General',
        d?.availableSlots || [],
        true
      );
      return doctor;
    } catch (error) {
      console.error('Error creating fallback doctor:', error);
      return null;
    }
  }

  saveReceptionists(receptionists) {
    const recepData = receptionists.map(r => r.toJSON());
    return this.#save(this.#storageKeys.receptionists, recepData);
  }

  loadReceptionists() {
    const data = this.#load(this.#storageKeys.receptionists);
    if (!data) return [];
    
    return data.map(r => {
      try {
        const receptionist = Receptionist.fromJSON(r);
        return receptionist || this.#createFallbackReceptionist(r);
      } catch (error) {
        console.error('Error parsing receptionist:', error, r);
        return this.#createFallbackReceptionist(r);
      }
    }).filter(r => r !== null);
  }

  #createFallbackReceptionist(r) {
    try {
      const receptionist = new Receptionist(
        r?.name || 'Unknown Receptionist',
        r?.phone || '01000000000',
        r?.email || 'unknown@medicare.com',
        r?.password || 'default123',
        true
      );
      return receptionist;
    } catch (error) {
      console.error('Error creating fallback receptionist:', error);
      return null;
    }
  }

  saveAppointments(appointments) {
    const appointmentData = appointments.map(a => a.toJSON());
    return this.#save(this.#storageKeys.appointments, appointmentData);
  }

  loadAppointments() {
    const data = this.#load(this.#storageKeys.appointments);
    if (!data) return [];
    
    return data.map(a => {
      try {
        return Appointment.fromJSON(a);
      } catch (error) {
        console.error('Error parsing appointment:', error, a);
        return null;
      }
    }).filter(a => a !== null);
  }

  saveMedicalRecords(records) {
    const recordData = records.map(r => r.toJSON());
    return this.#save(this.#storageKeys.medicalRecords, recordData);
  }

  loadMedicalRecords() {
    const data = this.#load(this.#storageKeys.medicalRecords);
    if (!data) return [];
    
    return data.map(r => {
      try {
        return MedicalRecord.fromJSON(r);
      } catch (error) {
        console.error('Error parsing medical record:', error, r);
        return null;
      }
    }).filter(r => r !== null);
  }

  saveReceipts(receipts) {
    const receiptData = receipts.map(r => r.toJSON());
    return this.#save(this.#storageKeys.receipts, receiptData);
  }

  loadReceipts() {
    return this.#load(this.#storageKeys.receipts) || [];
  }

  // Notifications
  saveNotifications(notifications) {
    return this.#save(this.#storageKeys.notifications, notifications);
  }

  loadNotifications() {
    return this.#load(this.#storageKeys.notifications) || [];
  }

  saveCurrentUser(user) {
    return this.#save(this.#storageKeys.currentUser, user);
  }

  loadCurrentUser() {
    return this.#load(this.#storageKeys.currentUser);
  }

  clearCurrentUser() {
    localStorage.removeItem(this.#storageKeys.currentUser);
  }

  clearAll() {
    Object.values(this.#storageKeys).forEach(key => {
      localStorage.removeItem(key);
    });
  }

  // Data migration method
  migrateData() {
    const currentVersion = '2.0';
    const storedVersion = localStorage.getItem(this.#storageKeys.dataVersion);
    
    if (!storedVersion) {
      console.log('Initializing data migration...');
      localStorage.setItem(this.#storageKeys.dataVersion, currentVersion);
      this.#migrateExistingData();
    }
  }

  #migrateExistingData() {
    console.log('Migrating existing data...');
    const requiredKeys = [
      this.#storageKeys.patients,
      this.#storageKeys.doctors,
      this.#storageKeys.receptionists,
      this.#storageKeys.appointments,
      this.#storageKeys.medicalRecords,
      this.#storageKeys.receipts,
      this.#storageKeys.notifications
    ];
    
    requiredKeys.forEach(key => {
      if (!localStorage.getItem(key)) {
        localStorage.setItem(key, JSON.stringify([]));
      }
    });
  }
}

// Hospital System Manager - Facade Pattern with Encapsulation
class HospitalSystem {
  #storage;
  #patients;
  #doctors;
  #receptionists;
  #appointments;
  #medicalRecords;
  #receipts;
  #notifications;

  constructor() {
    this.#storage = new StorageManager();
    
    // Migrate data first
    this.#storage.migrateData();
    
    // Then load data
    this.#patients = this.#storage.loadPatients();
    this.#doctors = this.#storage.loadDoctors();
    this.#receptionists = this.#storage.loadReceptionists();
    this.#appointments = this.#storage.loadAppointments();
    this.#medicalRecords = this.#storage.loadMedicalRecords();
    this.#receipts = this.#storage.loadReceipts();
    this.#notifications = this.#storage.loadNotifications();
  }

  // Cross-role uniqueness helpers
  emailExists(email) {
    return (
      this.#doctors.some(d => d.email === email) ||
      this.#receptionists.some(r => r.email === email)
    );
  }

  phoneExists(phone) {
    return (
      this.#patients.some(p => p.phone === phone) ||
      this.#doctors.some(d => d.phone === phone) ||
      this.#receptionists.some(r => r.phone === phone)
    );
  }

  // Getters
  get storage() { return this.#storage; }
  get patients() { return this.#patients; }
  get doctors() { return this.#doctors; }
  get receptionists() { return this.#receptionists; }
  get appointments() { return this.#appointments; }
  get medicalRecords() { return this.#medicalRecords; }
  get receipts() { return this.#receipts; }
  get notifications() { return this.#notifications; }



  // Patient Management
  registerPatient(name, phone, nationalId, dateOfBirth, age, checkupType) {
    try {
      // Uniqueness across all users
      if (this.phoneExists(phone)) {
        throw new Error('Duplicate phone number across users');
      }
      const existingPatientById = this.#patients.find(p => p.nationalId === nationalId);
      if (existingPatientById) {
        throw new Error('Duplicate Egyptian National ID');
      }
      // Create new patient
      const patient = new Patient(name, phone, nationalId, dateOfBirth, age, checkupType);
      this.#patients.push(patient);
      this.#storage.savePatients(this.#patients);
      return patient;
    } catch (error) {
      console.error('Error registering patient:', error);
      throw error;
    }
  }

  updatePatient(patientId, updatedData) {
    const patientIndex = this.#patients.findIndex(p => p.id === patientId);
    if (patientIndex !== -1) {
      Object.assign(this.#patients[patientIndex], updatedData);
      this.#storage.savePatients(this.#patients);
      return true;
    }
    return false;
  }

  getPatientById(id) {
    return this.#patients.find(p => p.id === id);
  }

  getPatientByPhone(phone) {
    return this.#patients.find(p => p.phone === phone);
  }

  getAllPatients() {
    return this.#patients;
  }

  deletePatient(id) {
    console.log('Deleting patient:', id);
    this.#patients = this.#patients.filter(p => p.id !== id);
    this.#appointments = this.#appointments.filter(a => a.patient.id !== id);
    this.#medicalRecords = this.#medicalRecords.filter(r => r.patientId !== id);
    
    const success = this.#storage.savePatients(this.#patients) &&
                   this.#storage.saveAppointments(this.#appointments) &&
                   this.#storage.saveMedicalRecords(this.#medicalRecords);
    
    return success;
  }

  // Doctor Management
  addDoctor(name, phone, email, password, specialization) {
    try {
      // Uniqueness across all users
      if (this.emailExists(email)) {
        throw new Error('Duplicate email across users');
      }
      if (this.phoneExists(phone)) {
        throw new Error('Duplicate phone number across users');
      }
      const doctor = new Doctor(name, phone, email, password, specialization);
      this.#doctors.push(doctor);
      this.#storage.saveDoctors(this.#doctors);
      return doctor;
    } catch (error) {
      console.error('Error adding doctor:', error);
      throw error;
    }
  }

  updateDoctor(doctorId, updatedData) {
    const doctorIndex = this.#doctors.findIndex(d => d.id === doctorId);
    if (doctorIndex !== -1) {
      Object.assign(this.#doctors[doctorIndex], updatedData);
      this.#storage.saveDoctors(this.#doctors);
      return true;
    }
    return false;
  }

  getDoctorsByClinic(clinicName) {
    return this.#doctors.filter(d => d.specialization === clinicName);
  }

  getDoctorByEmail(email) {
    return this.#doctors.find(d => d.email === email);
  }

  getDoctorById(id) {
    return this.#doctors.find(d => d.id === id);
  }

  getAllDoctors() {
    return this.#doctors;
  }

  deleteDoctor(id) {
    console.log('Deleting doctor:', id);
    this.#doctors = this.#doctors.filter(d => d.id !== id);
    this.#appointments = this.#appointments.filter(a => a.doctor.id !== id);
    this.#medicalRecords = this.#medicalRecords.filter(r => r.doctorId !== id);
    
    const success = this.#storage.saveDoctors(this.#doctors) &&
                   this.#storage.saveAppointments(this.#appointments) &&
                   this.#storage.saveMedicalRecords(this.#medicalRecords);
    
    return success;
  }

  // Receptionist Management
  addReceptionist(name, phone, email, password) {
    try {
      // Uniqueness across all users
      if (this.emailExists(email)) {
        throw new Error('Duplicate email across users');
      }
      if (this.phoneExists(phone)) {
        throw new Error('Duplicate phone number across users');
      }
      const receptionist = new Receptionist(name, phone, email, password);
      this.#receptionists.push(receptionist);
      this.#storage.saveReceptionists(this.#receptionists);
      return receptionist;
    } catch (error) {
      console.error('Error adding receptionist:', error);
      throw error;
    }
  }

  updateReceptionist(receptionistId, updatedData) {
    const recepIndex = this.#receptionists.findIndex(r => r.id === receptionistId);
    if (recepIndex !== -1) {
      Object.assign(this.#receptionists[recepIndex], updatedData);
      this.#storage.saveReceptionists(this.#receptionists);
      return true;
    }
    return false;
  }

  getReceptionistByEmail(email) {
    return this.#receptionists.find(r => r.email === email);
  }

  deleteReceptionist(id) {
    console.log('Deleting receptionist:', id);
    this.#receptionists = this.#receptionists.filter(r => r.id !== id);
    const success = this.#storage.saveReceptionists(this.#receptionists);
    return success;
  }

  addDoctorSchedule(doctorName, day, startTime, endTime) {
    const doctor = this.#doctors.find(d => d.name === doctorName);
    if (doctor) {
      // Prevent exact duplicate slot for this doctor
      const duplicateOwn = doctor.availableSlots.some(s => s.day === day && s.startTime === startTime && s.endTime === endTime);
      if (duplicateOwn) {
        throw new Error('Duplicate schedule for this doctor');
      }
      // Enforce clinic-wide non-overlap: same day and exact time range cannot be used by another doctor in same specialization
      const conflict = this.#doctors.some(d => d.specialization === doctor.specialization && d.name !== doctor.name && d.availableSlots.some(s => s.day === day && s.startTime === startTime && s.endTime === endTime));
      if (conflict) {
        throw new Error('Schedule conflict: another doctor in the same clinic has the same day and time');
      }
      doctor.addSlot(day, startTime, endTime);
      this.#storage.saveDoctors(this.#doctors);
      return true;
    }
    return false;
  }

  // Appointment Management
  createAppointment(patient, doctor, clinic, schedule, checkupType, appointmentDate = null) {
    // Enforce maximum capacity of 10 patients per schedule timing
    const count = this.getAppointmentCountForSchedule(
      doctor && doctor.id,
      schedule && schedule.day,
      schedule && schedule.startTime,
      schedule && schedule.endTime
    );
    if (count >= 10) {
      throw new Error('This schedule is at full capacity (10 patients).');
    }
    const appointment = new Appointment(patient, doctor, clinic, schedule, checkupType, appointmentDate);
    this.#appointments.push(appointment);
    this.#storage.saveAppointments(this.#appointments);
    return appointment;
  }

  getAppointmentsByDoctor(doctorId) {
    return this.#appointments.filter(a => a.doctor && a.doctor.id === doctorId);
  }

  // Count scheduled appointments for a doctor at a specific schedule timing
  getAppointmentCountForSchedule(doctorId, day, startTime, endTime) {
    return this.#appointments.filter(a => (
      a.doctor && a.doctor.id === doctorId &&
      a.status === 'scheduled' && a.schedule &&
      a.schedule.day === day && a.schedule.startTime === startTime && a.schedule.endTime === endTime
    )).length;
  }

  getAppointmentsByPatient(patientId) {
    return this.#appointments.filter(a => a.patient && a.patient.id === patientId);
  }

  updateAppointmentStatus(appointmentId, status) {
    const appointment = this.#appointments.find(a => a.id === appointmentId);
    if (appointment) {
      appointment.status = status;
      this.#storage.saveAppointments(this.#appointments);
      return true;
    }
    return false;
  }

  // Schedule Management (Receptionist)
  cancelDoctorSchedule(doctorId, schedule) {
    const doctor = this.getDoctorById(doctorId);
    if (!doctor) return { success: false, message: 'Doctor not found' };

    // Remove the slot from doctor's availableSlots
    const beforeLen = doctor.availableSlots.length;
    const remaining = doctor.availableSlots.filter(s => !(s.day === schedule.day && s.startTime === schedule.startTime && s.endTime === schedule.endTime));
    // Mutate in place to avoid assigning to a getter-only property
    doctor.availableSlots.length = 0;
    remaining.forEach(s => doctor.availableSlots.push(s));
    const removed = beforeLen !== doctor.availableSlots.length;

    // Mark all matching scheduled appointments as cancelled
    const affectedAppointments = this.#appointments.filter(a => (
      a.doctor && a.doctor.id === doctorId && a.schedule &&
      a.schedule.day === schedule.day && a.schedule.startTime === schedule.startTime && a.schedule.endTime === schedule.endTime &&
      a.status === 'scheduled'
    ));
    const affected = affectedAppointments.length;
    affectedAppointments.forEach(a => {
      a.status = 'cancelled';
      const msg = `Your appointment (${a.clinic}, ${a.schedule.day} ${a.schedule.startTime}–${a.schedule.endTime}) with ${a.doctor.name} was cancelled. Please visit the hospital to register again.`;
      this.addPatientNotification(a.patient.id, {
        type: 'cancelled',
        message: msg,
        appointmentId: a.id,
        doctorId: a.doctor.id,
        createdAt: new Date().toISOString(),
        read: false
      });
    });

    // Persist changes
    const savedA = this.#storage.saveAppointments(this.#appointments);
    const savedD = this.#storage.saveDoctors(this.#doctors);
    const savedN = this.#storage.saveNotifications(this.#notifications);

    return { success: removed && savedA && savedD && savedN, removed, affected };
  }

  // Cancel appointments for a specific doctor on a specific calendar day (YYYY-MM-DD)
  cancelDoctorDay(doctorId, dateStr) {
    const doctor = this.getDoctorById(doctorId);
    if (!doctor) return { success: false, message: 'Doctor not found' };

    // Find appointments for the doctor on the given date (createdAt date part matches)
    const targetDate = new Date(dateStr);
    if (isNaN(targetDate.getTime())) return { success: false, message: 'Invalid date' };

    const dateOnly = targetDate.toISOString().split('T')[0];
    const affectedAppointments = this.#appointments.filter(a => (
      a.doctor && a.doctor.id === doctorId &&
      a.status === 'scheduled' &&
      ((a.appointmentDate && a.appointmentDate === dateOnly) || (!a.appointmentDate && new Date(a.createdAt).toISOString().split('T')[0] === dateOnly))
    ));

    affectedAppointments.forEach(a => {
      a.status = 'cancelled';
      const s = a.schedule || {};
      const msg = `Your appointment (${a.clinic}, ${s.day || ''} ${s.startTime || ''}–${s.endTime || ''}) with ${a.doctor.name} on ${dateOnly} was cancelled. Please visit the hospital to register again.`;
      this.addPatientNotification(a.patient.id, {
        type: 'cancelled',
        message: msg,
        appointmentId: a.id,
        doctorId: a.doctor.id,
        createdAt: new Date().toISOString(),
        read: false,
        date: dateOnly
      });
    });

    const savedA = this.#storage.saveAppointments(this.#appointments);
    const savedN = this.#storage.saveNotifications(this.#notifications);
    return { success: savedA && savedN, affected: affectedAppointments.length };
  }

  // Notifications API
  addPatientNotification(patientId, payload) {
    const note = {
      id: `NTF-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      patientId,
      ...payload
    };
    this.#notifications.push(note);
    this.#storage.saveNotifications(this.#notifications);
    return note;
  }

  getPatientNotifications(patientId) {
    return this.#notifications.filter(n => n.patientId === patientId);
  }

  markPatientNotificationsRead(patientId) {
    let changed = false;
    this.#notifications = this.#notifications.map(n => {
      if (n.patientId === patientId) {
        changed = true;
        return { ...n, read: true };
      }
      return n;
    });
    if (changed) this.#storage.saveNotifications(this.#notifications);
    return changed;
  }

  clearPatientNotifications(patientId) {
    const before = this.#notifications.length;
    this.#notifications = this.#notifications.filter(n => n.patientId !== patientId);
    const after = this.#notifications.length;
    const changed = before !== after;
    if (changed) this.#storage.saveNotifications(this.#notifications);
    return changed;
  }

  // Medical Records Management
  createMedicalRecord(patientId, doctorId, diagnosis, medications, procedures, appointmentId) {
    const record = new MedicalRecord(patientId, doctorId, diagnosis, medications, procedures, appointmentId);
    this.#medicalRecords.push(record);
    this.#storage.saveMedicalRecords(this.#medicalRecords);
    return record;
  }

  getMedicalRecordsByPatient(patientId) {
    return this.#medicalRecords.filter(r => r.patientId === patientId);
  }

  getMedicalRecordsByDoctor(doctorId) {
    return this.#medicalRecords.filter(r => r.doctorId === doctorId);
  }

  // Receipt Management
  generateReceipt(patient, checkupType, amount, appointmentId) {
    const receipt = new Receipt(patient, checkupType, amount, appointmentId);
    this.#receipts.push(receipt);
    this.#storage.saveReceipts(this.#receipts);
    return receipt;
  }

  // Utility
  getCheckupPrice(checkupType) {
    const prices = {
      'Examination': 500,
      'Consultation': 250
    };
    return prices[checkupType] || 500;
  }

  // Authentication
  loginDoctor(email, password) {
    const doctor = this.getDoctorByEmail(email);
    if (doctor && doctor.password === password) {
      this.#storage.saveCurrentUser({ type: 'doctor', data: doctor.toJSON() });
      return doctor;
    }
    return null;
  }

  loginReceptionist(email, password) {
    const receptionist = this.getReceptionistByEmail(email);
    if (receptionist && receptionist.password === password) {
      this.#storage.saveCurrentUser({ type: 'receptionist', data: receptionist.toJSON() });
      return receptionist;
    }
    return null;
  }

  loginPatient(name, phone) {
    const patient = this.#patients.find(p => p.name === name && p.phone === phone);
    if (patient) {
      this.#storage.saveCurrentUser({ type: 'patient', data: patient.toJSON() });
      return patient;
    }
    return null;
  }

  getCurrentUser() {
    return this.#storage.loadCurrentUser();
  }

  logout() {
    this.#storage.clearCurrentUser();
  }

  resetSystem() {
    this.#storage.clearAll();
    window.location.reload();
  }

  // Test method to create sample appointments
  createTestAppointments() {
    console.log('Creating test appointments...');
    
    if (this.#patients.length === 0) {
      const testPatients = [
        new Patient('Test Patient 1', '01000000001', '11111111111111', '1990-01-01', 34, 'Examination'),
        new Patient('Test Patient 2', '01000000002', '22222222222222', '1985-05-15', 39, 'Consultation')
      ];
      testPatients.forEach(patient => this.#patients.push(patient));
    }
    
    const doctor = this.#doctors[0];
    if (!doctor) {
      console.error('No doctor found for test appointments');
      return;
    }
    
    if (doctor.availableSlots.length === 0) {
      doctor.addSlot('Monday', '09:00', '12:00');
    }
    
    this.#patients.forEach(patient => {
      const schedule = doctor.availableSlots[0];
      const appointment = new Appointment(patient, doctor, doctor.specialization, schedule, patient.checkupType);
      this.#appointments.push(appointment);
    });
    
    this.#storage.savePatients(this.#patients);
    this.#storage.saveAppointments(this.#appointments);
    this.#storage.saveDoctors(this.#doctors);
    
    console.log('Test appointments created successfully');
  }
}

// Initialize global system
const hospitalSystem = new HospitalSystem();
window.hospitalSystem = hospitalSystem;

console.log('Hospital System initialized successfully!');