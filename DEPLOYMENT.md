# SkyBoard Live Deployment Guide

This guide covers deployment options for SkyBoard Live, a React-based flight display application.

## Prerequisites

Before deploying, ensure you have:
- Node.js 18+ installed locally for building
- A GitHub repository (for some deployment methods)
- Optional: Aviationstack API key for live data
- A hosting platform account

## Build Process

### Local Build

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables** (optional)
   ```bash
   # Create .env.local for API configuration
   echo "GEMINI_API_KEY=your-key-if-needed" > .env.local
   ```

3. **Build for production**
   ```bash
   npm run build
   ```

4. **Preview build locally**
   ```bash
   npm run preview
   ```

This creates a `dist/` directory with production-ready static files.

## Deployment Options

### Option 1: Vercel (Recommended)

Vercel offers the fastest deployment with automatic HTTPS, CDN, and preview deployments.

1. **Install Vercel CLI** (optional)
   ```bash
   npm install -g vercel
   ```

2. **Deploy**
   ```bash
   # From project root
   vercel

   # Or if using CLI for the first time:
   vercel login
   vercel --prod
   ```

3. **Configure domain** (optional)
   - Go to Vercel dashboard → Project → Domains
   - Add your custom domain

**Advantages:**
- ✅ Git integration for automatic deployments
- ✅ Global CDN with instant cache invalidation
- ✅ Environment variable management
- ✅ Preview deployments for PRs
- ✅ HTTPS by default

### Option 2: Netlify

Netlify provides drag-and-drop deployment and excellent React support.

1. **Deploy via Git**
   ```bash
   # Push to GitHub first, then:
   # Go to Netlify → New site from Git → Connect GitHub repo
   ```

2. **Manual deploy via CLI**
   ```bash
   npm install -g netlify-cli
   netlify deploy --prod --dir=dist
   ```

3. **Configure redirects** (if needed)
   ```toml
   # _redirects file in public/ directory
   /*    /index.html   200
   ```

**Advantages:**
- ✅ Form handling built-in
- ✅ Automatic HTTPS
- ✅ Function deployment for APIs
- ✅ Generous free tier

### Option 3: GitHub Pages

Free hosting directly from your GitHub repository.

1. **Install gh-pages package**
   ```bash
   npm install --save-dev gh-pages
   ```

2. **Add deployment script to package.json**
   ```json
   {
     "scripts": {
       "predeploy": "npm run build",
       "deploy": "gh-pages -d dist"
     }
   }
   ```

3. **Deploy**
   ```bash
   npm run deploy
   ```

4. **Configure GitHub Pages**
   - Go to repository Settings → Pages
   - Select "Deploy from a branch"
   - Choose "gh-pages" branch

**Advantages:**
- ✅ Completely free
- ✅ Version control integration
- ✅ No vendor lock-in

### Option 4: AWS S3 + CloudFront

Scalable cloud deployment for high-traffic applications.

1. **Configure AWS CLI**
   ```bash
   aws configure
   ```

2. **Create S3 bucket**
   ```bash
   aws s3 mb s3://your-skyboard-live-bucket --region us-east-1
   ```

3. **Enable static website hosting**
   ```bash
   aws s3 website s3://your-skyboard-live-bucket --index-document index.html --error-document index.html
   ```

4. **Deploy build files**
   ```bash
   aws s3 cp dist/ s3://your-skyboard-live-bucket --recursive --cache-control max-age=31536000,public
   ```

5. **Set up CloudFront distribution** (recommended for performance)
   - Create distribution pointing to S3 bucket
   - Configure SSL certificate
   - Enable gzip compression

**Advantages:**
- ✅ Extremely scalable
- ✅ Global CDN through CloudFront
- ✅ Pay-per-use pricing
- ✅ Highly customizable

### Option 5: Surge

Simple static site deployment with custom domains.

1. **Install Surge**
   ```bash
   npm install -g surge
   ```

2. **Build and deploy**
   ```bash
   npm run build
   surge dist/

   # Follow prompts to create account and choose domain
   ```

**Advantages:**
- ✅ One-command deployment
- ✅ Custom domain support
- ✅ SSL certificates included

## Environment Configuration

### Production Environment Variables

Create environment files for different stages:

`.env.production`
```bash
# If you want to keep API key server-side in production
VITE_AVIATIONSTACK_API_KEY=your-production-key
GEMINI_API_KEY=your-gemini-key-if-using-ai-features
```

`.env.development`
```bash
VITE_AVIATIONSTACK_API_KEY=demo-key-for-dev
```

### Platform-Specific Environment Setup

#### Vercel
- Add environment variables in Vercel dashboard
- Or use `vercel env add` command

#### Netlify
- Set environment variables in Netlify dashboard (Site settings → Environment variables)
- Or use `.env` file in repository root (for private repos)

#### AWS/GCP
- Use platform-specific secret management
- Or store in build-time environment variables

## Custom Domain Setup

### Vercel
1. Go to Project Settings → Domains
2. Add your domain
3. Configure DNS records as instructed

### Netlify
1. Go to Site Settings → Domain management
2. Add custom domain
3. Update DNS records

### GitHub Pages
1. Go to Repository Settings → Pages
2. Enter custom domain
3. Configure DNS CNAME record

## Performance Optimization

### Build Optimizations

The app includes several optimizations by default:

- **Code splitting** - Automatic route-based splitting
- **Asset optimization** - Vite optimizes images and fonts
- **CSS minification** - PostCSS processing
- **JavaScript minification** - Terser compression

### Runtime Optimizations

1. **CDN Usage**: Leverage hosting platform CDN
2. **Caching Headers**: Set appropriate cache-control headers
3. **Compression**: Enable gzip/brotli compression

### Monitoring Performance

Use platform tools to monitor:
- Load times
- Bundle size
- API response times
- Error rates

## Security Considerations

### API Key Protection

**Never commit API keys to version control!**

For production deployments:

1. **Server-side environment variables**
2. **Build-time variable injection**
3. **Proxy through own backend** (recommended for maximum security)

### Content Security Policy

Add CSP headers for enhanced security:

```javascript
// Example for hosting platforms that support headers:
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'
```

### HTTPS Enforcement

All recommended hosting platforms provide HTTPS by default. Ensure:
- HTTPS redirects enabled
- HSTS headers set
- SSL certificates valid

## Backup and Rollback

### Git-Based Deployment

Most platforms support rollbacks:
- **Vercel**: View deployments, click "Rollback"
- **Netlify**: Deploy notifications with rollback option
- **Manual**: Keep multiple versions in Git branches

### Data Considerations

Since this is a front-end app, backups usually involve:
- Configuration snapshots
- API key rotation
- DNS and domain backups

## Troubleshooting

### Common Issues

1. **Blank page after deployment**
   - Check if build succeeded
   - Verify asset paths in `index.html`
   - Confirm all files uploaded correctly

2. **API not working**
   - Environment variables not set
   - CORS issues with proxy APIs
   - API key invalid/expired

3. **Performance issues**
   - Enable compression
   - Check bundle size
   - Optimize images

4. **HTTPS not working**
   - Platform certificate issues
   - DNS propagation delay
   - Custom domain configuration

### Logs and Debugging

Access logs depending on platform:
- **Vercel**: Dashboard → Function logs
- **Netlify**: Site settings → Functions
- **Manual**: Add error tracking service

## Cost Comparison

| Platform | Free Tier | Paid Plans | Notes |
|----------|-----------|------------|--------|
| Vercel | 100GB bandwidth/month | $20+/month | Excellent performance |
| Netlify | 100GB bandwidth/month | $19+/month | Great developer experience |
| GitHub Pages | Unlimited | N/A | Limited to static sites |
| AWS S3 | 5GB free | Pay-per-use | Scalable enterprise option |
| Surge | Unlimited single site | $30+/month for domains | Simple deployment |

## Maintenance

### Update Strategy

1. **Monitor dependencies**: Use `npm audit` regularly
2. **Update packages**: Regular security updates
3. **Test deployments**: Use preview deployments
4. **Version control**: Tag releases in Git

### Monitoring

Set up monitoring for:
- Uptime monitoring (e.g., UptimeRobot)
- Error tracking (e.g., Sentry)
- Performance monitoring (e.g., Lighthouse CI)

This deployment guide ensures SkyBoard Live can be deployed reliably across various hosting platforms with optimal performance and security.
