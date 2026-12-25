import React from 'react';

export function HeroInfrastructureSvg() {
  return (
    <svg
      viewBox="0 0 520 420"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-auto"
      role="img"
      aria-label="Connected cloud, domain, server, database, and application infrastructure"
    >
      <rect x="1" y="1" width="518" height="418" rx="12" fill="#FFFFFF" stroke="#E2E6EE" strokeWidth="1.5" />
      <path d="M0 105H520M0 210H520M0 315H520" stroke="#EEF1F6" strokeWidth="1" />
      <path d="M130 0V420M260 0V420M390 0V420" stroke="#EEF1F6" strokeWidth="1" />

      {/* Connecting bus lines */}
      <path d="M260 88V148" stroke="#0f3460" strokeWidth="1.8" />
      <path d="M260 148H135V190" stroke="#0f3460" strokeWidth="1.5" />
      <path d="M260 148H385V190" stroke="#0f3460" strokeWidth="1.5" />
      <path d="M135 268V312H260" stroke="#0f3460" strokeWidth="1.5" strokeDasharray="4 4" />
      <path d="M385 268V312H260" stroke="#0f3460" strokeWidth="1.5" strokeDasharray="4 4" />
      <path d="M260 268V326" stroke="#1a1a2e" strokeWidth="1.8" />

      {/* Top Node: Domain & Edge DNS */}
      <rect x="130" y="34" width="260" height="54" rx="8" fill="#EEF1F6" stroke="#0f3460" strokeWidth="1.5" />
      <rect x="146" y="49" width="24" height="24" rx="5" fill="#0f3460" />
      <circle cx="158" cy="61" r="6" stroke="#efc07b" strokeWidth="1.6" />
      <text x="182" y="57" fill="#1a1a2e" fontSize="11" fontWeight="700" fontFamily="sans-serif">
        DOMAIN &amp; EDGE DNS
      </text>
      <text x="182" y="73" fill="#64748B" fontSize="10" fontFamily="sans-serif">
        TLS 1.3 · Global Routing · Port 443
      </text>

      {/* Left Node: Web Server Architecture */}
      <rect x="44" y="190" width="182" height="78" rx="8" fill="#FFFFFF" stroke="#E2E6EE" strokeWidth="1.5" />
      <rect x="58" y="206" width="14" height="14" rx="3" fill="#EEF1F6" stroke="#0f3460" strokeWidth="1.2" />
      <text x="80" y="217" fill="#1a1a2e" fontSize="11" fontWeight="700" fontFamily="sans-serif">
        WEB SERVERS
      </text>
      <rect x="58" y="232" width="154" height="8" rx="2" fill="#EEF1F6" />
      <rect x="58" y="232" width="98" height="8" rx="2" fill="#0f3460" />
      <text x="58" y="255" fill="#64748B" fontSize="10" fontFamily="sans-serif">
        NVMe Containers · HTTP/2
      </text>

      {/* Right Node: Cloud Storage */}
      <rect x="294" y="190" width="182" height="78" rx="8" fill="#FFFFFF" stroke="#E2E6EE" strokeWidth="1.5" />
      <rect x="308" y="206" width="14" height="14" rx="3" fill="#EEF1F6" stroke="#0f3460" strokeWidth="1.2" />
      <text x="330" y="217" fill="#1a1a2e" fontSize="11" fontWeight="700" fontFamily="sans-serif">
        CLOUD STORAGE
      </text>
      <rect x="308" y="232" width="154" height="8" rx="2" fill="#EEF1F6" />
      <rect x="308" y="232" width="118" height="8" rx="2" fill="#0f3460" />
      <text x="308" y="255" fill="#64748B" fontSize="10" fontFamily="sans-serif">
        S3 Object Buckets · Snapshots
      </text>

      {/* Center Node */}
      <circle cx="260" cy="148" r="7" fill="#0f3460" />
      <circle cx="260" cy="148" r="13" stroke="#efc07b" strokeWidth="2" />

      {/* Bottom Primary Node: Managed Database Cluster */}
      <rect x="115" y="326" width="290" height="66" rx="8" fill="#1a1a2e" />
      <ellipse cx="148" cy="350" rx="14" ry="5" stroke="#efc07b" strokeWidth="1.5" fill="#16213e" />
      <path d="M134 350V368C134 370.76 140.27 373 148 373C155.73 373 162 370.76 162 368V350" stroke="#efc07b" strokeWidth="1.5" />
      <text x="176" y="355" fill="#FFFFFF" fontSize="11" fontWeight="700" fontFamily="sans-serif">
        MANAGED DATABASE NODES
      </text>
      <text x="176" y="372" fill="#CBD5E1" fontSize="10" fontFamily="sans-serif">
        PostgreSQL · MySQL · Automated Backups
      </text>
    </svg>
  );
}

export function DatabaseNodesSvg() {
  return (
    <svg
      viewBox="0 0 460 320"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-auto"
      role="img"
      aria-label="Database cluster and replication nodes"
    >
      <rect x="1" y="1" width="458" height="318" rx="10" fill="#16213e" stroke="#0f3460" strokeWidth="1.5" />

      <rect x="44" y="46" width="180" height="228" rx="8" fill="#1a1a2e" stroke="#0f3460" strokeWidth="1.5" />
      <ellipse cx="134" cy="96" rx="46" ry="14" fill="#16213e" stroke="#efc07b" strokeWidth="1.5" />
      <path d="M88 96V166C88 173.7 108.6 180 134 180C159.4 180 180 173.7 180 166V96" stroke="#efc07b" strokeWidth="1.5" />
      <path d="M88 131C88 138.7 108.6 145 134 145C159.4 145 180 138.7 180 131" stroke="#efc07b" strokeWidth="1.2" />
      <text x="74" y="218" fill="#FFFFFF" fontSize="11" fontWeight="700" fontFamily="sans-serif">
        PRIMARY INSTANCE
      </text>
      <text x="74" y="236" fill="#CBD5E1" fontSize="10" fontFamily="sans-serif">
        Encrypted NVMe · TLS
      </text>

      <path d="M224 110H276" stroke="#efc07b" strokeWidth="1.8" />
      <path d="M224 210H276" stroke="#efc07b" strokeWidth="1.8" strokeDasharray="4 4" />

      <rect x="276" y="64" width="144" height="86" rx="8" fill="#1a1a2e" stroke="#0f3460" strokeWidth="1.5" />
      <text x="294" y="96" fill="#efc07b" fontSize="10" fontWeight="700" fontFamily="sans-serif">
        DAILY SNAPSHOTS
      </text>
      <rect x="294" y="110" width="108" height="8" rx="2" fill="#16213e" />
      <rect x="294" y="110" width="84" height="8" rx="2" fill="#efc07b" />
      <text x="294" y="135" fill="#94A3B8" fontSize="10" fontFamily="sans-serif">
        7 to 30-day retention
      </text>

      <rect x="276" y="172" width="144" height="86" rx="8" fill="#1a1a2e" stroke="#0f3460" strokeWidth="1.5" />
      <text x="294" y="204" fill="#efc07b" fontSize="10" fontWeight="700" fontFamily="sans-serif">
        CONNECTION POOL
      </text>
      <rect x="294" y="218" width="108" height="8" rx="2" fill="#16213e" />
      <rect x="294" y="218" width="94" height="8" rx="2" fill="#0f3460" />
      <text x="294" y="243" fill="#94A3B8" fontSize="10" fontFamily="sans-serif">
        25 to 300 connections
      </text>
    </svg>
  );
}

export function ServerRackSvg() {
  return (
    <svg
      viewBox="0 0 460 280"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-auto"
      role="img"
      aria-label="Isolated web hosting server stack"
    >
      <rect x="1" y="1" width="458" height="278" rx="10" fill="#EEF1F6" stroke="#E2E6EE" strokeWidth="1.5" />
      {[0, 1, 2].map((i) => {
        const y = 32 + i * 74;
        return (
          <g key={i}>
            <rect x="36" y={y} width="388" height="58" rx="6" fill="#FFFFFF" stroke="#E2E6EE" strokeWidth="1.5" />
            <rect x="54" y={y + 18} width="22" height="22" rx="4" fill={i === 1 ? '#0f3460' : '#1a1a2e'} />
            <rect x="61" y={y + 25} width="8" height="8" rx="2" fill="#efc07b" />
            <text x="90" y={y + 26} fill="#1a1a2e" fontSize="11" fontWeight="700" fontFamily="sans-serif">
              {i === 0
                ? 'NODE 01 — BASIC CONTAINER (10 GB NVMe)'
                : i === 1
                ? 'NODE 02 — STANDARD CONTAINER (35 GB NVMe)'
                : 'NODE 03 — PREMIUM CONTAINER (100 GB NVMe)'}
            </text>
            <text x="90" y={y + 42} fill="#64748B" fontSize="10" fontFamily="sans-serif">
              {i === 0
                ? '1 vCPU · 1 GB RAM · 100 GB Bandwidth'
                : i === 1
                ? '2 vCPU · 2 GB RAM · 350 GB Bandwidth'
                : '4 vCPU · 8 GB RAM · 1 TB Bandwidth'}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
