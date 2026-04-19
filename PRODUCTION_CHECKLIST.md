# HR Workflow Designer - Production Deployment Checklist

## Pre-Deployment Verification

### Code Quality
- [ ] All TypeScript errors resolved (`pnpm check`)
- [ ] All tests passing (`pnpm test`)
- [ ] Code formatted with Prettier (`pnpm format`)
- [ ] ESLint issues resolved
- [ ] No console.log statements in production code
- [ ] No hardcoded secrets or API keys

### Security
- [ ] All environment variables set correctly
- [ ] JWT_SECRET is strong (min 32 characters)
- [ ] Database credentials secured
- [ ] API keys rotated
- [ ] CORS headers configured
- [ ] Rate limiting enabled
- [ ] Input validation on all endpoints
- [ ] SQL injection prevention verified
- [ ] XSS protection enabled
- [ ] CSRF tokens implemented

### Performance
- [ ] Frontend bundle size optimized
- [ ] Database queries optimized
- [ ] Caching strategy implemented
- [ ] CDN configured for static assets
- [ ] Images optimized
- [ ] Lazy loading implemented
- [ ] Code splitting enabled
- [ ] Load testing completed

### Database
- [ ] Database backups configured
- [ ] Migration scripts tested
- [ ] Database indexes created
- [ ] Connection pooling configured
- [ ] Monitoring and alerts set up
- [ ] Disaster recovery plan documented

### Infrastructure
- [ ] Server provisioned and secured
- [ ] SSL/TLS certificates installed
- [ ] Firewall rules configured
- [ ] Load balancer configured (if needed)
- [ ] Auto-scaling configured (if needed)
- [ ] Monitoring and logging set up
- [ ] Error tracking (Sentry) configured
- [ ] Analytics configured

### API & Backend
- [ ] All endpoints tested
- [ ] Error handling comprehensive
- [ ] Logging configured
- [ ] API documentation complete
- [ ] Rate limiting configured
- [ ] Authentication working
- [ ] Authorization verified
- [ ] File upload limits set
- [ ] Timeout values configured

### Frontend
- [ ] All pages tested
- [ ] Responsive design verified
- [ ] Cross-browser testing done
- [ ] Accessibility (WCAG 2.1 AA) verified
- [ ] Loading states working
- [ ] Error messages clear
- [ ] Form validation working
- [ ] Mobile experience tested

### Documentation
- [ ] README updated
- [ ] API documentation complete
- [ ] Deployment guide written
- [ ] Troubleshooting guide written
- [ ] Architecture diagrams created
- [ ] Runbook created for operations
- [ ] Change log updated

---

## Environment Configuration

### Production Environment Variables

```env
# Application
NODE_ENV=production
VITE_APP_TITLE=HR Workflow Designer
VITE_APP_LOGO=https://your-cdn.com/logo.png

# Database
DATABASE_URL=mysql://prod_user:strong_password@prod-db.example.com:3306/hr_workflow_designer

# JWT & Security
JWT_SECRET=your-very-long-random-secret-min-32-characters-production-only
VITE_APP_ID=production-app-id

# OAuth (Manus)
OAUTH_SERVER_URL=https://oauth.manus.im
VITE_OAUTH_PORTAL_URL=https://login.manus.im
OWNER_OPEN_ID=production-owner-id
OWNER_NAME=Production Owner

# Forge API
BUILT_IN_FORGE_API_URL=https://forge.manus.im
BUILT_IN_FORGE_API_KEY=production-forge-key
VITE_FRONTEND_FORGE_API_KEY=production-frontend-key
VITE_FRONTEND_FORGE_API_URL=https://forge.manus.im

# Analytics
VITE_ANALYTICS_ENDPOINT=https://analytics.manus.im
VITE_ANALYTICS_WEBSITE_ID=production-website-id

# Error Tracking
SENTRY_DSN=your-sentry-dsn-url
```

---

## Deployment Steps

### 1. Pre-Deployment

```bash
# Pull latest code
git checkout main
git pull origin main

# Install dependencies
pnpm install

# Run tests
pnpm test

# Build application
pnpm build

# Check build output
ls -lah dist/
```

### 2. Database Migration

```bash
# Backup current database
mysqldump -u user -p database_name > backup_$(date +%Y%m%d_%H%M%S).sql

# Apply migrations
pnpm db:push

# Verify migrations
pnpm db:studio
```

### 3. Deploy Backend

```bash
# Stop current server
systemctl stop hr-workflow-designer

# Copy new build
cp -r dist/* /var/www/hr-workflow-designer/

# Set permissions
chown -R app:app /var/www/hr-workflow-designer/

# Start server
systemctl start hr-workflow-designer

# Check status
systemctl status hr-workflow-designer
```

### 4. Verify Deployment

```bash
# Check API health
curl https://your-domain.com/api/health

# Check frontend
curl https://your-domain.com/

# Monitor logs
tail -f /var/log/hr-workflow-designer/app.log
```

### 5. Post-Deployment

- [ ] Smoke test all major features
- [ ] Check error tracking (Sentry)
- [ ] Verify analytics data
- [ ] Monitor server metrics
- [ ] Check database performance
- [ ] Notify stakeholders

---

## Rollback Procedure

If deployment fails:

```bash
# Stop current server
systemctl stop hr-workflow-designer

# Restore previous version
git checkout previous-tag
pnpm build
cp -r dist/* /var/www/hr-workflow-designer/

# Restart server
systemctl start hr-workflow-designer

# Verify
curl https://your-domain.com/api/health
```

---

## Monitoring & Maintenance

### Daily Tasks
- [ ] Check error tracking dashboard
- [ ] Review server metrics
- [ ] Check database performance
- [ ] Monitor API response times

### Weekly Tasks
- [ ] Review security logs
- [ ] Check backup status
- [ ] Review user feedback
- [ ] Update dependencies (if needed)

### Monthly Tasks
- [ ] Security audit
- [ ] Performance review
- [ ] Database optimization
- [ ] Capacity planning

### Quarterly Tasks
- [ ] Full security audit
- [ ] Disaster recovery drill
- [ ] Architecture review
- [ ] Dependency updates

---

## Incident Response

### API Down
1. Check server status
2. Check database connection
3. Review error logs
4. Restart services if needed
5. Notify stakeholders
6. Post-incident review

### Database Issues
1. Check disk space
2. Check connections
3. Review slow queries
4. Optimize if needed
5. Consider scaling

### Security Incident
1. Isolate affected systems
2. Preserve logs
3. Notify security team
4. Begin investigation
5. Implement fixes
6. Post-incident review

---

## Performance Targets

| Metric | Target | Alert Threshold |
|--------|--------|-----------------|
| API Response Time | < 200ms | > 500ms |
| Frontend Load Time | < 2s | > 5s |
| Database Query Time | < 100ms | > 300ms |
| Error Rate | < 0.1% | > 1% |
| Uptime | 99.9% | < 99.5% |
| CPU Usage | < 70% | > 85% |
| Memory Usage | < 70% | > 85% |
| Disk Usage | < 70% | > 85% |

---

## Backup & Recovery

### Daily Backups
```bash
# Automated backup script
0 2 * * * /usr/local/bin/backup-hr-workflow.sh
```

### Backup Verification
```bash
# Test restore
mysqldump -u user -p database_name | mysql -u user -p test_database
```

### Recovery Procedure
1. Stop application
2. Restore database from backup
3. Verify data integrity
4. Restart application
5. Verify functionality

---

## Scaling Considerations

### Horizontal Scaling
- [ ] Load balancer configured
- [ ] Session storage (Redis) configured
- [ ] Database read replicas set up
- [ ] File storage (S3) configured
- [ ] CDN configured

### Vertical Scaling
- [ ] CPU upgrade path identified
- [ ] Memory upgrade path identified
- [ ] Storage upgrade path identified
- [ ] Database upgrade path identified

---

## Compliance & Security

### Data Protection
- [ ] GDPR compliance verified
- [ ] Data encryption at rest
- [ ] Data encryption in transit
- [ ] Data retention policy implemented
- [ ] Data deletion policy implemented

### Access Control
- [ ] Role-based access control (RBAC)
- [ ] Multi-factor authentication (MFA)
- [ ] API key rotation schedule
- [ ] Password policy enforced
- [ ] Session timeout configured

### Audit & Logging
- [ ] All actions logged
- [ ] Logs retained for 90 days
- [ ] Audit trails immutable
- [ ] Log analysis tools configured
- [ ] Alerts configured

---

## Post-Deployment Sign-Off

- [ ] Project Lead: _________________ Date: _______
- [ ] DevOps Engineer: ______________ Date: _______
- [ ] Security Officer: _____________ Date: _______
- [ ] Product Manager: ______________ Date: _______

---

**Last Updated:** April 2026  
**Version:** 1.0  
**Next Review:** May 2026
