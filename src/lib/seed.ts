import bcrypt from 'bcryptjs';
import type { Database } from 'sql.js';
import { seedExtraServicesIfMissing } from './extra-services-seed';

export function seedDatabase(db: Database) {
  const now = new Date().toISOString();

  // Seed default Admin and Demo Customer
  const adminHash = bcrypt.hashSync('Admin@1234', 10);
  const customerHash = bcrypt.hashSync('Customer@1234', 10);

  db.run(
    `INSERT INTO users (name, email, password_hash, role, phone, company, address, is_preview_authorized, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)`,
    [
      'System Administrator',
      'admin@godaddy-infra.demo',
      adminHash,
      'ADMIN',
      '+91 98000 00001',
      'GO DADDY Infrastructure',
      'Bengaluru, Karnataka, India',
      now,
    ]
  );

  db.run(
    `INSERT INTO users (name, email, password_hash, role, phone, company, address, is_preview_authorized, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)`,
    [
      'Aarav Mehta',
      'customer@godaddy-infra.demo',
      customerHash,
      'CUSTOMER',
      '+91 98000 00002',
      'Mehta Studio Pvt Ltd',
      'Indiranagar, Bengaluru 560038',
      now,
    ]
  );

  // App settings
  db.run(`INSERT INTO app_settings (key, value) VALUES ('tax_rate_percent', '0')`);
  db.run(`INSERT INTO app_settings (key, value) VALUES ('payment_environment', 'PREVIEW')`);

  // Promo codes
  db.run(
    `INSERT INTO promo_codes (code, discount_percent, description, is_active, created_at) VALUES (?, ?, ?, 1, ?)`,
    ['DEMO10', 10, '10% demo discount on combined infrastructure orders', now]
  );
  db.run(
    `INSERT INTO promo_codes (code, discount_percent, description, is_active, created_at) VALUES (?, ?, ?, 1, ?)`,
    ['BUNDLE15', 15, '15% discount for multi-service bundles', now]
  );

  // Monthly Plans (Section A)
  const monthlyPlans = [
    {
      slug: 'starter-monthly',
      name: 'Starter',
      price_inr: 799,
      description: 'Managed hosting, domain DNS routing, and baseline monitoring for early-stage websites.',
      features: [
        '1 hosted website environment',
        '10 GB NVMe storage allocation',
        '100 GB monthly outbound bandwidth',
        'Automated TLS certificate renewal',
        'Weekly snapshot backups',
        'Email ticket support',
      ],
      sort_order: 1,
    },
    {
      slug: 'professional-monthly',
      name: 'Professional',
      price_inr: 1999,
      description: 'Dedicated application containers, managed database instance, and daily backups for active products.',
      features: [
        'Up to 5 hosted website environments',
        '50 GB NVMe storage allocation',
        '500 GB monthly outbound bandwidth',
        '1 managed PostgreSQL or MySQL instance (10 GB)',
        'Daily automated backups with 14-day retention',
        'Priority technical support',
      ],
      sort_order: 2,
    },
    {
      slug: 'business-monthly',
      name: 'Business',
      price_inr: 4499,
      description: 'Multi-region database replication, staging pipelines, and direct engineering support for teams.',
      features: [
        'Up to 20 hosted website environments',
        '200 GB NVMe storage allocation',
        '2 TB monthly outbound bandwidth',
        '2 managed database instances with read replicas',
        'Hourly backups with 30-day point-in-time recovery',
        'Dedicated Slack and phone support channel',
      ],
      sort_order: 3,
    },
  ];

  for (const plan of monthlyPlans) {
    db.run(
      `INSERT INTO monthly_plans (slug, name, price_inr, description, features_json, is_active, sort_order)
       VALUES (?, ?, ?, ?, ?, 1, ?)`,
      [plan.slug, plan.name, plan.price_inr, plan.description, JSON.stringify(plan.features), plan.sort_order]
    );
  }

  // 10 Core Services
  const servicesData = [
    {
      slug: 'domain-registration',
      name: 'Domain Registration & Renewal',
      short_desc: 'Register, transfer, and manage domain names with structured DNS records.',
      overview:
        'Acquire and maintain domain names for your business or application. We configure authoritative DNS records, WHOIS privacy protection, and annual renewal tracking.',
      what_it_does:
        'Reserves your domain name with accredited registries, provisions A, AAAA, CNAME, MX, and TXT records, and tracks upcoming renewal dates so your address never lapses.',
      billing_frequency: 'annual',
      included: [
        'Indicative first-year domain registration coordination',
        'Authoritative DNS zone setup (A, CNAME, MX, TXT)',
        'Registrar lock against unauthorized transfers',
        'Annual renewal date tracking and notifications',
      ],
      excluded: [
        'Premium aftermarket domain acquisition fees',
        'Registry surcharges for restricted TLDs',
        'Legal trademark dispute filings',
      ],
      faqs: [
        {
          q: 'Are renewal prices the same as first-year prices?',
          a: 'No. First-year registration rates are indicative promotional rates. Standard registry renewal fees apply from year two onward.',
        },
        {
          q: 'Do you support .in and .com extensions?',
          a: 'Yes. We support .in, .co.in, .com, .org, .net, and regional extensions through enquiry and managed registration.',
        },
      ],
      related: ['web-hosting', 'ssl-security', 'deployment'],
      packages: [
        {
          tier_name: 'Basic',
          price_inr: 650,
          billing_frequency: 'annual',
          features: [
            '1 standard domain registration (.in / .co.in)',
            'Up to 15 DNS records managed',
            'Registrar transfer lock',
            'Annual renewal reminder',
          ],
        },
        {
          tier_name: 'Standard',
          price_inr: 1299,
          billing_frequency: 'annual',
          features: [
            '1 primary domain (.com / .in / .org)',
            'Up to 50 DNS records with SPF & DKIM',
            'WHOIS privacy masking',
            'Subdomain routing configuration',
          ],
        },
        {
          tier_name: 'Premium',
          price_inr: 2499,
          billing_frequency: 'annual',
          features: [
            'Up to 3 domain names managed together',
            'DNSSEC signing and failover routing',
            'WHOIS privacy masking on all domains',
            'Dedicated DNS migration assistance',
          ],
        },
      ],
    },
    {
      slug: 'web-hosting',
      name: 'Web Hosting & Server Subscription',
      short_desc: 'Isolated server environments for static sites, Node.js apps, and web workloads.',
      overview:
        'Run your website on predictable compute and NVMe storage allocations. Built for business websites, customer portals, and production web applications.',
      what_it_does:
        'Provisions isolated Linux server containers with HTTP/2, automated TLS termination, process supervision, and clear resource quotas.',
      billing_frequency: 'annual',
      included: [
        'Managed Linux container or virtual server setup',
        'Defined NVMe disk and monthly bandwidth quota',
        'SFTP / SSH deployment access',
        'Server health and resource usage metrics',
      ],
      excluded: [
        'Custom application code debugging',
        'Third-party software license fees',
        'Unmetered or unlimited bandwidth claims',
      ],
      faqs: [
        {
          q: 'Can I upgrade my server allocation later?',
          a: 'Yes. You can move from Basic to Standard or Premium tiers without migrating your domain or rewriting application code.',
        },
        {
          q: 'What happens if I approach my bandwidth quota?',
          a: 'We notify you at 80% usage so you can upgrade your tier or review traffic logs before any throttling occurs.',
        },
      ],
      related: ['domain-registration', 'database-hosting', 'ssl-security'],
      packages: [
        {
          tier_name: 'Basic',
          price_inr: 1500,
          billing_frequency: 'annual',
          features: [
            '1 website environment',
            '10 GB NVMe SSD storage',
            '100 GB monthly bandwidth',
            '1 vCPU / 1 GB RAM container',
          ],
        },
        {
          tier_name: 'Standard',
          price_inr: 3600,
          billing_frequency: 'annual',
          features: [
            'Up to 3 website environments',
            '35 GB NVMe SSD storage',
            '350 GB monthly bandwidth',
            '2 vCPU / 2 GB RAM container',
          ],
        },
        {
          tier_name: 'Premium',
          price_inr: 7200,
          billing_frequency: 'annual',
          features: [
            'Up to 10 website environments',
            '100 GB NVMe SSD storage',
            '1 TB monthly bandwidth',
            '4 vCPU / 8 GB RAM dedicated resources',
          ],
        },
      ],
    },
    {
      slug: 'database-hosting',
      name: 'Database Hosting & Management',
      short_desc: 'Managed PostgreSQL, MySQL, and SQLite persistence with scheduled snapshots.',
      overview:
        'Store structured application data in isolated, encrypted database instances with automated schema backups and connection pooling.',
      what_it_does:
        'Deploys and maintains your relational database engine, enforces TLS connections, manages connection limits, and runs scheduled backups.',
      billing_frequency: 'annual',
      included: [
        'Managed PostgreSQL 16 or MySQL 8 instance',
        'Encrypted storage volumes and TLS in transit',
        'Automated daily snapshots',
        'Connection string and credential provisioning',
      ],
      excluded: [
        'Application-level SQL query optimization',
        'Custom data entry or manual CSV cleanup',
        'Cross-cloud third-party database licensing',
      ],
      faqs: [
        {
          q: 'Which database engines are supported?',
          a: 'PostgreSQL 16, MySQL 8, and managed SQLite volumes are available depending on your selected package.',
        },
        {
          q: 'Can I connect from an external server?',
          a: 'Yes, via IP-allowlisted TLS connections or private VPC peering on Standard and Premium tiers.',
        },
      ],
      related: ['web-hosting', 'backup-recovery', 'api-integration'],
      packages: [
        {
          tier_name: 'Basic',
          price_inr: 8000,
          billing_frequency: 'annual',
          features: [
            '10 GB encrypted database storage',
            'Up to 25 concurrent connections',
            'Daily automated snapshots (7-day retention)',
            'TLS-encrypted connection endpoint',
          ],
        },
        {
          tier_name: 'Standard',
          price_inr: 12000,
          billing_frequency: 'annual',
          features: [
            '40 GB encrypted database storage',
            'Up to 100 concurrent connections with pooling',
            'Daily snapshots (14-day retention)',
            'IP allowlist and query performance metrics',
          ],
        },
        {
          tier_name: 'Premium',
          price_inr: 24000,
          billing_frequency: 'annual',
          features: [
            '150 GB encrypted database storage',
            'Up to 300 concurrent connections + read replica',
            'Hourly snapshots (30-day point-in-time recovery)',
            'Automated failover standby node',
          ],
        },
      ],
    },
    {
      slug: 'cloud-storage',
      name: 'Cloud Storage & Data Management',
      short_desc: 'Structured object storage buckets for media, documents, and application assets.',
      overview:
        'Configure S3-compatible object storage buckets with strict access policies, lifecycle rules, and signed URL delivery.',
      what_it_does:
        'Sets up private and public storage buckets, configures IAM bucket policies, and integrates upload/download endpoints into your application.',
      billing_frequency: 'one-time',
      included: [
        'Object storage bucket provisioning',
        'Access key and least-privilege policy setup',
        'Lifecycle archival and expiry rules',
        'CORS and signed-URL configuration',
      ],
      excluded: [
        'Ongoing terabyte-scale egress overages',
        'Video transcoding pipelines',
        'User-generated content moderation',
      ],
      faqs: [
        {
          q: 'Is this a one-time setup service?',
          a: 'Yes. The configuration fee is billed once. You only pay for additional storage capacity if you exceed your allocated quota.',
        },
      ],
      related: ['database-hosting', 'backup-recovery', 'api-integration'],
      packages: [
        {
          tier_name: 'Basic',
          price_inr: 1000,
          billing_frequency: 'one-time',
          features: [
            '1 S3-compatible bucket configured',
            '25 GB initial storage allocation',
            'IAM read/write policy setup',
            'CORS policy configuration',
          ],
        },
        {
          tier_name: 'Standard',
          price_inr: 2500,
          billing_frequency: 'one-time',
          features: [
            'Up to 3 storage buckets (public + private)',
            '100 GB initial storage allocation',
            'Presigned URL upload workflow',
            'Automated 90-day archival rule',
          ],
        },
        {
          tier_name: 'Premium',
          price_inr: 5000,
          billing_frequency: 'one-time',
          features: [
            'Unlimited logical buckets with CDN edge caching',
            '250 GB initial storage allocation',
            'Cross-region bucket replication',
            'Audit logging for object access',
          ],
        },
      ],
    },
    {
      slug: 'ssl-security',
      name: 'SSL & Security Configuration',
      short_desc: 'TLS certificates, security headers, firewall rules, and rate limiting.',
      overview:
        'Harden your web properties with properly configured HTTPS, HSTS, Content Security Policy headers, and edge firewall rules.',
      what_it_does:
        'Issues and installs TLS certificates, enforces HTTPS redirects, configures HTTP security headers, and applies baseline WAF rate-limiting.',
      billing_frequency: 'one-time',
      included: [
        'TLS 1.3 certificate issuance and installation',
        'HTTP-to-HTTPS permanent redirect rules',
        'HSTS, X-Frame-Options, and CSP baseline headers',
        'Basic brute-force rate limiting',
      ],
      excluded: [
        'Formal third-party penetration testing certificates',
        'Source code vulnerability remediation',
        'Hardware security module (HSM) provisioning',
      ],
      faqs: [
        {
          q: 'Do certificates renew automatically?',
          a: 'Yes, automated ACME renewal is configured so certificates renew prior to expiration.',
        },
      ],
      related: ['domain-registration', 'web-hosting', 'authentication'],
      packages: [
        {
          tier_name: 'Basic',
          price_inr: 700,
          billing_frequency: 'one-time',
          features: [
            'Single-domain TLS certificate setup',
            'HTTPS redirect enforcement',
            'Essential HTTP security headers',
          ],
        },
        {
          tier_name: 'Standard',
          price_inr: 1800,
          billing_frequency: 'one-time',
          features: [
            'Wildcard TLS certificate (*.yourdomain)',
            'Strict CSP and HSTS preload configuration',
            'Login & API endpoint rate limiting',
          ],
        },
        {
          tier_name: 'Premium',
          price_inr: 3500,
          billing_frequency: 'one-time',
          features: [
            'Multi-domain SAN + Wildcard TLS setup',
            'Web Application Firewall (WAF) ruleset',
            'DDoS edge mitigation & IP geo-filtering',
          ],
        },
      ],
    },
    {
      slug: 'admin-dashboard',
      name: 'Admin Dashboard & Analytics Configuration',
      short_desc: 'Operational control panels, role-gated views, and usage reporting.',
      overview:
        'Give your operations team a structured interface to manage records, inspect orders, and monitor system health.',
      what_it_does:
        'Configures an authenticated admin interface connected to your database with role-based permissions, audit tables, and CSV exports.',
      billing_frequency: 'one-time',
      included: [
        'Role-protected admin route structure',
        'CRUD management tables for core entities',
        'Operational metrics overview',
        'Privacy-respecting traffic & event counters',
      ],
      excluded: [
        'Custom BI data warehouse modeling',
        'Third-party paid analytics licenses',
        'Custom mobile native admin apps',
      ],
      faqs: [
        {
          q: 'Who can access the admin dashboard?',
          a: 'Only users with explicit ADMIN role privileges verified on both the server and API layers.',
        },
      ],
      related: ['authentication', 'database-hosting', 'api-integration'],
      packages: [
        {
          tier_name: 'Basic',
          price_inr: 1500,
          billing_frequency: 'one-time',
          features: [
            'Core entity management views',
            'Single admin role access',
            'Basic order & user summary counts',
          ],
        },
        {
          tier_name: 'Standard',
          price_inr: 3500,
          billing_frequency: 'one-time',
          features: [
            'Multi-entity CRUD + search and filters',
            'Configurable pricing & catalog editor',
            'CSV export for orders and invoices',
          ],
        },
        {
          tier_name: 'Premium',
          price_inr: 6500,
          billing_frequency: 'one-time',
          features: [
            'Full multi-role RBAC (Admin, Operator, Support)',
            'Revenue & renewal analytics views',
            'Action audit trail & webhook notifications',
          ],
        },
      ],
    },
    {
      slug: 'api-integration',
      name: 'API & Third-Party Integration',
      short_desc: 'Structured REST/webhook integrations with payment, email, and CRM providers.',
      overview:
        'Connect your website infrastructure to external services reliably using typed API clients, webhook verification, and retry handling.',
      what_it_does:
        'Implements server-side API connectors, validates webhook signatures, stores API secrets securely, and logs integration responses.',
      billing_frequency: 'one-time',
      included: [
        'Server-side REST or GraphQL client setup',
        'Webhook endpoint with signature verification',
        'Environment secret management',
        'Error handling and structured logging',
      ],
      excluded: [
        'Third-party SaaS subscription fees',
        'Undocumented or deprecated external APIs',
        'High-frequency trading or real-time video streams',
      ],
      faqs: [
        {
          q: 'Are API keys stored securely?',
          a: 'Yes. All credentials are stored server-side in environment variables and never exposed to browser clients.',
        },
      ],
      related: ['database-hosting', 'authentication', 'deployment'],
      packages: [
        {
          tier_name: 'Basic',
          price_inr: 1500,
          billing_frequency: 'one-time',
          features: [
            '1 third-party REST API integration',
            'Server-side credential configuration',
            'Basic request/response error logging',
          ],
        },
        {
          tier_name: 'Standard',
          price_inr: 3500,
          billing_frequency: 'one-time',
          features: [
            'Up to 3 API & webhook integrations',
            'Cryptographic webhook signature verification',
            'Idempotency keys and retry queue',
          ],
        },
        {
          tier_name: 'Premium',
          price_inr: 7000,
          billing_frequency: 'one-time',
          features: [
            'Up to 6 integrations + custom API gateway',
            'Rate-limit handling and dead-letter logging',
            'Automated integration test suite',
          ],
        },
      ],
    },
    {
      slug: 'authentication',
      name: 'User Authentication & Access Control',
      short_desc: 'Secure sign-up, login, password reset, and role-based session management.',
      overview:
        'Protect customer accounts and internal tools with bcrypt password hashing, signed HTTP-only cookies, and strict ownership checks.',
      what_it_does:
        'Builds and configures registration, login, logout, password reset flows, and server-side route guards.',
      billing_frequency: 'one-time',
      included: [
        'Password hashing with bcrypt',
        'Signed JWT / session cookies (HttpOnly)',
        'Forgot password & token reset workflow',
        'Role-based access middleware',
      ],
      excluded: [
        'Paid SMS OTP carrier credits',
        'Biometric hardware key procurement',
        'Enterprise custom SAML IdP licensing',
      ],
      faqs: [
        {
          q: 'Are customer records isolated from each other?',
          a: 'Yes. Every authenticated API route verifies the session user ID before returning or modifying records.',
        },
      ],
      related: ['ssl-security', 'admin-dashboard', 'database-hosting'],
      packages: [
        {
          tier_name: 'Basic',
          price_inr: 1000,
          billing_frequency: 'one-time',
          features: [
            'Email & password sign-up and login',
            'HttpOnly session cookie management',
            'Password reset workflow',
          ],
        },
        {
          tier_name: 'Standard',
          price_inr: 2400,
          billing_frequency: 'one-time',
          features: [
            'Everything in Basic + Role-Based Access Control',
            'Profile & account settings management',
            'Login rate limiting & session expiry controls',
          ],
        },
        {
          tier_name: 'Premium',
          price_inr: 4800,
          billing_frequency: 'one-time',
          features: [
            'Everything in Standard + OAuth / SSO ready hooks',
            'Multi-session management & audit logs',
            'Granular resource-level permission policies',
          ],
        },
      ],
    },
    {
      slug: 'backup-recovery',
      name: 'Backup & Recovery Configuration',
      short_desc: 'Scheduled snapshots, off-site retention, and tested restoration procedures.',
      overview:
        'Protect business continuity with automated database and file backups stored separately from your primary server.',
      what_it_does:
        'Schedules recurring snapshots, verifies backup integrity, configures retention windows, and documents one-command restore steps.',
      billing_frequency: 'one-time',
      included: [
        'Automated backup schedule setup',
        'Encrypted archive storage configuration',
        'Retention rotation policy',
        'Tested restore verification runbook',
      ],
      excluded: [
        'Recovery of data deleted prior to backup setup',
        'Physical tape or offline courier archival',
      ],
      faqs: [
        {
          q: 'How do I know backups actually work?',
          a: 'Every configuration includes a dry-run restoration test to confirm the snapshot can be mounted cleanly.',
        },
      ],
      related: ['database-hosting', 'cloud-storage', 'web-hosting'],
      packages: [
        {
          tier_name: 'Basic',
          price_inr: 750,
          billing_frequency: 'one-time',
          features: [
            'Weekly automated database & file backup',
            '7-day archive retention',
            'Manual restore instructions',
          ],
        },
        {
          tier_name: 'Standard',
          price_inr: 1800,
          billing_frequency: 'one-time',
          features: [
            'Daily automated backups',
            '14-day encrypted off-site retention',
            '1 verified test restore included',
          ],
        },
        {
          tier_name: 'Premium',
          price_inr: 3600,
          billing_frequency: 'one-time',
          features: [
            'Hourly incremental snapshots',
            '30-day retention across two regions',
            'Automated integrity checks & failure alerts',
          ],
        },
      ],
    },
    {
      slug: 'deployment',
      name: 'System Testing & Deployment',
      short_desc: 'Build verification, environment checks, and production release pipelines.',
      overview:
        'Move your application from local development to a verified production environment with repeatable build and health checks.',
      what_it_does:
        'Configures production environment variables, runs build and route checks, sets up zero-downtime restarts, and verifies live endpoints.',
      billing_frequency: 'one-time',
      included: [
        'Production build & environment validation',
        'Process manager or container health checks',
        'Smoke testing across critical routes',
        'Deployment checklist and rollback plan',
      ],
      excluded: [
        'Ongoing feature development after launch',
        'Load testing beyond 10,000 simulated users',
      ],
      faqs: [
        {
          q: 'Does this include live domain cutover?',
          a: 'Yes. We coordinate DNS cutover and verify TLS and database connectivity after the release.',
        },
      ],
      related: ['web-hosting', 'ssl-security', 'domain-registration'],
      packages: [
        {
          tier_name: 'Basic',
          price_inr: 1750,
          billing_frequency: 'one-time',
          features: [
            'Single-environment production deployment',
            'Environment variable & build verification',
            'Post-deploy route & health check',
          ],
        },
        {
          tier_name: 'Standard',
          price_inr: 3900,
          billing_frequency: 'one-time',
          features: [
            'Staging + Production environments',
            'Automated CI build pipeline',
            'Database migration & rollback script',
          ],
        },
        {
          tier_name: 'Premium',
          price_inr: 7500,
          billing_frequency: 'one-time',
          features: [
            'Multi-stage CI/CD with automated smoke tests',
            'Zero-downtime blue/green cutover',
            'Performance baseline & error monitoring setup',
          ],
        },
      ],
    },
  ];

  servicesData.forEach((svc, idx) => {
    db.run(
      `INSERT INTO services (
        slug, name, short_desc, overview, what_it_does, billing_frequency,
        included_items_json, excluded_items_json, faqs_json, related_slugs_json,
        is_active, sort_order, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`,
      [
        svc.slug,
        svc.name,
        svc.short_desc,
        svc.overview,
        svc.what_it_does,
        svc.billing_frequency,
        JSON.stringify(svc.included),
        JSON.stringify(svc.excluded),
        JSON.stringify(svc.faqs),
        JSON.stringify(svc.related),
        idx + 1,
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

  seedExtraServicesIfMissing(db);
}
