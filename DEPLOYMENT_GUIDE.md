# KIRA Clinic Deployment Guides

## Overview

Complete deployment instructions for the KIRA Clinic backend and admin dashboard.

## Table of Contents

1. [Backend Deployment](#backend-deployment)
2. [Admin Dashboard Deployment](#admin-dashboard-deployment)
3. [Email Configuration](#email-configuration)
4. [Frontend Integration](#frontend-integration)
5. [Production Checklist](#production-checklist)

---

## Backend Deployment

### Option 1: Heroku (Recommended for Beginners)

#### Prerequisites
- Heroku account (free tier available)
- Heroku CLI installed
- Git installed

#### Steps

1. **Login to Heroku**
   ```bash
   heroku login
   ```

2. **Create Heroku App**
   ```bash
   heroku create kira-clinic-api
   ```

3. **Add MySQL Database (JawsDB)**
   ```bash
   heroku addons:create jawsdb:kitefin
   ```

4. **Set Environment Variables**
   ```bash
   heroku config:set JWT_SECRET="your-super-secret-key-here"
   heroku config:set EMAIL_USER="your-email@gmail.com"
   heroku config:set EMAIL_PASSWORD="your-app-password"
   heroku config:set NODE_ENV="production"
   heroku config:set CORS_ORIGIN="https://kira-clinic.web.app"
   ```

   View your JawsDB credentials:
   ```bash
   heroku config | grep JAWSDB_URL
   ```

5. **Update .env for Heroku**
   Parse the JAWSDB_URL to get host, user, password, port, and database name.
   
   ```bash
   heroku config:set DB_HOST="<host>"
   heroku config:set DB_USER="<user>"
   heroku config:set DB_PASSWORD="<password>"
   heroku config:set DB_PORT="<port>"
   heroku config:set DB_NAME="<database>"
   ```

6. **Deploy**
   ```bash
   git push heroku backend/healthcare-api:main
   ```

7. **Run Migrations**
   ```bash
   heroku run npm run migrate
   ```

8. **Seed Admin User**
   ```bash
   heroku run npm run seed
   ```

9. **Check Logs**
   ```bash
   heroku logs --tail
   ```

Your API will be available at: `https://kira-clinic-api.herokuapp.com/api`

---

### Option 2: Railway.app (Modern Alternative)

#### Prerequisites
- Railway account
- GitHub repository

#### Steps

1. **Connect GitHub**
   - Go to https://railway.app/dashboard
   - Connect your GitHub account

2. **Create New Project**
   - Click "New Project"
   - Select "GitHub Repo" and choose your repo

3. **Add MySQL Service**
   - Click "Add Service"
   - Select "MySQL"

4. **Configure Environment**
   - Click the Node.js service
   - Go to "Variables" tab
   - Add all variables from `.env`:
     ```
     JWT_SECRET=your-secret
     EMAIL_USER=your-email@gmail.com
     EMAIL_PASSWORD=your-app-password
     NODE_ENV=production
     CORS_ORIGIN=https://kira-clinic.web.app
     PORT=3000
     ```

5. **Connect to MySQL**
   - Railway auto-injects MySQL credentials
   - Verify in Railway dashboard

6. **Deploy**
   - Railway auto-deploys on push to main branch
   - Check deployment status in dashboard

7. **Run Migrations**
   - In Railway console:
     ```bash
     npm run migrate
     npm run seed
     ```

Your API URL: `https://your-project.up.railway.app/api`

---

### Option 3: DigitalOcean (Self-Managed)

#### Prerequisites
- DigitalOcean account
- SSH key
- Domain name (optional)

#### Steps

1. **Create Droplet**
   - OS: Ubuntu 22.04
   - Size: $5-10/month (basic plan)
   - Add SSH key

2. **SSH into Server**
   ```bash
   ssh root@your_droplet_ip
   ```

3. **Install Dependencies**
   ```bash
   # Update system
   apt update && apt upgrade -y
   
   # Install Node.js
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   apt install -y nodejs
   
   # Install MySQL
   apt install -y mysql-server
   
   # Install PM2 (process manager)
   npm install -g pm2
   
   # Install Nginx (reverse proxy)
   apt install -y nginx
   ```

4. **Setup MySQL**
   ```bash
   mysql_secure_installation
   mysql -u root -p
   CREATE DATABASE kira_clinic;
   CREATE USER 'kira_user'@'localhost' IDENTIFIED BY 'strong_password';
   GRANT ALL PRIVILEGES ON kira_clinic.* TO 'kira_user'@'localhost';
   FLUSH PRIVILEGES;
   EXIT;
   ```

5. **Clone and Setup App**
   ```bash
   git clone https://github.com/your-repo/kira-web.git
   cd kira-web/backend
   npm install
   
   # Create .env
   nano .env
   # Copy from .env.example and update values
   ```

6. **Run Migrations**
   ```bash
   npm run migrate
   npm run seed
   ```

7. **Start with PM2**
   ```bash
   pm2 start src/server.js --name "kira-clinic"
   pm2 save
   pm2 startup
   ```

8. **Configure Nginx**
   ```bash
   sudo nano /etc/nginx/sites-available/kira-clinic
   ```

   Add:
   ```nginx
   server {
       listen 80;
       server_name your_domain.com;

       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

9. **Enable Site**
   ```bash
   ln -s /etc/nginx/sites-available/kira-clinic /etc/nginx/sites-enabled/
   nginx -t
   systemctl restart nginx
   ```

10. **Setup HTTPS (Let's Encrypt)**
    ```bash
    apt install -y certbot python3-certbot-nginx
    certbot --nginx -d your_domain.com
    ```

---

## Admin Dashboard Deployment

### Option 1: Firebase Hosting

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login
firebase login

# Initialize (if not already done)
cd admin-dashboard
firebase init hosting

# Deploy
firebase deploy --only hosting
```

Access at: `https://your-project.web.app/admin-dashboard`

### Option 2: GitHub Pages

```bash
# Create gh-pages branch
git checkout --orphan gh-pages
git reset --hard HEAD

# Push admin dashboard
git rm -rf .
git checkout backend/healthcare-api -- admin-dashboard
mv admin-dashboard/* .
rmdir admin-dashboard

git add .
git commit -m "Deploy admin dashboard to GitHub Pages"
git push origin gh-pages
```

Access at: `https://your-username.github.io/kira-web`

### Option 3: Netlify

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Deploy
cd admin-dashboard
netlify deploy --prod --dir=.
```

---

## Email Configuration

### Gmail Setup

1. **Enable 2-Factor Authentication**
   - Go to myaccount.google.com
   - Click Security
   - Enable 2-Step Verification

2. **Generate App Password**
   - Go to myaccount.google.com/apppasswords
   - Select "Mail" and "Windows Computer"
   - Copy the generated 16-character password

3. **Set Environment Variable**
   ```bash
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASSWORD=xxxx xxxx xxxx xxxx  # The 16-character password
   EMAIL_SERVICE=gmail
   ```

### SendGrid Setup (Recommended for Production)

1. **Create Account**
   - Sign up at sendgrid.com

2. **Create API Key**
   - Settings → API Keys → Create API Key

3. **Set Environment Variables**
   ```bash
   EMAIL_SERVICE=SendGrid
   EMAIL_USER=apikey
   EMAIL_PASSWORD=SG.xxxxxxxxxxxxx  # Your SendGrid API key
   ```

### Other Services

- **Mailgun**: SMTP setup (similar to Gmail)
- **Postmark**: Use SMTP or API
- **AWS SES**: Configure with IAM credentials

---

## Frontend Integration

### Update API URL in Frontend

In your HTML/JS files, update:

```javascript
// Development
const API_URL = 'http://localhost:3000/api';

// Production
const API_URL = 'https://your-api-domain.com/api';
```

### Example: Appointment Form

```javascript
const bookAppointment = async (formData) => {
  try {
    const response = await fetch(`${API_URL}/appointments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });

    const data = await response.json();

    if (data.success) {
      alert(data.message);
      // Show success message to user
    } else {
      alert('Errors: ' + data.errors?.join(', '));
    }
  } catch (error) {
    alert('Failed to book appointment. Please try again.');
  }
};
```

---

## Production Checklist

### Security

- [ ] Change all default passwords
- [ ] Update `JWT_SECRET` with a strong random string
- [ ] Enable HTTPS/SSL certificate
- [ ] Set `NODE_ENV=production`
- [ ] Configure proper CORS origins
- [ ] Enable database backups
- [ ] Set up rate limiting alerts
- [ ] Review and restrict admin IP access (optional)
- [ ] Enable MySQL password authentication
- [ ] Disable direct API debugging endpoints

### Monitoring

- [ ] Set up error logging (e.g., Sentry)
- [ ] Configure uptime monitoring (e.g., UptimeRobot)
- [ ] Set up email alerts for critical errors
- [ ] Monitor database disk usage
- [ ] Monitor API response times
- [ ] Set up automated backups

### Performance

- [ ] Enable gzip compression
- [ ] Set up CDN for static assets
- [ ] Configure browser caching headers
- [ ] Optimize database indexes
- [ ] Test load with expected traffic

### Documentation

- [ ] Document API endpoints used
- [ ] Document admin user credentials (secure location)
- [ ] Document deployment procedures
- [ ] Document rollback procedures
- [ ] Document support contact information

### Deployment

- [ ] Test all features in production environment
- [ ] Verify email notifications work
- [ ] Test admin dashboard functions
- [ ] Verify appointment booking flow
- [ ] Test contact form
- [ ] Verify database backups
- [ ] Set up monitoring dashboards

---

## Troubleshooting

### Common Issues

**API not responding**
- Check server logs: `pm2 logs kira-clinic` or `heroku logs --tail`
- Verify database connection
- Check firewall/security group rules
- Verify environment variables are set

**Emails not sending**
- Verify `EMAIL_USER` and `EMAIL_PASSWORD`
- Check email service provider logs
- Verify SMTP settings are correct
- Check app logs for email errors

**CORS errors**
- Update `CORS_ORIGIN` to include frontend URL
- Restart server after changing `CORS_ORIGIN`
- Verify no trailing slashes in API URL

**Database connection issues**
- Verify database credentials
- Check database is running
- Verify firewall allows database connections
- Check database user has correct privileges

---

## Monitoring & Maintenance

### Regular Tasks

**Daily**
- Check error logs
- Monitor email delivery

**Weekly**
- Review appointment statistics
- Check message queue
- Verify backups are running

**Monthly**
- Review performance metrics
- Update dependencies
- Check security advisories
- Review access logs

### Backup Strategy

```bash
# Manual backup
mysqldump -u root -p kira_clinic > backup_$(date +%Y%m%d).sql

# Automated backup (cron job)
0 2 * * * mysqldump -u root -p$PASSWORD kira_clinic > /backups/kira_$(date +\%Y\%m\%d).sql
```

---

## Support

For deployment issues:
1. Check the backend and dashboard README files
2. Review deployment service documentation
3. Check application logs
4. Verify environment variables
5. Test with sample data

---

Deployment complete! Your KIRA Clinic backend is now live! 🚀
