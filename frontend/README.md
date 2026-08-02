# KIRA Clinic Frontend

A modern, responsive, professional healthcare website for KIRA Clinic with beautiful UI/UX design.

## Features

✨ **Modern Design**
- Clean, professional layout
- KIRA Clinic green/white branding
- Responsive design (mobile, tablet, desktop)
- Smooth animations and transitions
- Professional color scheme

📱 **Responsive**
- Mobile-first design
- Works on all devices
- Optimized for all screen sizes
- Touch-friendly interface

⚡ **Performance**
- Single HTML file (no build process needed)
- Inline CSS for faster loading
- Minimal JavaScript
- Fast load times

🔗 **Full Integration**
- Connects to backend API
- Appointment booking form
- Contact form
- Error handling
- Success messages

## Sections

1. **Navigation Header**
   - Sticky navigation bar
   - Mobile menu toggle
   - Quick access to main sections

2. **Hero Section**
   - Eye-catching headline
   - Call-to-action buttons
   - Professional imagery

3. **About Section**
   - Clinic information
   - Mission and values
   - Professional services

4. **Features Section**
   - Six key clinic features
   - Interactive cards
   - Icon-based design

5. **Services Section**
   - Six main medical services
   - Service descriptions
   - Learn more links

6. **Contact Section**
   - Contact information
   - Location
   - Hours of operation
   - Contact form

7. **CTA Section**
   - Call-to-action for bookings
   - Eye-catching design

8. **Footer**
   - Quick links
   - Services list
   - Contact information
   - Social media links

## Installation

### Option 1: Direct Use (Simplest)

```bash
# Just open the file in your browser
open frontend/index.html

# Or drag and drop the file into your browser
```

### Option 2: Local Server

```bash
# Using Python 3
cd frontend
python -m http.server 8000
# Visit: http://localhost:8000

# Using Python 2
python -m SimpleHTTPServer 8000

# Using Node.js (with http-server)
npm install -g http-server
http-server
```

### Option 3: Deploy to Web

#### Firebase Hosting

```bash
npm install -g firebase-tools
cd frontend
firebase init hosting
firebase deploy
```

#### GitHub Pages

```bash
# Push frontend to gh-pages branch
git checkout --orphan gh-pages
git reset --hard HEAD
git rm -rf .
git checkout main -- frontend
mv frontend/* .
rmdir frontend
git add .
git commit -m "Deploy frontend"
git push origin gh-pages
```

#### Netlify

```bash
npm install -g netlify-cli
cd frontend
netlify deploy --prod --dir=.
```

## Configuration

### Update API URL

Find this line in `index.html` (around line 660):

```javascript
const API_URL = 'http://localhost:3000/api';
```

Change to your production API URL:

```javascript
const API_URL = 'https://your-api-domain.com/api';
```

### Customize Branding

**Colors:**
Search for `--primary` and `--primary-dark` in the CSS and change:

```css
--primary: #10b981;        /* Green */
--primary-dark: #059669;   /* Dark Green */
```

**Clinic Information:**
Find and update:
- Clinic name (search "KIRA Clinic")
- Contact information (phone, email, address)
- Services list
- About section text

## Features Detail

### Appointment Modal

- Full name
- Email address
- Phone number
- Preferred date
- Preferred time
- Service selection
- Additional notes

Data is sent to `/api/appointments` endpoint.

### Contact Modal

- Full name
- Email address
- Phone number
- Message

Data is sent to `/api/contact` endpoint.

### Contact Form (in Contact Section)

Inline contact form in the contact section with:
- Full name
- Email address
- Phone number
- Message

## Customization Guide

### Change Colors

1. Open `index.html`
2. Find the `:root` section in the `<style>` tag
3. Update the CSS variables:

```css
--primary: #YOUR_COLOR;
--primary-dark: #YOUR_DARK_COLOR;
--secondary: #YOUR_SECONDARY_COLOR;
```

### Add New Service

Find the "Services" section and duplicate a service card:

```html
<div class="service-card">
  <div class="service-icon">
    <i class="fas fa-icon-name"></i>
  </div>
  <div class="service-content">
    <h3>Service Name</h3>
    <p>Service description...</p>
    <a href="#" class="service-link">Learn more <i class="fas fa-arrow-right"></i></a>
  </div>
</div>
```

### Change Clinic Information

Search for these sections:

- **Clinic name:** Search "KIRA Clinic"
- **Address:** Search "Nyagatare District"
- **Phone:** Search "+250 788"
- **Email:** Search "info@kiraclinic.rw"
- **Hours:** Search "Mon - Fri"

### Add Social Media Links

Find the social links section and update:

```html
<div class="social-links">
  <a href="https://facebook.com/yourpage" class="social-link"><i class="fab fa-facebook"></i></a>
  <a href="https://twitter.com/yourpage" class="social-link"><i class="fab fa-twitter"></i></a>
  <!-- Add more -->
</div>
```

## Icons

All icons are from Font Awesome 6. Find available icons at:
- https://fontawesome.com/icons

Usage: `<i class="fas fa-icon-name"></i>`

## Browser Support

✅ Chrome (latest)
✅ Firefox (latest)
✅ Safari (latest)
✅ Edge (latest)
✅ Mobile browsers

## Performance

- Load time: < 2 seconds
- Fully responsive
- Mobile-optimized
- No external frameworks
- No build process required

## Accessibility

- Semantic HTML
- ARIA labels
- Keyboard navigation
- Good color contrast
- Mobile friendly

## SEO Friendly

- Proper heading hierarchy
- Meta tags for title and description
- Semantic HTML structure
- Fast load times
- Mobile responsive

## Forms

### Appointment Form
Inputs: name, email, phone, date, time, service, notes
Endpoint: `POST /api/appointments`

### Contact Forms (2 variants)
1. Modal form
2. Contact section inline form

Both send to: `POST /api/contact`

## Error Handling

- Network errors are caught and displayed
- Validation errors from API are shown
- User-friendly error messages
- Form submission states (loading, success, error)

## Testing

### Local Testing

1. Start backend:
   ```bash
   cd backend
   npm run dev
   ```

2. Open frontend:
   ```bash
   open frontend/index.html
   ```

3. Test booking appointment
4. Test contact form
5. Check admin dashboard for entries
6. Verify emails received

## Support

For issues:
1. Check browser console for errors
2. Verify API URL is correct
3. Ensure backend is running
4. Check network tab in DevTools
5. Review backend logs

## License

MIT License - Free to use and modify

---

**KIRA Clinic Frontend v1.0.0** ✨
