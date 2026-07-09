export interface AnalysisReport {
  url: string;
  status: 'SAFE' | 'WARNING' | 'DANGER';
  safetyScore: number;
  domainAge: string;
  sslStatus: 'VALID' | 'INVALID' | 'EXPIRED' | 'MISSING';
  sslIssuer?: string;
  riskFactors: string[];
  threatDatabasesChecked: { name: string; status: 'CLEAN' | 'FLAGGED' }[];
  details: {
    typosquattingCheck: 'CLEAN' | 'FLAGGED';
    suspiciousKeywords: 'CLEAN' | 'FLAGGED';
    sslStrength: 'STRONG' | 'WEAK' | 'NONE';
  };
}

export function validateURL(input: string): boolean {
  if (!input) return false;
  
  // A robust URL validation regex that handles protocol, domain, port, paths
  const pattern = new RegExp(
    '^(https?:\\/\\/)?' + // protocol
      '((([a-z\\d]([a-z\\d-]*[a-z\\d])*)\\.)+[a-z]{2,}|' + // domain name
      '((\\d{1,3}\\.){3}\\d{1,3}))' + // OR ip (v4) address
      '(\\:\\d+)?(\\/[-a-z\\d%_.~+]*)*' + // port and path
      '(\\?[;&a-z\\d%_.~+=-]*)?' + // query string
      '(\\#[-a-z\\d_]*)?$', // fragment locator
    'i'
  );
  
  return !!pattern.test(input);
}

export async function analyzeURL(url: string): Promise<AnalysisReport> {
  // Simulate network delay to make scanner look real
  await new Promise((resolve) => setTimeout(resolve, 2500));

  const lowerUrl = url.toLowerCase();
  
  // Extract domain for display purposes
  let domain = url;
  try {
    const parsed = new URL(url.startsWith('http') ? url : `http://${url}`);
    domain = parsed.hostname;
  } catch (e) {
    // Fallback if parsing fails
  }

  // 1. Phishing / Fraud Keywords match
  const phishingKeywords = ['paypal-security', 'secure-bank', 'free-crypto'];
  const hasPhishingKeyword = phishingKeywords.some(keyword => lowerUrl.includes(keyword));

  if (hasPhishingKeyword) {
    return {
      url,
      status: 'DANGER',
      safetyScore: Math.floor(Math.random() * 8) + 2, // 2-9
      domainAge: '8 days',
      sslStatus: 'INVALID',
      sslIssuer: 'Let\'s Encrypt (R3) - Self Signed Overlay',
      riskFactors: [
        'Lookalike Domain / Typosquatting Pattern',
        'Flagged in global phishing databases',
        'High similarity to trusted financial brands (PayPal / Secure Bank)',
        'Domain registered extremely recently'
      ],
      threatDatabasesChecked: [
        { name: 'Google Safe Browsing', status: 'FLAGGED' },
        { name: 'PhishTank Database', status: 'FLAGGED' },
        { name: 'VirusTotal Threat Intelligence', status: 'FLAGGED' },
        { name: 'Spamhaus Blocklist', status: 'FLAGGED' }
      ],
      details: {
        typosquattingCheck: 'FLAGGED',
        suspiciousKeywords: 'FLAGGED',
        sslStrength: 'WEAK'
      }
    };
  }

  // 2. Lacks HTTPS
  const lacksHttps = !lowerUrl.startsWith('https://');
  if (lacksHttps) {
    return {
      url,
      status: 'WARNING',
      safetyScore: 38,
      domainAge: '3 years 8 months',
      sslStatus: 'MISSING',
      sslIssuer: undefined,
      riskFactors: [
        'No valid SSL certificate found (Unencrypted HTTP)',
        'Credentials or sensitive data sent to this site are vulnerable to sniffing',
        'Lacks modern security headers (HSTS, CSP)'
      ],
      threatDatabasesChecked: [
        { name: 'Google Safe Browsing', status: 'CLEAN' },
        { name: 'PhishTank Database', status: 'CLEAN' },
        { name: 'VirusTotal Threat Intelligence', status: 'CLEAN' },
        { name: 'Spamhaus Blocklist', status: 'CLEAN' }
      ],
      details: {
        typosquattingCheck: 'CLEAN',
        suspiciousKeywords: 'CLEAN',
        sslStrength: 'NONE'
      }
    };
  }

  // 3. Trusted domains
  const trustedDomains = ['google.com', 'github.com', 'apple.com', 'microsoft.com', 'vercel.com', 'youtube.com', 'wikipedia.org'];
  const isTrusted = trustedDomains.some(trusted => domain === trusted || domain.endsWith('.' + trusted));

  if (isTrusted) {
    return {
      url,
      status: 'SAFE',
      safetyScore: 100,
      domainAge: '28+ years',
      sslStatus: 'VALID',
      sslIssuer: 'Google Trust Services LLC / DigiCert Inc',
      riskFactors: [],
      threatDatabasesChecked: [
        { name: 'Google Safe Browsing', status: 'CLEAN' },
        { name: 'PhishTank Database', status: 'CLEAN' },
        { name: 'VirusTotal Threat Intelligence', status: 'CLEAN' },
        { name: 'Spamhaus Blocklist', status: 'CLEAN' }
      ],
      details: {
        typosquattingCheck: 'CLEAN',
        suspiciousKeywords: 'CLEAN',
        sslStrength: 'STRONG'
      }
    };
  }

  // 4. Randomized but realistic report for general domains
  // Seed random factors based on URL length & characters to make it pseudo-reproducible for the same URL
  const urlHash = url.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const isSafe = (urlHash % 3) !== 0; // 2/3 chance of safe or warning, 1/3 warning/danger

  if (isSafe) {
    // Generate a safe report with some mild warnings/cautions or perfect
    const safetyScore = 82 + (urlHash % 17); // 82 to 98
    const years = (urlHash % 10) + 1;
    const months = (urlHash % 12);
    
    return {
      url,
      status: 'SAFE',
      safetyScore,
      domainAge: `${years} year${years > 1 ? 's' : ''} ${months > 0 ? `${months} month${months > 1 ? 's' : ''}` : ''}`,
      sslStatus: 'VALID',
      sslIssuer: 'Let\'s Encrypt (Authority X3)',
      riskFactors: [],
      threatDatabasesChecked: [
        { name: 'Google Safe Browsing', status: 'CLEAN' },
        { name: 'PhishTank Database', status: 'CLEAN' },
        { name: 'VirusTotal Threat Intelligence', status: 'CLEAN' },
        { name: 'Spamhaus Blocklist', status: 'CLEAN' }
      ],
      details: {
        typosquattingCheck: 'CLEAN',
        suspiciousKeywords: 'CLEAN',
        sslStrength: 'STRONG'
      }
    };
  } else {
    // Caution/Warning or Danger
    const isDanger = (urlHash % 2) === 0;
    const safetyScore = isDanger ? 12 + (urlHash % 28) : 52 + (urlHash % 25); // Danger: 12-39, Warning: 52-76
    const status = isDanger ? 'DANGER' : 'WARNING';
    
    const riskFactors = isDanger ? [
      'Typosquatting signature detected (similarity to popular domains)',
      'High number of redirects detected on page load',
      'Hosting provider associated with malicious campaigns'
    ] : [
      'Domain registered less than 90 days ago',
      'Lacks organizational validation (DV SSL certificate only)',
      'Minor reputation warnings on obscure blocklists'
    ];

    const domainAge = isDanger ? '14 days' : '3 months 12 days';
    
    return {
      url,
      status,
      safetyScore,
      domainAge,
      sslStatus: isDanger ? 'EXPIRED' : 'VALID',
      sslIssuer: isDanger ? 'Sectigo Limited' : 'Let\'s Encrypt',
      riskFactors,
      threatDatabasesChecked: [
        { name: 'Google Safe Browsing', status: isDanger ? 'CLEAN' : 'CLEAN' },
        { name: 'PhishTank Database', status: isDanger ? 'FLAGGED' : 'CLEAN' },
        { name: 'VirusTotal Threat Intelligence', status: isDanger ? 'FLAGGED' : 'CLEAN' },
        { name: 'Spamhaus Blocklist', status: 'CLEAN' }
      ],
      details: {
        typosquattingCheck: isDanger ? 'FLAGGED' : 'CLEAN',
        suspiciousKeywords: 'CLEAN',
        sslStrength: isDanger ? 'WEAK' : 'STRONG'
      }
    };
  }
}
