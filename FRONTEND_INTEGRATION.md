# Frontend Integration Guide - KIRA Clinic

Complete guide for integrating your frontend forms with the KIRA Clinic backend API.

## Table of Contents

1. [Setup](#setup)
2. [Appointment Booking Form](#appointment-booking-form)
3. [Contact Form](#contact-form)
4. [Error Handling](#error-handling)
5. [Response Handling](#response-handling)
6. [Testing](#testing)

---

## Setup

### 1. Configure API URL

Add this to your HTML header or in a config file:

```html
<script>
  // Development
  const API_URL = 'http://localhost:3000/api';
  
  // Production - Update with your actual domain
  // const API_URL = 'https://your-api-domain.com/api';
</script>
```

### 2. Add CORS Headers (if needed)

Make sure your API has CORS configured correctly. The backend already handles this, but verify `CORS_ORIGIN` in `.env`:

```env
CORS_ORIGIN=http://localhost:3000,https://kira-clinic.web.app
```

---

## Appointment Booking Form

### HTML Form

```html
<form id="appointmentForm" class="form">
  <div class="form-group">
    <label for="fullName">Full Name *</label>
    <input 
      type="text" 
      id="fullName" 
      name="full_name" 
      required
      placeholder="John Doe"
    >
  </div>

  <div class="form-group">
    <label for="email">Email Address *</label>
    <input 
      type="email" 
      id="email" 
      name="email" 
      required
      placeholder="john@example.com"
    >
  </div>

  <div class="form-group">
    <label for="phone">Phone Number *</label>
    <input 
      type="tel" 
      id="phone" 
      name="phone" 
      required
      placeholder="+250 788 123 456"
    >
  </div>

  <div class="form-group">
    <label for="preferredDate">Preferred Date *</label>
    <input 
      type="date" 
      id="preferredDate" 
      name="preferred_date" 
      required
    >
  </div>

  <div class="form-group">
    <label for="preferredTime">Preferred Time *</label>
    <input 
      type="time" 
      id="preferredTime" 
      name="preferred_time" 
      required
    >
  </div>

  <div class="form-group">
    <label for="service">Service Required *</label>
    <select id="service" name="service" required>
      <option value="">Select a service</option>
      <option value="Treatment">Treatment</option>
      <option value="Laboratory Test">Laboratory Test</option>
      <option value="Vaccination">Vaccination</option>
      <option value="General Checkup">General Checkup</option>
    </select>
  </div>

  <div class="form-group">
    <label for="notes">Additional Notes</label>
    <textarea 
      id="notes" 
      name="notes" 
      rows="4"
      placeholder="Any additional information..."
    ></textarea>
  </div>

  <button type="submit" class="btn btn-primary">Book Appointment</button>
  <div id="appointmentMessage"></div>
</form>
```

### JavaScript Handler

```javascript
const API_URL = 'http://localhost:3000/api';

// Handle appointment form submission
document.getElementById('appointmentForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const form = e.target;
  const messageDiv = document.getElementById('appointmentMessage');
  const submitBtn = form.querySelector('button[type="submit"]');
  
  // Disable button and show loading state
  submitBtn.disabled = true;
  submitBtn.textContent = 'Booking...';
  messageDiv.innerHTML = '';

  try {
    // Collect form data
    const formData = {
      full_name: document.getElementById('fullName').value,
      email: document.getElementById('email').value,
      phone: document.getElementById('phone').value,
      preferred_date: document.getElementById('preferredDate').value,
      preferred_time: document.getElementById('preferredTime').value,
      service: document.getElementById('service').value,
      notes: document.getElementById('notes').value
    };

    // Send to API
    const response = await fetch(`${API_URL}/appointments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(formData)
    });

    const data = await response.json();

    if (data.success) {
      // Show success message
      messageDiv.innerHTML = `
        <div class="alert alert-success">
          ✅ ${data.message}
          <p style="margin-top: 10px; font-size: 12px;">
            Confirmation email sent to: ${formData.email}
          </p>
        </div>
      `;
      
      // Reset form
      form.reset();
      
      // Optional: Clear message after 5 seconds
      setTimeout(() => {
        messageDiv.innerHTML = '';
      }, 5000);
    } else {
      // Show error messages
      const errors = data.errors || [data.message];
      messageDiv.innerHTML = `
        <div class="alert alert-error">
          ❌ ${errors.join('<br>')}
        </div>
      `;
    }
  } catch (error) {
    console.error('Error:', error);
    messageDiv.innerHTML = `
      <div class="alert alert-error">
        ❌ Failed to book appointment. Please try again later.
      </div>
    `;
  } finally {
    // Re-enable button
    submitBtn.disabled = false;
    submitBtn.textContent = 'Book Appointment';
  }
});
```

---

## Contact Form

### HTML Form

```html
<form id="contactForm" class="form">
  <div class="form-group">
    <label for="contactName">Full Name *</label>
    <input 
      type="text" 
      id="contactName" 
      name="full_name" 
      required
      placeholder="Jane Smith"
    >
  </div>

  <div class="form-group">
    <label for="contactEmail">Email Address *</label>
    <input 
      type="email" 
      id="contactEmail" 
      name="email" 
      required
      placeholder="jane@example.com"
    >
  </div>

  <div class="form-group">
    <label for="contactPhone">Phone Number *</label>
    <input 
      type="tel" 
      id="contactPhone" 
      name="phone" 
      required
      placeholder="+250 788 654 321"
    >
  </div>

  <div class="form-group">
    <label for="message">Message/Subject *</label>
    <textarea 
      id="message" 
      name="message" 
      rows="5" 
      required
      placeholder="How can we help you?"
    ></textarea>
  </div>

  <button type="submit" class="btn btn-primary">Send Message</button>
  <div id="contactMessage"></div>
</form>
```

### JavaScript Handler

```javascript
// Handle contact form submission
document.getElementById('contactForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const form = e.target;
  const messageDiv = document.getElementById('contactMessage');
  const submitBtn = form.querySelector('button[type="submit"]');
  
  // Disable button and show loading state
  submitBtn.disabled = true;
  submitBtn.textContent = 'Sending...';
  messageDiv.innerHTML = '';

  try {
    // Collect form data
    const formData = {
      full_name: document.getElementById('contactName').value,
      email: document.getElementById('contactEmail').value,
      phone: document.getElementById('contactPhone').value,
      message: document.getElementById('message').value
    };

    // Send to API
    const response = await fetch(`${API_URL}/contact`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(formData)
    });

    const data = await response.json();

    if (data.success) {
      // Show success message
      messageDiv.innerHTML = `
        <div class="alert alert-success">
          ✅ ${data.message}
          <p style="margin-top: 10px; font-size: 12px;">
            We will get back to you as soon as possible.
          </p>
        </div>
      `;
      
      // Reset form
      form.reset();
      
      // Optional: Clear message after 5 seconds
      setTimeout(() => {
        messageDiv.innerHTML = '';
      }, 5000);
    } else {
      // Show error messages
      const errors = data.errors || [data.message];
      messageDiv.innerHTML = `
        <div class="alert alert-error">
          ❌ ${errors.join('<br>')}
        </div>
      `;
    }
  } catch (error) {
    console.error('Error:', error);
    messageDiv.innerHTML = `
      <div class="alert alert-error">
        ❌ Failed to send message. Please try again later.
      </div>
    `;
  } finally {
    // Re-enable button
    submitBtn.disabled = false;
    submitBtn.textContent = 'Send Message';
  }
});
```

---

## Error Handling

### Common Validation Errors

```javascript
// The API will return validation errors like:
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    "Full name must be between 2 and 255 characters",
    "Valid email address is required",
    "Valid phone number is required"
  ]
}
```

### Display Errors to User

```javascript
const displayErrors = (errors) => {
  const errorHTML = `
    <div class="alert alert-error">
      <strong>❌ Please fix the following errors:</strong>
      <ul style="margin-top: 10px;">
        ${errors.map(err => `<li>${err}</li>`).join('')}
      </ul>
    </div>
  `;
  messageDiv.innerHTML = errorHTML;
};
```

### Network Error Handling

```javascript
try {
  const response = await fetch(`${API_URL}/appointments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(formData),
    timeout: 10000 // 10 second timeout
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  const data = await response.json();
  // Handle response...

} catch (error) {
  if (error.name === 'TypeError') {
    console.error('Network error - API may be offline');
  } else if (error.message.includes('HTTP error')) {
    console.error('Server error:', error.message);
  } else {
    console.error('Unknown error:', error);
  }
}
```

---

## Response Handling

### Success Response

```javascript
// Appointment booking success
{
  "success": true,
  "message": "Appointment booked successfully! We will confirm your appointment soon.",
  "data": {
    "id": 1,
    "full_name": "John Doe",
    "email": "john@example.com",
    "preferred_date": "2024-12-20",
    "preferred_time": "14:30",
    "service": "General Checkup",
    "status": "pending"
  }
}
```

### Show Appointment Confirmation

```javascript
if (data.success) {
  const apt = data.data;
  messageDiv.innerHTML = `
    <div class="alert alert-success">
      <h3>✅ Appointment Confirmed!</h3>
      <p><strong>Appointment ID:</strong> #${apt.id}</p>
      <p><strong>Date:</strong> ${new Date(apt.preferred_date).toLocaleDateString()}</p>
      <p><strong>Time:</strong> ${apt.preferred_time}</p>
      <p><strong>Service:</strong> ${apt.service}</p>
      <p style="font-size: 12px; margin-top: 10px;">
        A confirmation email has been sent to ${apt.email}
      </p>
    </div>
  `;
}
```

---

## Testing

### Test Checklist

- [ ] Appointment form submits successfully
- [ ] Contact form submits successfully
- [ ] Validation errors display correctly
- [ ] Network errors are handled gracefully
- [ ] Success messages appear
- [ ] Forms reset after submission
- [ ] Admin receives appointment notifications
- [ ] Admin receives contact messages
- [ ] Emails are sent correctly
- [ ] Works on mobile devices
- [ ] Works with slow network (test in DevTools)

### Test Data

```javascript
// Valid appointment
{
  "full_name": "John Doe",
  "email": "john@example.com",
  "phone": "+250788123456",
  "preferred_date": "2024-12-20",
  "preferred_time": "14:30",
  "service": "General Checkup",
  "notes": "Please call before arrival"
}

// Valid contact message
{
  "full_name": "Jane Smith",
  "email": "jane@example.com",
  "phone": "+250788654321",
  "message": "I would like to inquire about dental services and pricing."
}
```

### Browser DevTools Testing

```javascript
// Test in browser console
const testAppointment = async () => {
  const response = await fetch('http://localhost:3000/api/appointments', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      full_name: "Test User",
      email: "test@example.com",
      phone: "+250788123456",
      preferred_date: "2024-12-25",
      preferred_time: "10:00",
      service: "General Checkup"
    })
  });
  const data = await response.json();
  console.log(data);
};

testAppointment();
```

---

## CSS Styling

### Alert Styles

```css
.alert {
  padding: 15px 20px;
  border-radius: 6px;
  margin-bottom: 20px;
  border-left: 4px solid;
}

.alert-success {
  background: #d1fae5;
  color: #065f46;
  border-left-color: #10b981;
}

.alert-error {
  background: #fee2e2;
  color: #7f1d1d;
  border-left-color: #ef4444;
}

.alert-info {
  background: #dbeafe;
  color: #1e40af;
  border-left-color: #3b82f6;
}

.alert ul {
  margin: 10px 0 0 20px;
  padding: 0;
}

.alert li {
  margin-bottom: 5px;
}
```

---

## Support

For integration issues:
1. Check browser console for errors
2. Verify API URL is correct
3. Check network tab to see API responses
4. Ensure backend is running
5. Verify CORS configuration
6. Check backend logs

---

Integration guide complete! Your forms are now connected to the KIRA Clinic backend! ✅
