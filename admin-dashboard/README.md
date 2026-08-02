# KIRA Clinic Admin Dashboard

A simple, secure admin dashboard for managing appointments and contact messages.

## Features

- 📊 **Dashboard Statistics** - View total, pending, confirmed appointments and message counts
- 📅 **Appointment Management** - List, filter, and update appointment statuses
- 💬 **Message Management** - View contact messages and send replies
- 📧 **Email Notifications** - Automatic emails sent to patients on appointment confirmation/updates
- 🔐 **Secure JWT Authentication** - Admin login with token-based security
- 📱 **Responsive Design** - Works on desktop, tablet, and mobile
- 🎨 **KIRA Branding** - Green/white color scheme matching clinic website

## Setup

### Option 1: Local Development

```bash
# Simply open index.html in a web browser
open admin-dashboard/index.html

# Or use a simple HTTP server
cd admin-dashboard
python -m http.server 8000
# Visit: http://localhost:8000
```

### Option 2: Firebase Hosting

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Initialize Firebase in the admin-dashboard directory
firebase init hosting

# Deploy
firebase deploy --only hosting
```

### Option 3: Other Static Hosting

- **GitHub Pages** - Push to `gh-pages` branch
- **Netlify** - Connect GitHub repo and deploy
- **Vercel** - Import project and deploy
- **AWS S3 + CloudFront** - Upload files and configure CDN

## Usage

1. **Open Dashboard**
   - Navigate to the dashboard URL (local or production)

2. **Login**
   - Use admin credentials from your `.env` file
   - Default: username `admin`, password from `ADMIN_PASSWORD`

3. **Manage Appointments**
   - View all appointments on the **Appointments** tab
   - Filter by status (Pending, Confirmed, Cancelled)
   - Filter by date
   - Click **Update** to change appointment status
   - Patient automatically receives email notification

4. **Manage Messages**
   - View all contact messages on the **Messages** tab
   - Filter by read/unread status
   - Click **Reply** to send a response email to the patient
   - Message automatically marked as read

## API Integration

The dashboard connects to your backend API. Update the API URL:

```javascript
// In index.html, line ~450:
const API_BASE = window.location.hostname === 'localhost' 
  ? 'http://localhost:3000/api'
  : 'https://your-production-api.com/api'; // <- Update this
```

## Security

- JWT tokens stored in `localStorage`
- Tokens expire after 24 hours (configurable)
- All API requests authenticated with Bearer token
- Password hashed with bcrypt on backend
- No sensitive data displayed in error messages

## Troubleshooting

### "Login Failed" Error

1. Check API URL is correct in `index.html`
2. Verify backend is running
3. Ensure credentials are correct
4. Check browser console for network errors

### "CORS Error"

1. Verify `CORS_ORIGIN` in backend `.env` includes dashboard URL
2. Check backend is running
3. Make sure API URL doesn't have trailing slash

### Emails Not Sending

1. Check `EMAIL_USER` and `EMAIL_PASSWORD` in backend `.env`
2. For Gmail: Use app-specific password, not account password
3. Check backend logs for email errors
4. Verify SMTP settings are correct

## Browser Compatibility

- ✅ Chrome/Edge (latest)
- ✅ Firefox (latest)
- ✅ Safari (latest)
- ✅ Mobile browsers (iOS Safari, Chrome Android)

## Customization

### Change Colors

Edit the CSS in `index.html` (search for `#10b981` for green and `#059669` for dark green):

```css
/* Change the gradient header color */
background: linear-gradient(135deg, #YOUR_COLOR 0%, #YOUR_COLOR_DARK 100%);
```

### Add Columns

Modify the table in the HTML section and update JavaScript to display additional fields.

### Change Text/Labels

All labels are in the HTML. Simply search and replace.

## Support

For issues or questions:
1. Check the backend README for API documentation
2. Review browser console for JavaScript errors
3. Check network tab to see API responses
4. Verify all environment variables are set correctly

## License

MIT License - Free to use and modify
