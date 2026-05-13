// Notification Service - Encapsulation 
class NotificationService {
  #styleId = 'message-styles';

  constructor() {
    this.#initializeStyles();
  }

  #initializeStyles() {
    if (!document.getElementById(this.#styleId)) {
      const styles = document.createElement('style');
      styles.id = this.#styleId;
      styles.textContent = `
        .message {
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
        .message.success { background: linear-gradient(135deg, #10b981, #059669); }
        .message.error { background: linear-gradient(135deg, #ef4444, #dc2626); }
        .message-content {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .message-icon {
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
  }

  show(message, type = 'success') {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    messageDiv.innerHTML = `
      <div class="message-content">
        <span class="message-icon">${type === 'success' ? '✓' : '✗'}</span>
        <span class="message-text">${message}</span>
      </div>
    `;
    
    document.body.appendChild(messageDiv);
    
    setTimeout(() => {
      if (messageDiv.parentNode) {
        messageDiv.parentNode.removeChild(messageDiv);
      }
    }, 3000);
  }

  success(message) {
    this.show(message, 'success');
  }

  error(message) {
    this.show(message, 'error');
  }
}

// Abstract LoginHandler - Polymorphism & Abstraction
class LoginHandler {
  #system;
  #notificationService;

  constructor(system, notificationService) {
    if (new.target === LoginHandler) {
      throw new TypeError('Cannot instantiate abstract class LoginHandler');
    }
    this.#system = system;
    this.#notificationService = notificationService;
  }

  get system() { return this.#system; }
  get notificationService() { return this.#notificationService; }

  // Clear form fields
  clearFormFields(form) {
    if (form) {
      const inputs = form.querySelectorAll('input[type="text"], input[type="email"], input[type="password"], input[type="tel"]');
      inputs.forEach(input => {
        input.value = '';
      });
    }
  }

  // Abstract method
  authenticate(credentials) {
    throw new Error('authenticate() must be implemented by subclasses');
  }

  handleSuccess(redirectUrl) {
    this.#notificationService.success('Login successful! Redirecting...');
    setTimeout(() => window.location.href = redirectUrl, 1000);
  }

  handleError(message) {
    this.#notificationService.error(message);
  }
}

// Doctor LoginHandler - Inheritance & Polymorphism
class DoctorLoginHandler extends LoginHandler {
  authenticate(credentials) {
    const { email, password } = credentials;
    const doctor = this.system.loginDoctor(email, password);
    
    if (doctor) {
      this.handleSuccess('doctor-dashboard.html');
      return true;
    } else {
      this.handleError('Invalid email or password');
      return false;
    }
  }
}

// Receptionist LoginHandler - Inheritance & Polymorphism
class ReceptionistLoginHandler extends LoginHandler {
  authenticate(credentials) {
    const { email, password } = credentials;
    const receptionist = this.system.loginReceptionist(email, password);
    
    if (receptionist) {
      this.handleSuccess('receptionist-dashboard.html');
      return true;
    } else {
      this.handleError('Invalid email or password');
      return false;
    }
  }
}

// Patient LoginHandler - Inheritance & Polymorphism
class PatientLoginHandler extends LoginHandler {
  authenticate(credentials) {
    const { name, phone } = credentials;
    const patient = this.system.loginPatient(name, phone);
    
    if (patient) {
      this.handleSuccess('patient-dashboard.html');
      return true;
    } else {
      this.handleError('Patient not found. Check name and phone');
      return false;
    }
  }
}

// IT LoginHandler - Inheritance & Polymorphism
class ITLoginHandler extends LoginHandler {
  authenticate(credentials) {
    const { email, password } = credentials;
    
    if (email.toLowerCase() === 'admin@medicare.com' && password === 'admin123') {
      this.system.storage.saveCurrentUser({ 
        type: 'it', 
        data: { email, name: 'IT Admin', id: 'IT-ADMIN-001' } 
      });
      this.handleSuccess('it-dashboard.html');
      return true;
    } else {
      this.handleError('Invalid email or password');
      return false;
    }
  }
}

// LoginManager - Facade Pattern
class LoginManager {
  #system;
  #notificationService;
  #handlers;

  constructor(system) {
    this.#system = system;
    this.#notificationService = new NotificationService();
    this.#handlers = {
      doctor: new DoctorLoginHandler(system, this.#notificationService),
      receptionist: new ReceptionistLoginHandler(system, this.#notificationService),
      patient: new PatientLoginHandler(system, this.#notificationService),
      it: new ITLoginHandler(system, this.#notificationService)
    };
  }

  getHandler(type) {
    return this.#handlers[type];
  }
}

// Global notification service
const notificationService = new NotificationService();

// Backward compatibility function
function showMessage(message, type = 'success') {
  notificationService.show(message, type);
}

// Function to clear all form fields on page
function clearAllFormFields() {
  const forms = document.querySelectorAll('form');
  forms.forEach(form => {
    const inputs = form.querySelectorAll('input[type="text"], input[type="email"], input[type="password"], input[type="tel"], input[type="number"]');
    inputs.forEach(input => {
      input.value = '';
    });
    
    const selects = form.querySelectorAll('select');
    selects.forEach(select => {
      select.selectedIndex = 0;
    });
  });
}

document.addEventListener('DOMContentLoaded', function() {
    const system = window.hospitalSystem;
    const loginManager = new LoginManager(system);
    const currentPage = window.location.pathname.split('/').pop();
  const REQUIRED_DOMAIN = '@medicare.com';
  const isMedicareEmail = (email) => typeof email === 'string' && email.toLowerCase().endsWith(REQUIRED_DOMAIN);
    
    // Clear form fields when page loads
    clearAllFormFields();
    
    // DOCTOR LOGIN
    if (currentPage === 'doctor-login.html') {
        const form = document.querySelector('form');
        if (form) {
            form.addEventListener('submit', function(e) {
                e.preventDefault();
                const email = this.querySelector('input[type="email"]').value;
                const password = this.querySelector('input[type="password"]').value;
          if (!isMedicareEmail(email)) {
            notificationService.error(`Email must be an ${REQUIRED_DOMAIN} address`);
            return;
          }
                
                const handler = loginManager.getHandler('doctor');
                handler.authenticate({ email, password });
            });
        }
    }
    
    // RECEPTIONIST LOGIN
    if (currentPage === 'receptionist-login.html') {
        const form = document.querySelector('form');
        if (form) {
            form.addEventListener('submit', function(e) {
                e.preventDefault();
                const email = this.querySelector('input[type="email"]').value;
                const password = this.querySelector('input[type="password"]').value;
          if (!isMedicareEmail(email)) {
            notificationService.error(`Email must be an ${REQUIRED_DOMAIN} address`);
            return;
          }
                
                const handler = loginManager.getHandler('receptionist');
                handler.authenticate({ email, password });
            });
        }
    }
    
    // PATIENT LOGIN
    if (currentPage === 'patient-login.html') {
        const form = document.getElementById('patient-login-form');
        if (form) {
            form.addEventListener('submit', function(e) {
                e.preventDefault();
                const name = document.getElementById('pl-name').value;
                const phone = document.getElementById('pl-phone').value;
                
                const handler = loginManager.getHandler('patient');
                handler.authenticate({ name, phone });
            });
        }
    }
    
    // IT LOGIN
    if (currentPage === 'it-login.html') {
        const form = document.querySelector('form');
        if (form) {
            // Clear default values
            clearAllFormFields();
            
            form.addEventListener('submit', function(e) {
                e.preventDefault();
                const email = this.querySelector('input[type="email"]').value;
                const password = this.querySelector('input[type="password"]').value;
          if (!isMedicareEmail(email)) {
            notificationService.error(`Email must be an ${REQUIRED_DOMAIN} address`);
            return;
          }
                
                const handler = loginManager.getHandler('it');
                handler.authenticate({ email, password });
            });
        }
    }
    
    // Handle logout - clear all form fields
    const logoutLinks = document.querySelectorAll('a[href="index.html"]');
    logoutLinks.forEach(link => {
        if (link.textContent.includes('Logout') || link.textContent.includes('Back to Home')) {
            link.addEventListener('click', function() {
                // Clear current user from system
                system.logout();
                // Clear all form fields
                clearAllFormFields();
            });
        }
    });
});