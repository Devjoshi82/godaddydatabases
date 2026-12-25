import type { Database } from 'sql.js';

export const ORIGINAL_CATEGORY_MAP: Record<string, string> = {
  'domain-registration': 'Domain & Hosting',
  'web-hosting': 'Domain & Hosting',
  'database-hosting': 'Database & Cloud',
  'cloud-storage': 'Database & Cloud',
  'ssl-security': 'Security',
  'admin-dashboard': 'Website Development',
  'api-integration': 'Integrations',
  authentication: 'Security',
  'backup-recovery': 'Maintenance',
  deployment: 'Maintenance',
};

export const EXTRA_20_SERVICES = [
  {
    slug: 'custom-website-development',
    name: 'Custom Website Development',
    category: 'Website Development',
    short_desc: 'Bespoke responsive websites engineered with clean semantic markup and fast page loads.',
    overview:
      'Design and build a custom business website tailored to your content structure, brand typography, and conversion goals.',
    what_it_does:
      'Delivers production-ready frontend and backend pages, contact forms, metadata, and responsive layouts across desktop and mobile.',
    billing_frequency: 'one-time',
    included: [
      'Custom responsive layout implementation',
      'Semantic HTML and accessibility baseline',
      'Contact form and metadata setup',
    ],
    excluded: [
      'Ongoing monthly content updates',
      'Paid stock photography licenses',
    ],
    faqs: [
      {
        q: 'Do I receive the source code?',
        a: 'Yes. All custom website builds are delivered with clean, maintainable source code.',
      },
    ],
    related: ['web-hosting', 'domain-registration', 'deployment'],
    packages: [
      {
        tier_name: 'Basic',
        price_inr: 8500,
        billing_frequency: 'one-time',
        features: ['Up to 5 custom pages', 'Mobile responsive layout', 'Contact enquiry form'],
      },
      {
        tier_name: 'Standard',
        price_inr: 18000,
        billing_frequency: 'one-time',
        features: ['Up to 12 custom pages', 'CMS-backed content sections', 'On-page SEO structure'],
      },
      {
        tier_name: 'Premium',
        price_inr: 35000,
        billing_frequency: 'one-time',
        features: [
          'Full web application with database integration',
          'Custom interactive workflows',
          'Performance audit and deployment',
        ],
      },
    ],
  },
  {
    slug: 'ecommerce-website-development',
    name: 'E-commerce Website Development',
    category: 'Website Development',
    short_desc: 'Online storefronts with product catalogs, shopping carts, and order tracking.',
    overview:
      'Launch a structured online store with product variants, inventory management, cart persistence, and checkout workflows.',
    what_it_does:
      'Implements product listings, category filters, shopping cart state, order records, and invoice generation.',
    billing_frequency: 'one-time',
    included: [
      'Product catalog and category filtering',
      'Shopping cart and checkout flow',
      'Order management table',
    ],
    excluded: [
      'Merchant bank onboarding fees',
      'Product photography and copywriting',
    ],
    faqs: [
      {
        q: 'Can I manage products myself?',
        a: 'Yes. Standard and Premium tiers include an admin product and order management panel.',
      },
    ],
    related: ['payment-gateway-integration', 'ssl-security', 'database-hosting'],
    packages: [
      {
        tier_name: 'Basic',
        price_inr: 12000,
        billing_frequency: 'one-time',
        features: ['Up to 25 products', 'Shopping cart & checkout', 'Order email summary'],
      },
      {
        tier_name: 'Standard',
        price_inr: 24000,
        billing_frequency: 'one-time',
        features: [
          'Up to 250 products with variants',
          'Customer accounts & order history',
          'Discount code engine',
        ],
      },
      {
        tier_name: 'Premium',
        price_inr: 45000,
        billing_frequency: 'one-time',
        features: [
          'Full catalog & inventory dashboard',
          'PDF invoice generation',
          'Payment & shipping webhook integration',
        ],
      },
    ],
  },
  {
    slug: 'website-redesign-ui-ux',
    name: 'Website Redesign & UI/UX',
    category: 'Website Development',
    short_desc: 'Editorial interface overhaul improving typography, navigation clarity, and usability.',
    overview:
      'Modernize an existing website with a clear visual hierarchy, consistent spacing system, and responsive mobile layouts.',
    what_it_does:
      'Audits existing pages, restructures navigation, refines typography and contrast, and ships updated responsive templates.',
    billing_frequency: 'one-time',
    included: [
      'UX audit of existing user journeys',
      'Typography and layout system',
      'Responsive component implementation',
    ],
    excluded: ['Backend database re-architecture', 'Print branding materials'],
    faqs: [
      {
        q: 'Will my existing URLs stay intact?',
        a: 'Yes. We preserve existing routes or configure clean redirects.',
      },
    ],
    related: ['custom-website-development', 'landing-page-development'],
    packages: [
      {
        tier_name: 'Basic',
        price_inr: 6500,
        billing_frequency: 'one-time',
        features: ['Homepage & navigation redesign', 'Typography & spacing refresh', 'Mobile cleanup'],
      },
      {
        tier_name: 'Standard',
        price_inr: 14000,
        billing_frequency: 'one-time',
        features: [
          'Up to 8 key templates redesigned',
          'WCAG contrast & accessibility pass',
          'Interactive component library',
        ],
      },
      {
        tier_name: 'Premium',
        price_inr: 26000,
        billing_frequency: 'one-time',
        features: [
          'Complete site-wide design system',
          'Checkout & dashboard UX overhaul',
          'Usability testing checklist',
        ],
      },
    ],
  },
  {
    slug: 'landing-page-development',
    name: 'Landing Page Development',
    category: 'Website Development',
    short_desc: 'Focused product and campaign pages built for speed, clarity, and lead capture.',
    overview:
      'Create high-clarity landing pages for product launches, service offerings, or technical announcements.',
    what_it_does:
      'Builds a fast-loading single or multi-section landing page with structured lead capture and analytics hooks.',
    billing_frequency: 'one-time',
    included: [
      'Responsive section layout',
      'Lead capture or enquiry form',
      'Fast asset optimization',
    ],
    excluded: ['Paid ad campaign management', 'Ongoing A/B testing'],
    faqs: [
      {
        q: 'How fast can a landing page be deployed?',
        a: 'Typically within 3–5 business days after content sign-off.',
      },
    ],
    related: ['custom-website-development', 'domain-registration'],
    packages: [
      {
        tier_name: 'Basic',
        price_inr: 3500,
        billing_frequency: 'one-time',
        features: ['1 focused landing page', 'Enquiry form', 'Mobile responsive'],
      },
      {
        tier_name: 'Standard',
        price_inr: 6500,
        billing_frequency: 'one-time',
        features: ['Up to 3 campaign pages', 'CRM webhook lead routing', 'Custom interactive sections'],
      },
      {
        tier_name: 'Premium',
        price_inr: 11000,
        billing_frequency: 'one-time',
        features: [
          'Up to 5 landing pages + A/B variants',
          'Conversion event tracking',
          'CDN edge caching setup',
        ],
      },
    ],
  },
  {
    slug: 'progressive-web-app-development',
    name: 'Progressive Web App Development',
    category: 'Website Development',
    short_desc: 'Installable web applications with offline caching and app-like responsiveness.',
    overview:
      'Turn your web application into an installable Progressive Web App with service workers and manifest configuration.',
    what_it_does:
      'Configures web app manifests, service worker asset caching, offline fallback views, and responsive shell navigation.',
    billing_frequency: 'one-time',
    included: [
      'Web App Manifest & icon set',
      'Service worker caching strategy',
      'Offline fallback page',
    ],
    excluded: ['Apple App Store / Google Play listing fees', 'Native iOS/Android Swift/Kotlin code'],
    faqs: [
      {
        q: 'Does a PWA require HTTPS?',
        a: 'Yes. Service workers require TLS/HTTPS, which pairs with our SSL & Security service.',
      },
    ],
    related: ['ssl-security', 'deployment'],
    packages: [
      {
        tier_name: 'Basic',
        price_inr: 7500,
        billing_frequency: 'one-time',
        features: ['Web manifest & install prompt', 'Static asset caching', 'Offline fallback screen'],
      },
      {
        tier_name: 'Standard',
        price_inr: 15000,
        billing_frequency: 'one-time',
        features: [
          'API response caching strategies',
          'Background sync queue',
          'Lighthouse PWA audit pass',
        ],
      },
      {
        tier_name: 'Premium',
        price_inr: 28000,
        billing_frequency: 'one-time',
        features: [
          'Full offline-first data persistence',
          'Web Push notification setup',
          'Automated cache versioning',
        ],
      },
    ],
  },
  {
    slug: 'vps-server-setup-management',
    name: 'VPS Server Setup & Management',
    category: 'Domain & Hosting',
    short_desc: 'Dedicated virtual private server provisioning, hardening, and monthly patching.',
    overview:
      'Run workloads on an isolated Virtual Private Server with root-level configuration, firewall rules, and ongoing OS updates.',
    what_it_does:
      'Provisions Linux VPS instances, configures SSH key access, reverse proxies (Nginx/Caddy), and applies monthly security patches.',
    billing_frequency: 'monthly',
    included: [
      'Linux OS provisioning & SSH hardening',
      'Nginx/Caddy reverse proxy setup',
      'Monthly OS package updates',
    ],
    excluded: ['Custom kernel compilation', 'Third-party Windows Server licensing'],
    faqs: [
      {
        q: 'Is this billed monthly?',
        a: 'Yes. VPS Server Setup & Management is a recurring monthly service.',
      },
    ],
    related: ['web-hosting', 'server-monitoring-maintenance'],
    packages: [
      {
        tier_name: 'Basic',
        price_inr: 1200,
        billing_frequency: 'monthly',
        features: ['2 vCPU / 2 GB RAM VPS', '40 GB NVMe disk', 'Monthly security patching'],
      },
      {
        tier_name: 'Standard',
        price_inr: 2400,
        billing_frequency: 'monthly',
        features: ['4 vCPU / 4 GB RAM VPS', '80 GB NVMe disk', 'Automated firewall & log rotation'],
      },
      {
        tier_name: 'Premium',
        price_inr: 4800,
        billing_frequency: 'monthly',
        features: [
          '8 vCPU / 16 GB RAM VPS',
          '200 GB NVMe disk',
          'Dedicated staging slot & priority response',
        ],
      },
    ],
  },
  {
    slug: 'cloud-server-migration',
    name: 'Cloud Server Migration',
    category: 'Database & Cloud',
    short_desc: 'Structured transfer of websites, files, and environment configs between servers.',
    overview:
      'Move your existing web applications and server workloads to new infrastructure with minimal downtime.',
    what_it_does:
      'Audits source environment dependencies, transfers application files, replicates environment variables, and verifies DNS cutover.',
    billing_frequency: 'one-time',
    included: [
      'Pre-migration dependency checklist',
      'File & environment transfer',
      'Post-cutover smoke verification',
    ],
    excluded: ['Rewriting legacy PHP/Python codebases', 'Third-party registrar account recovery'],
    faqs: [
      {
        q: 'Will my site go offline during migration?',
        a: 'We stage the new server first and lower DNS TTL beforehand to keep cutover brief.',
      },
    ],
    related: ['web-hosting', 'database-migration', 'dns-management-configuration'],
    packages: [
      {
        tier_name: 'Basic',
        price_inr: 2500,
        billing_frequency: 'one-time',
        features: ['1 website or static app', 'Up to 10 GB file transfer', 'DNS cutover checklist'],
      },
      {
        tier_name: 'Standard',
        price_inr: 5500,
        billing_frequency: 'one-time',
        features: [
          'Up to 3 apps + database transfer',
          'Up to 50 GB data transfer',
          'SSL & reverse proxy verification',
        ],
      },
      {
        tier_name: 'Premium',
        price_inr: 11000,
        billing_frequency: 'one-time',
        features: [
          'Multi-server cluster migration',
          'Up to 250 GB data transfer',
          'Zero-downtime parallel verification',
        ],
      },
    ],
  },
  {
    slug: 'cdn-configuration',
    name: 'CDN Configuration',
    category: 'Domain & Hosting',
    short_desc: 'Edge caching, static asset compression, and origin shield rules.',
    overview:
      'Reduce origin server load and serve static assets from edge locations with proper cache-control headers.',
    what_it_does:
      'Configures CDN DNS proxying, Brotli/Gzip compression, cache-invalidation rules, and origin protection.',
    billing_frequency: 'one-time',
    included: [
      'CDN DNS & SSL edge setup',
      'Cache-Control header rules',
      'Origin IP protection',
    ],
    excluded: ['Enterprise multi-terabyte video streaming plans'],
    faqs: [
      {
        q: 'Does CDN configuration break dynamic API routes?',
        a: 'No. We explicitly bypass caching for authenticated and API endpoints.',
      },
    ],
    related: ['web-hosting', 'ssl-security'],
    packages: [
      {
        tier_name: 'Basic',
        price_inr: 900,
        billing_frequency: 'one-time',
        features: ['1 domain edge caching', 'Gzip/Brotli compression', 'Static asset rules'],
      },
      {
        tier_name: 'Standard',
        price_inr: 2000,
        billing_frequency: 'one-time',
        features: [
          'Up to 3 domains',
          'API cache-bypass rules',
          'Image format negotiation',
        ],
      },
      {
        tier_name: 'Premium',
        price_inr: 4000,
        billing_frequency: 'one-time',
        features: [
          'Custom edge worker routing',
          'Geo-routing & origin failover',
          'Cache purge webhook automation',
        ],
      },
    ],
  },
  {
    slug: 'dns-management-configuration',
    name: 'DNS Management & Configuration',
    category: 'Domain & Hosting',
    short_desc: 'Managed DNS zones, SPF/DKIM/DMARC email records, and annual monitoring.',
    overview:
      'Keep your domain routing reliable with properly structured DNS records and email authentication.',
    what_it_does:
      'Configures A, AAAA, CNAME, MX, TXT, SPF, DKIM, and DMARC records and monitors propagation.',
    billing_frequency: 'annual',
    included: [
      'Full DNS zone audit & cleanup',
      'SPF, DKIM, and DMARC setup',
      'Annual record change support',
    ],
    excluded: ['Domain registration renewal fees'],
    faqs: [
      {
        q: 'Why do I need SPF and DKIM?',
        a: 'They prevent spoofing and improve deliverability for transactional emails.',
      },
    ],
    related: ['domain-registration', 'email-server-configuration'],
    packages: [
      {
        tier_name: 'Basic',
        price_inr: 600,
        billing_frequency: 'annual',
        features: ['1 domain DNS zone', 'Up to 20 records', 'SPF & MX setup'],
      },
      {
        tier_name: 'Standard',
        price_inr: 1200,
        billing_frequency: 'annual',
        features: ['Up to 3 domains', 'SPF, DKIM & DMARC enforcement', 'Subdomain delegation'],
      },
      {
        tier_name: 'Premium',
        price_inr: 2400,
        billing_frequency: 'annual',
        features: [
          'Up to 10 domains',
          'DNSSEC & health-checked failover',
          'Priority record propagation checks',
        ],
      },
    ],
  },
  {
    slug: 'server-monitoring-maintenance',
    name: 'Server Monitoring & Maintenance',
    category: 'Maintenance',
    short_desc: 'Continuous CPU, memory, disk, and HTTP endpoint health checks with monthly reports.',
    overview:
      'Detect server bottlenecks and service interruptions early with structured uptime and resource monitoring.',
    what_it_does:
      'Installs lightweight metric agents, sets alert thresholds for CPU/disk/RAM, and performs monthly maintenance.',
    billing_frequency: 'monthly',
    included: [
      'HTTP endpoint availability checks',
      'CPU, RAM, and disk threshold alerts',
      'Monthly maintenance summary',
    ],
    excluded: ['24/7 on-site hardware replacement'],
    faqs: [
      {
        q: 'How are alerts delivered?',
        a: 'Alerts are sent to your registered operations email or webhook endpoint.',
      },
    ],
    related: ['vps-server-setup-management', 'backup-recovery'],
    packages: [
      {
        tier_name: 'Basic',
        price_inr: 800,
        billing_frequency: 'monthly',
        features: ['1 server monitored', '5-minute HTTP check interval', 'Email alerts'],
      },
      {
        tier_name: 'Standard',
        price_inr: 1800,
        billing_frequency: 'monthly',
        features: [
          'Up to 3 servers monitored',
          '1-minute check interval + disk alerts',
          'Monthly OS patch window',
        ],
      },
      {
        tier_name: 'Premium',
        price_inr: 3600,
        billing_frequency: 'monthly',
        features: [
          'Up to 10 servers + database probes',
          '30-second check interval + Slack/webhook alerts',
          'Log aggregation & incident review',
        ],
      },
    ],
  },
  {
    slug: 'database-migration',
    name: 'Database Migration',
    category: 'Database & Cloud',
    short_desc: 'Schema conversion and verified data transfer across PostgreSQL, MySQL, and SQLite.',
    overview:
      'Move relational databases cleanly between hosts or engines while preserving constraints and row integrity.',
    what_it_does:
      'Exports schemas and datasets, resolves type differences, imports into the target instance, and verifies row counts.',
    billing_frequency: 'one-time',
    included: [
      'Schema export & compatibility check',
      'Encrypted dump & restore transfer',
      'Row-count and index verification',
    ],
    excluded: ['Rewriting application ORM queries'],
    faqs: [
      {
        q: 'Do you verify data after migration?',
        a: 'Yes. Table row counts and checksums are compared before cutover.',
      },
    ],
    related: ['database-hosting', 'cloud-server-migration'],
    packages: [
      {
        tier_name: 'Basic',
        price_inr: 2000,
        billing_frequency: 'one-time',
        features: ['Up to 2 GB database', 'Same-engine transfer', 'Row-count verification'],
      },
      {
        tier_name: 'Standard',
        price_inr: 4500,
        billing_frequency: 'one-time',
        features: [
          'Up to 20 GB database',
          'Cross-version upgrade & index rebuild',
          'Minimal-downtime cutover',
        ],
      },
      {
        tier_name: 'Premium',
        price_inr: 9500,
        billing_frequency: 'one-time',
        features: [
          'Up to 100 GB database',
          'Cross-engine schema conversion',
          'Dry-run staging rehearsal',
        ],
      },
    ],
  },
  {
    slug: 'database-backup-automation',
    name: 'Database Backup Automation',
    category: 'Database & Cloud',
    short_desc: 'Automated encrypted database dumps with off-site retention and restore scripts.',
    overview:
      'Eliminate manual database exports with scheduled, compressed, and encrypted snapshots.',
    what_it_does:
      'Configures cron/worker dump pipelines, encrypts archives, uploads to object storage, and prunes expired snapshots.',
    billing_frequency: 'one-time',
    included: [
      'Scheduled pg_dump / mysqldump / SQLite backup',
      'AES-256 archive encryption',
      'Retention rotation policy',
    ],
    excluded: ['Ongoing multi-terabyte cloud storage overage fees'],
    faqs: [
      {
        q: 'Are backups encrypted?',
        a: 'Yes, archives are encrypted before leaving the database host.',
      },
    ],
    related: ['database-hosting', 'backup-recovery', 'cloud-storage'],
    packages: [
      {
        tier_name: 'Basic',
        price_inr: 1100,
        billing_frequency: 'one-time',
        features: ['Daily dump script', '7-day local + bucket retention', 'Restore guide'],
      },
      {
        tier_name: 'Standard',
        price_inr: 2400,
        billing_frequency: 'one-time',
        features: [
          'Encrypted off-site S3 upload',
          '14-day retention + failure alert',
          '1 verified test restore',
        ],
      },
      {
        tier_name: 'Premium',
        price_inr: 4800,
        billing_frequency: 'one-time',
        features: [
          'WAL / binlog point-in-time archiving',
          '30-day multi-region retention',
          'Automated weekly restore test',
        ],
      },
    ],
  },
  {
    slug: 'database-performance-optimisation',
    name: 'Database Performance Optimisation',
    category: 'Database & Cloud',
    short_desc: 'Slow-query profiling, index tuning, and connection pool configuration.',
    overview:
      'Reduce query latency and database CPU spikes through targeted indexing and configuration tuning.',
    what_it_does:
      'Analyzes slow query logs, recommends composite indexes, tunes memory buffers, and configures connection pooling.',
    billing_frequency: 'one-time',
    included: [
      'Slow-query log analysis',
      'Index & schema tuning recommendations',
      'Connection pooling configuration',
    ],
    excluded: ['Full application backend rewrite'],
    faqs: [
      {
        q: 'Will indexing require downtime?',
        a: 'Indexes are created concurrently where supported by the engine.',
      },
    ],
    related: ['database-hosting', 'database-security-audit'],
    packages: [
      {
        tier_name: 'Basic',
        price_inr: 2200,
        billing_frequency: 'one-time',
        features: ['Top 10 slow queries profiled', 'Index recommendations', 'Memory parameter check'],
      },
      {
        tier_name: 'Standard',
        price_inr: 4800,
        billing_frequency: 'one-time',
        features: [
          'Full query plan audit',
          'PgBouncer / pooler setup',
          'Before/after latency benchmark',
        ],
      },
      {
        tier_name: 'Premium',
        price_inr: 9000,
        billing_frequency: 'one-time',
        features: [
          'Partitioning & read-replica routing',
          'Vacuum/autovacuum tuning',
          '30-day post-tuning review',
        ],
      },
    ],
  },
  {
    slug: 'data-migration-synchronisation',
    name: 'Data Migration & Synchronisation',
    category: 'Database & Cloud',
    short_desc: 'Structured ETL imports, CSV/JSON ingestion, and scheduled two-way data sync.',
    overview:
      'Consolidate scattered spreadsheets, legacy tables, and external APIs into one clean database.',
    what_it_does:
      'Builds repeatable data transformation scripts, deduplicates records, and schedules incremental sync jobs.',
    billing_frequency: 'one-time',
    included: [
      'Data mapping & validation rules',
      'Deduplication & clean import',
      'Error log for rejected rows',
    ],
    excluded: ['Manual data entry of paper records'],
    faqs: [
      {
        q: 'Can you sync data between two systems?',
        a: 'Yes. Standard and Premium tiers support scheduled incremental synchronisation.',
      },
    ],
    related: ['database-migration', 'api-integration'],
    packages: [
      {
        tier_name: 'Basic',
        price_inr: 1800,
        billing_frequency: 'one-time',
        features: ['One-time CSV/JSON import', 'Up to 50,000 rows', 'Validation summary'],
      },
      {
        tier_name: 'Standard',
        price_inr: 4200,
        billing_frequency: 'one-time',
        features: [
          'Up to 500,000 rows',
          'Scheduled daily sync script',
          'Conflict resolution rules',
        ],
      },
      {
        tier_name: 'Premium',
        price_inr: 8500,
        billing_frequency: 'one-time',
        features: [
          'Multi-source ETL pipeline',
          'Real-time webhook sync',
          'Automated retry & audit log',
        ],
      },
    ],
  },
  {
    slug: 'database-security-audit',
    name: 'Database Security Audit',
    category: 'Security',
    short_desc: 'Access-control review, TLS enforcement, credential rotation, and port hardening.',
    overview:
      'Verify that your database is protected against unauthorized access, weak roles, and unencrypted connections.',
    what_it_does:
      'Audits database user privileges, enforces TLS, restricts public port exposure, and rotates credentials.',
    billing_frequency: 'one-time',
    included: [
      'Privilege & role audit',
      'Network & firewall exposure check',
      'Written remediation report',
    ],
    excluded: ['Formal ISO/SOC2 third-party certification'],
    faqs: [
      {
        q: 'Do I get a written report?',
        a: 'Yes. Every audit concludes with a clear findings and remediation checklist.',
      },
    ],
    related: ['database-hosting', 'ssl-security'],
    packages: [
      {
        tier_name: 'Basic',
        price_inr: 1800,
        billing_frequency: 'one-time',
        features: ['1 database instance audit', 'Port & TLS check', 'Summary report'],
      },
      {
        tier_name: 'Standard',
        price_inr: 3800,
        billing_frequency: 'one-time',
        features: [
          'Least-privilege role cleanup',
          'Credential rotation & IP allowlist',
          'Audit logging setup',
        ],
      },
      {
        tier_name: 'Premium',
        price_inr: 7500,
        billing_frequency: 'one-time',
        features: [
          'Multi-instance security hardening',
          'Encryption-at-rest verification',
          'Quarterly follow-up checklist',
        ],
      },
    ],
  },
  {
    slug: 'malware-detection-cleanup',
    name: 'Malware Detection & Cleanup',
    category: 'Security',
    short_desc: 'File integrity scanning, malicious script removal, and backdoor patching.',
    overview:
      'Identify and remove injected scripts, unauthorized cron jobs, and compromised files from web servers.',
    what_it_does:
      'Scans application directories, isolates infected files, removes unauthorized users, and hardens upload permissions.',
    billing_frequency: 'one-time',
    included: [
      'Full server file & cron scan',
      'Removal of detected malicious payloads',
      'Password & key rotation checklist',
    ],
    excluded: ['Hardware replacement or legal forensics'],
    faqs: [
      {
        q: 'How do you prevent re-infection?',
        a: 'We patch outdated dependencies, lock file permissions, and recommend firewall rules.',
      },
    ],
    related: ['website-firewall-configuration', 'ssl-security'],
    packages: [
      {
        tier_name: 'Basic',
        price_inr: 1500,
        billing_frequency: 'one-time',
        features: ['1 website directory scan', 'Malicious file removal', 'Summary report'],
      },
      {
        tier_name: 'Standard',
        price_inr: 3200,
        billing_frequency: 'one-time',
        features: [
          'Up to 3 websites cleaned',
          'Database injection scan',
          'File permission hardening',
        ],
      },
      {
        tier_name: 'Premium',
        price_inr: 6500,
        billing_frequency: 'one-time',
        features: [
          'Full VPS cleanup & core file restore',
          'Search-engine blacklist review request',
          '30-day post-cleanup monitoring',
        ],
      },
    ],
  },
  {
    slug: 'website-firewall-configuration',
    name: 'Website Firewall Configuration',
    category: 'Security',
    short_desc: 'Web Application Firewall (WAF) rulesets, bot filtering, and rate-limiting.',
    overview:
      'Filter malicious HTTP requests, SQL injection attempts, and abusive traffic before it reaches your server.',
    what_it_does:
      'Deploys managed WAF rules, configures login/API rate limits, and blocks known automated scanner patterns.',
    billing_frequency: 'one-time',
    included: [
      'OWASP baseline WAF ruleset',
      'Login & form rate limiting',
      'Bot & IP blocklist rules',
    ],
    excluded: ['Enterprise multi-Gbps scrubbing contracts'],
    faqs: [
      {
        q: 'Will legitimate visitors be blocked?',
        a: 'We tune rules in log-only mode first to prevent false positives.',
      },
    ],
    related: ['ssl-security', 'malware-detection-cleanup'],
    packages: [
      {
        tier_name: 'Basic',
        price_inr: 1200,
        billing_frequency: 'one-time',
        features: ['1 domain WAF setup', 'OWASP core rules', 'Brute-force rate limit'],
      },
      {
        tier_name: 'Standard',
        price_inr: 2800,
        billing_frequency: 'one-time',
        features: [
          'Up to 3 domains',
          'Custom API endpoint rules',
          'Country/ASN filtering',
        ],
      },
      {
        tier_name: 'Premium',
        price_inr: 5500,
        billing_frequency: 'one-time',
        features: [
          'Custom WAF + edge challenge rules',
          'Automated anomaly alerting',
          'Quarterly rule tuning',
        ],
      },
    ],
  },
  {
    slug: 'payment-gateway-integration',
    name: 'Payment Gateway Integration',
    category: 'Integrations',
    short_desc: 'Server-side checkout integration, webhook signature checks, and order verification.',
    overview:
      'Connect your application to a payment provider using verified server-side order creation and webhook handlers.',
    what_it_does:
      'Implements order creation endpoints, cryptographic webhook verification, and payment status reconciliation.',
    billing_frequency: 'one-time',
    included: [
      'Server-side order & signature flow',
      'Webhook verification endpoint',
      'Sandbox test verification',
    ],
    excluded: ['Payment gateway transaction MDR fees', 'KYC merchant approval'],
    faqs: [
      {
        q: 'Are webhook signatures verified server-side?',
        a: 'Yes. Orders are never marked paid solely from client-side callbacks.',
      },
    ],
    related: ['api-integration', 'ecommerce-website-development'],
    packages: [
      {
        tier_name: 'Basic',
        price_inr: 2000,
        billing_frequency: 'one-time',
        features: ['1 payment provider checkout', 'Server-side order verification', 'Sandbox test'],
      },
      {
        tier_name: 'Standard',
        price_inr: 4500,
        billing_frequency: 'one-time',
        features: [
          'Card + UPI checkout + webhooks',
          'Refund & failure status handling',
          'Invoice trigger hook',
        ],
      },
      {
        tier_name: 'Premium',
        price_inr: 8500,
        billing_frequency: 'one-time',
        features: [
          'Recurring subscriptions + webhooks',
          'Multi-currency support',
          'Reconciliation & retry queue',
        ],
      },
    ],
  },
  {
    slug: 'email-server-configuration',
    name: 'Email Server Configuration',
    category: 'Integrations',
    short_desc: 'Custom domain mailboxes, SMTP relay setup, and deliverability authentication.',
    overview:
      'Send and receive business email on your own domain with properly authenticated SMTP and DNS records.',
    what_it_does:
      'Provisions domain mailboxes or transactional SMTP relays and configures SPF, DKIM, and DMARC records.',
    billing_frequency: 'annual',
    included: [
      'Custom domain email routing',
      'Transactional SMTP configuration',
      'SPF, DKIM & DMARC verification',
    ],
    excluded: ['Bulk cold-email marketing lists'],
    faqs: [
      {
        q: 'Does this support transactional app emails?',
        a: 'Yes. Standard and Premium tiers include SMTP relay setup for password resets and invoices.',
      },
    ],
    related: ['dns-management-configuration', 'domain-registration'],
    packages: [
      {
        tier_name: 'Basic',
        price_inr: 900,
        billing_frequency: 'annual',
        features: ['Up to 3 domain mailboxes', '5 GB mailbox storage each', 'SPF & DKIM setup'],
      },
      {
        tier_name: 'Standard',
        price_inr: 2100,
        billing_frequency: 'annual',
        features: [
          'Up to 10 domain mailboxes',
          'Transactional SMTP relay',
          'DMARC reporting setup',
        ],
      },
      {
        tier_name: 'Premium',
        price_inr: 4200,
        billing_frequency: 'annual',
        features: [
          'Up to 25 domain mailboxes',
          'Dedicated transactional IP pool',
          'Bounce & complaint webhook handling',
        ],
      },
    ],
  },
  {
    slug: 'third-party-software-integration',
    name: 'Third-Party Software Integration',
    category: 'Integrations',
    short_desc: 'Connect CRM, accounting, analytics, and messaging tools to your web platform.',
    overview:
      'Automate data flow between your website and external business software without manual CSV exports.',
    what_it_does:
      'Builds typed connectors and background sync jobs between your application database and third-party SaaS APIs.',
    billing_frequency: 'one-time',
    included: [
      'API connector implementation',
      'Field mapping & error logging',
      'Secret key environment setup',
    ],
    excluded: ['Third-party SaaS seat licenses'],
    faqs: [
      {
        q: 'Which tools can be integrated?',
        a: 'Any software offering a documented REST, GraphQL, or webhook API.',
      },
    ],
    related: ['api-integration', 'data-migration-synchronisation'],
    packages: [
      {
        tier_name: 'Basic',
        price_inr: 1800,
        billing_frequency: 'one-time',
        features: ['1 software connector', 'One-way event sync', 'Error logging'],
      },
      {
        tier_name: 'Standard',
        price_inr: 4000,
        billing_frequency: 'one-time',
        features: [
          'Up to 3 software connectors',
          'Two-way data sync',
          'Retry queue on rate limits',
        ],
      },
      {
        tier_name: 'Premium',
        price_inr: 7800,
        billing_frequency: 'one-time',
        features: [
          'Up to 6 connectors + custom middleware',
          'Automated reconciliation job',
          'Monitoring & failure alerts',
        ],
      },
    ],
  },
];

export function seedExtraServicesIfMissing(db: Database) {
  // Backfill categories on original 10 services
  for (const [slug, category] of Object.entries(ORIGINAL_CATEGORY_MAP)) {
    db.run("UPDATE services SET category = ? WHERE slug = ? AND (category IS NULL OR category = '' OR category = 'General')", [
      category,
      slug,
    ]);
  }

  const now = new Date().toISOString();

  EXTRA_20_SERVICES.forEach((svc, idx) => {
    const existing = db.exec(`SELECT id FROM services WHERE slug = '${svc.slug}'`);
    if (existing[0]?.values?.length) return;

    db.run(
      `INSERT INTO services (
        slug, name, category, short_desc, overview, what_it_does, billing_frequency,
        included_items_json, excluded_items_json, faqs_json, related_slugs_json,
        is_active, sort_order, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`,
      [
        svc.slug,
        svc.name,
        svc.category,
        svc.short_desc,
        svc.overview,
        svc.what_it_does,
        svc.billing_frequency,
        JSON.stringify(svc.included),
        JSON.stringify(svc.excluded),
        JSON.stringify(svc.faqs),
        JSON.stringify(svc.related),
        11 + idx,
        now,
      ]
    );

    const res = db.exec('SELECT last_insert_rowid() as id');
    const serviceId = res[0].values[0][0] as number;

    svc.packages.forEach((pkg, pIdx) => {
      db.run(
        `INSERT INTO service_packages (
          service_id, tier_name, price_inr, billing_frequency, features_json, is_active, sort_order
        ) VALUES (?, ?, ?, ?, ?, 1, ?)`,
        [
          serviceId,
          pkg.tier_name,
          pkg.price_inr,
          pkg.billing_frequency,
          JSON.stringify(pkg.features),
          pIdx + 1,
        ]
      );
    });
  });
}
