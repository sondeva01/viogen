# Suite VioGen PWA - Deployment Instructions

## Prerequisites

### Required for PWA Functionality:
- ✅ **HTTPS Server** (PWAs require secure connection)
- ✅ **Web Server** (Apache, Nginx, or cloud hosting)
- ✅ **PHP Support** (for authentication API)
- ✅ **Domain/Subdomain** with SSL certificate

## Deployment Options

### Option 1: Apache/Nginx Server (Recommended)

#### 1. **Upload Files**
```bash
# Upload entire pwa_viogen folder to your web server
scp -r pwa_viogen/ user@yourserver.com:/var/www/html/suite-viogen/
```

#### 2. **Configure Apache (.htaccess)**
Create `.htaccess` in root folder:
```apache
# PWA Service Worker
<Files "sw.js">
    Header set Service-Worker-Allowed "/"
    Header set Cache-Control "no-cache"
</Files>

# HTTPS Redirect
RewriteEngine On
RewriteCond %{HTTPS} off
RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]

# Cache Control for PWA assets
<FilesMatch "\.(js|css|png|jpg|jpeg|gif|ico|svg)$">
    ExpiresActive On
    ExpiresDefault "access plus 1 month"
</FilesMatch>

<FilesMatch "manifest\.json$">
    Header set Cache-Control "no-cache"
</FilesMatch>

# Security Headers
Header always set X-Content-Type-Options nosniff
Header always set X-Frame-Options DENY
Header always set X-XSS-Protection "1; mode=block"
Header always set Strict-Transport-Security "max-age=31536000; includeSubDomains"
```

#### 3. **Configure Nginx**
Add to your Nginx config:
```nginx
server {
    listen 443 ssl;
    server_name your-domain.com;
    
    ssl_certificate /path/to/certificate.crt;
    ssl_certificate_key /path/to/private.key;
    
    root /var/www/html/suite-viogen;
    index index.html;
    
    # PWA Service Worker
    location = /sw.js {
        add_header Cache-Control "no-cache";
        add_header Service-Worker-Allowed "/";
    }
    
    # Cache static assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1M;
        add_header Cache-Control "public, immutable";
    }
    
    # No cache for manifest
    location = /manifest.json {
        add_header Cache-Control "no-cache";
    }
    
    # Security headers
    add_header X-Content-Type-Options nosniff;
    add_header X-Frame-Options DENY;
    add_header X-XSS-Protection "1; mode=block";
}
```

### Option 2: Cloud Hosting Platforms

#### **Netlify** (Easy deployment)
1. Create account at [netlify.com](https://netlify.com)
2. Drag & drop `pwa_viogen` folder to Netlify
3. Configure custom domain with HTTPS
4. Add redirects file `_redirects`:
```
/api/* /api/index.php 200
/* /index.html 200
```

#### **Vercel** 
1. Install Vercel CLI: `npm i -g vercel`
2. In `pwa_viogen` folder: `vercel --prod`
3. Configure domain and HTTPS automatically handled

#### **Firebase Hosting**
1. Install Firebase CLI: `npm i -g firebase-tools`
2. In `pwa_viogen` folder: `firebase init hosting`
3. Configure `firebase.json`:
```json
{
  "hosting": {
    "public": ".",
    "ignore": ["firebase.json", "**/.*", "**/node_modules/**"],
    "rewrites": [
      {
        "source": "/api/**",
        "function": "api"
      },
      {
        "source": "**",
        "destination": "/index.html"
      }
    ],
    "headers": [
      {
        "source": "/sw.js",
        "headers": [
          {
            "key": "Cache-Control",
            "value": "no-cache"
          }
        ]
      }
    ]
  }
}
```

### Option 3: Traditional Web Hosting

#### **cPanel/Shared Hosting**
1. Access cPanel File Manager
2. Upload files to `public_html` folder
3. Ensure HTTPS is enabled
4. Create `.htaccess` file (see Apache config above)

## Pre-Deployment Checklist

### 1. **Create PWA Icons**
Generate all required icon sizes in `icons/` folder:
```
icons/
├── favicon.ico
├── icon-16x16.png
├── icon-32x32.png
├── icon-72x72.png
├── icon-96x96.png
├── icon-128x128.png
├── icon-144x144.png
├── icon-152x152.png
├── icon-192x192.png
├── icon-384x384.png
└── icon-512x512.png
```

**Tools for icon generation:**
- [Favicon.io](https://favicon.io/)
- [PWA Icon Generator](https://www.pwabuilder.com/)
- [RealFaviconGenerator](https://realfavicongenerator.net/)

### 2. **Update Configuration**
Edit `manifest.json` with your domain:
```json
{
  "start_url": "https://your-domain.com/",
  "scope": "https://your-domain.com/"
}
```

### 3. **Configure PHP Backend**
Ensure `api/secure-auth.php` is properly configured:
- Database connection
- Authentication credentials
- CORS headers if needed

### 4. **Test Service Worker Paths**
Update `sw.js` if deploying to subdirectory:
```javascript
// If deploying to subdirectory like /suite-viogen/
const CACHE_NAME = 'suite-viogen-v1';
const urlsToCache = [
  '/suite-viogen/',
  '/suite-viogen/index.html',
  // ... other paths
];
```

## Post-Deployment Testing

### 1. **PWA Functionality Test**
- Open Chrome DevTools → Application tab
- Check "Service Workers" registration
- Test "Manifest" configuration
- Verify "Storage" shows cached resources

### 2. **Install Prompt Test**
- Visit site on mobile device
- Look for "Add to Home Screen" prompt
- Test app installation and offline functionality

### 3. **Performance Test**
- Use Lighthouse audit in Chrome DevTools
- Aim for PWA score of 90+ points
- Test on various devices and network conditions

### 4. **Security Test**
- Verify HTTPS is working
- Check security headers
- Test authentication flow

## Domain Configuration

### SSL Certificate Setup
```bash
# Using Let's Encrypt (free SSL)
sudo certbot --apache -d your-domain.com
# or for Nginx
sudo certbot --nginx -d your-domain.com
```

### DNS Configuration
Point your domain to your server:
```
Type: A
Name: @
Value: YOUR_SERVER_IP
TTL: 300

Type: CNAME  
Name: www
Value: your-domain.com
TTL: 300
```

## Maintenance

### Regular Updates
- Monitor service worker cache versions
- Update PWA manifest when adding features
- Keep security headers up to date
- Regular backups of user data

### Performance Monitoring
- Monitor Core Web Vitals
- Check PWA installation rates
- Track offline usage patterns

## Troubleshooting

### Common Issues:
1. **Service Worker not registering**: Check HTTPS and correct paths
2. **Install prompt not showing**: Verify manifest.json and HTTPS
3. **Icons not displaying**: Check file paths and sizes
4. **Authentication failing**: Verify API endpoints and CORS headers

### Debug Commands:
```bash
# Check service worker registration
console.log(navigator.serviceWorker.controller);

# Check PWA installation criteria
chrome://flags/#bypass-app-banner-engagement-checks
```

## Support

For deployment issues:
- Check browser console for errors
- Validate manifest.json at [Web App Manifest Validator](https://manifest-validator.appspot.com/)
- Test PWA features with Chrome DevTools
- Review server logs for API errors

---
*Deploy with confidence! 🚀*