# Hospital Management System (HMS) - OOP Implementation

A comprehensive **Object-Oriented Programming (OOP)** based Hospital Management System built with vanilla JavaScript and HTML. This system manages hospital operations with role-based access for doctors, patients, receptionists, and IT administrators.

## 🏥 Overview

The HMS is designed to streamline hospital operations by providing distinct interfaces and functionalities for different user roles. It implements core OOP principles including encapsulation, inheritance, polymorphism, and abstraction.

## 🎯 Features

### 👥 User Roles & Capabilities

#### 🩺 Doctor
- View assigned appointments
- Manage patient medical records
- Update prescription information
- Access patient history

#### 👤 Patient
- Register and create an account
- Book appointments with available doctors
- View appointment history
- Access personal medical records
- Manage clinic selection

#### 👔 Receptionist
- Manage appointments
- Register new patients
- Schedule consultations
- Update appointment status
- Process clinic operations

#### 💻 IT Administrator
- System management and monitoring
- User account management
- Database administration
- System security and access control

### 🔒 Security Features

- **Role-Based Access Control (RBAC)** - Distinct permissions for each user role
- **Data Validation** - Egyptian phone numbers and National ID validation
- **Encapsulation** - Private class properties using JavaScript's `#` syntax
- **Secure Authentication** - Login system for all user types
- **Local Storage** - Persistent data management

## 💻 Tech Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript (ES6+)
- **Architecture**: Object-Oriented Programming (OOP)
- **Data Storage**: Browser Local Storage
- **Validation**: Custom validators for Egyptian national data

## 📁 Project Structure

```
hms_oop/
├── index.html                    # Landing page
├── select-clinic.html            # Clinic selection page
├── appointments.html             # Appointments management
│
├── doctor-login.html             # Doctor authentication
├── doctor-dashboard.html         # Doctor interface
│
├── patient-login.html            # Patient authentication
├── patient-dashboard.html        # Patient interface
│
├── receptionist-login.html       # Receptionist authentication
├── receptionist-dashboard.html   # Receptionist interface
│
├── it-login.html                 # IT admin authentication
├── it-dashboard.html             # IT admin interface
│
└── js/
    ├── system.js                 # Core OOP classes (Person, Doctor, Patient, etc.)
    ├── login.js                  # Authentication logic
    └── dashboards.js             # Dashboard functionality
```

## 🏗️ OOP Architecture

### Class Hierarchy

```
Person (Abstract Base Class)
├── Doctor
├── Patient
├── Receptionist
└── ITAdmin

Appointment (Standalone Class)
Clinic (Standalone Class)
```

### Core Classes

#### `Person` (Abstract Base Class)
- **Properties**: name, phone, nationalId, dateOfBirth, age
- **Methods**: Getters/Setters with validation
- **Validation**: Egyptian phone and national ID validation

#### `Doctor` (extends Person)
- Manages specialization and availability
- Maintains patient appointments
- Provides medical consultation records

#### `Patient` (extends Person)
- Manages medical history
- Books and tracks appointments
- Stores health information

#### `Receptionist` (extends Person)
- Manages appointment scheduling
- Handles patient registration
- Operates clinic management

#### `ITAdmin` (extends Person)
- System administration
- User management
- Database oversight

#### `Appointment`
- Tracks appointment details
- Links patient to doctor
- Records clinic and time information

#### `Clinic`
- Manages clinic information
- Maintains doctor availability
- Handles clinic-specific data

## 🚀 Getting Started

### Prerequisites
- Modern web browser (Chrome, Firefox, Safari, Edge)
- No backend server required
- No database installation needed

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Bavly-creator/OOP-HMS.git
   cd OOP-HMS
   ```

2. **Open in browser**
   - Open `index.html` in your web browser
   - Or use a local server (recommended):
     ```bash
     # Using Python 3
     python -m http.server 8000
     
     # Using Python 2
     python -m SimpleHTTPServer 8000
     
     # Using Node.js (with http-server)
     npx http-server
     ```

3. **Access the application**
   - Navigate to `http://localhost:8000` (or your chosen port)

### Default Test Accounts

The system comes with sample data for testing:

- **Doctor Login**: Use test credentials
- **Patient Login**: Use test credentials
- **Receptionist Login**: Use test credentials
- **IT Admin Login**: Use test credentials

## 📋 Usage Guide

### For Patients
1. Click "Patient Login"
2. Enter credentials or create new account
3. Select clinic
4. Book appointment with available doctor
5. Manage your appointments and records

### For Doctors
1. Click "Doctor Login"
2. View scheduled appointments
3. Access patient records
4. Update prescriptions

### For Receptionists
1. Click "Receptionist Login"
2. Register new patients
3. Manage appointment scheduling
4. View clinic operations

### For IT Admins
1. Click "IT Admin Login"
2. Manage system users
3. Monitor system performance
4. Handle administrative tasks

## 🔐 Data Validation

### Egyptian Phone Number Format
- Must start with `01`
- Must contain exactly 11 digits
- Valid prefixes: `010`, `011`, `012`, `015`

### Egyptian National ID (Identification Number)
- Must be exactly 14 digits
- Format: `CYYMMDDGGSSSSSC`
  - C: Century digit (2 for 1900s, 3 for 2000s)
  - YY: Year of birth
  - MM: Month of birth
  - DD: Day of birth
  - GG: Governorate code
  - SSSS: Serial number
  - C: Checksum digit

## 🛠️ Development

### Key OOP Principles Implemented

✅ **Encapsulation**: Private properties using `#` syntax
✅ **Inheritance**: User roles inherit from Person class
✅ **Polymorphism**: Different behavior for different user types
✅ **Abstraction**: Abstract Person class cannot be instantiated
✅ **Validation**: Input validation at class level

### Adding New Features

1. Create new class extending `Person` or implementing new class
2. Add role-specific logic in respective dashboard
3. Update login validation
4. Test with sample data

## 📊 Data Flow

```
User Access
    ↓
Login Verification
    ↓
Role-Based Dashboard
    ↓
Perform Operations
    ↓
Data Storage (Local Storage)
    ↓
Persistent Data Management
```

## 🐛 Known Limitations

- Data is stored in browser Local Storage (cleared on cache clear)
- Single browser/device usage (no cross-device sync)
- No backend server for data persistence
- No real-time notifications
- Limited to single clinic per session

## 📈 Future Enhancements

- [ ] Backend API integration (Node.js/Express)
- [ ] Database implementation (MongoDB/MySQL)
- [ ] Real-time appointment notifications
- [ ] Mobile app version
- [ ] Email notifications
- [ ] Appointment reminders
- [ ] Advanced reporting and analytics
- [ ] Multi-clinic support with real-time sync
- [ ] Telemedicine integration
- [ ] Payment gateway integration

## 📝 Code Examples

### Creating a Patient

```javascript
const patient = new Patient(
  'Ahmed Mohamed',           // name
  '01012345678',            // phone
  '29501011234567',         // nationalId
  '1995-01-01',             // dateOfBirth
  29                         // age
);
```

### Creating an Appointment

```javascript
const appointment = new Appointment(
  doctor,
  patient,
  clinic,
  '2024-06-15 10:00 AM',
  'Pending'
);
```

## 🤝 Contributing

Contributions are welcome! To contribute:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👨‍💻 Author

**Bavly Creator**

- GitHub: [@Bavly-creator](https://github.com/Bavly-creator)

## 📧 Support

For support, email bavly.creator@example.com or open an issue on GitHub.

## 🙏 Acknowledgments

- Built as an educational project demonstrating OOP principles in JavaScript
- Inspired by real-world hospital management needs
- Thanks to all contributors and testers

---

**Note**: This is a frontend-only application. For production use, integrate with a proper backend and database system.

**Last Updated**: May 2026
