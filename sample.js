/* A made-up project. The package details are real, from npm and OSV. */
const SAMPLE={
 "date": "1 January 2027",
 "items": [
  {
   "name": "express",
   "real": "express",
   "range": "4.17.1",
   "dev": false,
   "vulns": [
    {
     "id": "GHSA-rv95-896h-c2vc",
     "title": "Express.js Open Redirect in malformed URLs",
     "level": "MODERATE",
     "fix": "4.19.2"
    },
    {
     "id": "GHSA-qw6h-vgh9-j6wx",
     "title": "express vulnerable to XSS via response.redirect()",
     "level": "LOW",
     "fix": "4.20.0"
    }
   ],
   "latest": "5.3.0",
   "exact": false,
   "version": "4.17.1",
   "gone": "",
   "behind": 1,
   "state": "bad",
   "fix": "4.20.0"
  },
  {
   "name": "lodash",
   "real": "lodash",
   "range": "4.17.15",
   "dev": false,
   "vulns": [
    {
     "id": "GHSA-p6mc-m468-83gw",
     "title": "Prototype Pollution in lodash",
     "level": "HIGH",
     "fix": "4.17.19"
    },
    {
     "id": "GHSA-r5fr-rjxr-66jc",
     "title": "lodash vulnerable to Code Injection via `_.template` imports key names",
     "level": "HIGH",
     "fix": "4.18.0"
    },
    {
     "id": "GHSA-35jh-r3h4-6jhm",
     "title": "Command Injection in lodash",
     "level": "HIGH",
     "fix": "4.17.21"
    },
    {
     "id": "GHSA-xxjr-mmjv-4gpg",
     "title": "Lodash has Prototype Pollution Vulnerability in `_.unset`, `_.omit`, and `_.pullAt` functions",
     "level": "MODERATE",
     "fix": "4.17.23"
    },
    {
     "id": "GHSA-29mw-wpgm-hmr9",
     "title": "Regular Expression Denial of Service (ReDoS) in lodash",
     "level": "MODERATE",
     "fix": "4.17.21"
    }
   ],
   "latest": "4.18.1",
   "exact": false,
   "version": "4.17.15",
   "gone": "",
   "behind": 0,
   "state": "bad",
   "fix": "4.18.0"
  },
  {
   "name": "request",
   "real": "request",
   "range": "2.88.2",
   "dev": false,
   "vulns": [
    {
     "id": "GHSA-p8p7-x288-28g6",
     "title": "Server-Side Request Forgery in Request",
     "level": "MODERATE",
     "fix": ""
    }
   ],
   "latest": "2.88.2",
   "exact": false,
   "version": "2.88.2",
   "gone": "request has been deprecated, see https://github.com/request/request/issues/3142",
   "behind": 0,
   "state": "bad",
   "fix": ""
  },
  {
   "name": "moment",
   "real": "moment",
   "range": "2.29.1",
   "dev": false,
   "vulns": [
    {
     "id": "GHSA-wc69-rhjr-hc9g",
     "title": "Moment.js vulnerable to Inefficient Regular Expression Complexity",
     "level": "HIGH",
     "fix": "2.29.4"
    },
    {
     "id": "GHSA-8hfj-j24r-96c4",
     "title": "Path Traversal: 'dir/../../filename' in moment.locale",
     "level": "HIGH",
     "fix": "2.29.2"
    }
   ],
   "latest": "2.31.0",
   "exact": false,
   "version": "2.29.1",
   "gone": "",
   "behind": 0,
   "state": "bad",
   "fix": "2.29.4"
  },
  {
   "name": "axios",
   "real": "axios",
   "range": "0.21.1",
   "dev": false,
   "vulns": [
    {
     "id": "GHSA-3g43-6gmg-66jw",
     "title": "axios Vulnerable to Credential Theft and Response Hijacking via Prototype Pollution Gadget in Config Merge",
     "level": "HIGH",
     "fix": "0.31.1"
    },
    {
     "id": "GHSA-43fc-jf86-j433",
     "title": "Axios is Vulnerable to Denial of Service via __proto__ Key in mergeConfig",
     "level": "HIGH",
     "fix": "0.30.3"
    },
    {
     "id": "GHSA-6chq-wfr3-2hj9",
     "title": "Axios: Header Injection via Prototype Pollution",
     "level": "HIGH",
     "fix": "0.31.1"
    },
    {
     "id": "GHSA-cph5-m8f7-6c5x",
     "title": "axios Inefficient Regular Expression Complexity vulnerability",
     "level": "HIGH",
     "fix": "0.21.2"
    },
    {
     "id": "GHSA-hfxv-24rg-xrqf",
     "title": "Axios: Regular Expression Denial of Service (ReDoS) via Cookie Name Injection",
     "level": "HIGH",
     "fix": "0.32.0"
    },
    {
     "id": "GHSA-j5f8-grm9-p9fc",
     "title": "Axios: Proxy-Authorization header leaks to redirect target when proxy is re-evaluated to direct connection",
     "level": "HIGH",
     "fix": "0.32.0"
    },
    {
     "id": "GHSA-p92q-9vqr-4j8v",
     "title": "Axios: Proxy-Authorization Credential Leak to Origin Server Across HTTP-to-HTTPS Redirect in Axios Node.js HTTP Adapter",
     "level": "HIGH",
     "fix": "0.32.0"
    },
    {
     "id": "GHSA-jr5f-v2jv-69x6",
     "title": "axios Requests Vulnerable To Possible SSRF and Credential Leakage via Absolute URL",
     "level": "HIGH",
     "fix": "0.30.0"
    },
    {
     "id": "GHSA-pf86-5x62-jrwf",
     "title": "Axios: Prototype Pollution Gadgets - Response Tampering, Data Exfiltration, and Request Hijacking",
     "level": "HIGH",
     "fix": "0.31.1"
    },
    {
     "id": "GHSA-pmwg-cvhr-8vh7",
     "title": "Axios: Incomplete Fix for CVE-2025-62718 — NO_PROXY Protection Bypassed via RFC 1122 Loopback Subnet (127.0.0.0/8) in Axios 1.15.0",
     "level": "HIGH",
     "fix": "0.31.1"
    },
    {
     "id": "GHSA-pjwm-pj3p-43mv",
     "title": "axios's shouldBypassProxy does not recognize IPv4-mapped IPv6 addresses, allowing NO_PROXY bypass (incomplete fix for CVE-2025-62718)",
     "level": "HIGH",
     "fix": "0.32.0"
    },
    {
     "id": "GHSA-26pv-57r2-4g6r",
     "title": "Axios: allowAbsoluteUrls bypass can redirect requests from a slash-only baseURL",
     "level": "MODERATE",
     "fix": "0.36.0"
    },
    {
     "id": "GHSA-5c9x-8gcm-mpgx",
     "title": "Axios' HTTP adapter-streamed uploads bypass maxBodyLength when maxRedirects: 0",
     "level": "MODERATE",
     "fix": "0.31.1"
    },
    {
     "id": "GHSA-3p68-rc4w-qgx5",
     "title": "Axios has a NO_PROXY Hostname Normalization Bypass that Leads to SSRF",
     "level": "MODERATE",
     "fix": "0.31.0"
    },
    {
     "id": "GHSA-62hf-57xw-28j9",
     "title": "Axios: unbounded recursion in toFormData causes DoS via deeply nested request data",
     "level": "MODERATE",
     "fix": "0.31.1"
    },
    {
     "id": "GHSA-898c-q2cr-xwhg",
     "title": "axios has DoS & Header Injection via Prototype Pollution Read-Side Gadgets in axios merge functions",
     "level": "MODERATE",
     "fix": "0.32.0"
    },
    {
     "id": "GHSA-7q8q-rj6j-mhjq",
     "title": "Axios: Nested axios option objects can consume polluted prototype values",
     "level": "MODERATE",
     "fix": "0.33.0"
    },
    {
     "id": "GHSA-fvcv-3m26-pcqx",
     "title": "Axios has Unrestricted Cloud Metadata Exfiltration via Header Injection Chain",
     "level": "MODERATE",
     "fix": "0.31.0"
    },
    {
     "id": "GHSA-mmx7-hfxf-jppx",
     "title": "Axios: Prototype pollution gadgets can alter axios request construction",
     "level": "MODERATE",
     "fix": "0.33.0"
    },
    {
     "id": "GHSA-m7pr-hjqh-92cm",
     "title": "Axios: no_proxy bypass via IP alias allows SSRF",
     "level": "MODERATE",
     "fix": "0.31.1"
    },
    {
     "id": "GHSA-vf2m-468p-8v99",
     "title": "Axios: HTTP adapter streamed responses bypass maxContentLength",
     "level": "MODERATE",
     "fix": "0.31.1"
    },
    {
     "id": "GHSA-xx6v-rp6x-q39c",
     "title": "Axios: XSRF Token Cross-Origin Leakage via Prototype Pollution Gadget in `withXSRFToken` Boolean Coercion",
     "level": "MODERATE",
     "fix": "0.31.1"
    },
    {
     "id": "GHSA-wf5p-g6vw-rhxx",
     "title": "Axios Cross-Site Request Forgery Vulnerability",
     "level": "MODERATE",
     "fix": "0.28.0"
    },
    {
     "id": "GHSA-w9j2-pvgh-6h63",
     "title": "Axios: Authentication Bypass via Prototype Pollution Gadget in `validateStatus` Merge Strategy",
     "level": "MODERATE",
     "fix": "0.31.1"
    },
    {
     "id": "GHSA-xhjh-pmcv-23jw",
     "title": "Axios: Null Byte Injection via Reverse-Encoding in AxiosURLSearchParams",
     "level": "LOW",
     "fix": "0.31.1"
    }
   ],
   "latest": "1.23.0",
   "exact": false,
   "version": "0.21.1",
   "gone": "",
   "behind": 1,
   "state": "bad",
   "fix": "0.36.0"
  },
  {
   "name": "react",
   "real": "react",
   "range": "16.14.0",
   "dev": false,
   "vulns": [],
   "latest": "19.3.1",
   "exact": false,
   "version": "16.14.0",
   "gone": "",
   "behind": 3,
   "state": "stale"
  },
  {
   "name": "react-dom",
   "real": "react-dom",
   "range": "16.14.0",
   "dev": false,
   "vulns": [],
   "latest": "19.3.1",
   "exact": false,
   "version": "16.14.0",
   "gone": "",
   "behind": 3,
   "state": "stale"
  },
  {
   "name": "uuid",
   "real": "uuid",
   "range": "3.4.0",
   "dev": false,
   "vulns": [
    {
     "id": "GHSA-w5hq-g745-h8pq",
     "title": "uuid: Missing buffer bounds check in v3/v5/v6 when buf is provided",
     "level": "MODERATE",
     "fix": "11.1.1"
    }
   ],
   "latest": "14.0.3",
   "exact": false,
   "version": "3.4.0",
   "gone": "",
   "behind": 11,
   "state": "bad",
   "fix": "11.1.1"
  },
  {
   "name": "left-pad",
   "real": "left-pad",
   "range": "1.3.0",
   "dev": false,
   "vulns": [],
   "latest": "1.3.0",
   "exact": false,
   "version": "1.3.0",
   "gone": "use String.prototype.padStart()",
   "behind": 0,
   "state": "dead"
  },
  {
   "name": "cors",
   "real": "cors",
   "range": "2.8.5",
   "dev": false,
   "vulns": [],
   "latest": "2.8.6",
   "exact": false,
   "version": "2.8.5",
   "gone": "",
   "behind": 0,
   "state": "ok"
  },
  {
   "name": "dotenv",
   "real": "dotenv",
   "range": "*",
   "dev": false,
   "vulns": [],
   "latest": "18.0.10",
   "exact": false,
   "version": "18.0.10",
   "gone": "",
   "behind": 0,
   "state": "ok"
  },
  {
   "name": "nanoid",
   "real": "nanoid",
   "range": "*",
   "dev": false,
   "vulns": [],
   "latest": "6.0.2",
   "exact": false,
   "version": "6.0.2",
   "gone": "",
   "behind": 0,
   "state": "ok"
  },
  {
   "name": "date-fns",
   "real": "date-fns",
   "range": "*",
   "dev": false,
   "vulns": [],
   "latest": "4.4.0",
   "exact": false,
   "version": "4.4.0",
   "gone": "",
   "behind": 0,
   "state": "ok"
  },
  {
   "name": "zod",
   "real": "zod",
   "range": "*",
   "dev": false,
   "vulns": [],
   "latest": "4.6.7",
   "exact": false,
   "version": "4.6.7",
   "gone": "",
   "behind": 0,
   "state": "ok"
  },
  {
   "name": "cookie",
   "real": "cookie",
   "range": "*",
   "dev": false,
   "vulns": [],
   "latest": "2.0.2",
   "exact": false,
   "version": "2.0.2",
   "gone": "",
   "behind": 0,
   "state": "ok"
  },
  {
   "name": "marked",
   "real": "marked",
   "range": "2.0.0",
   "dev": false,
   "vulns": [
    {
     "id": "GHSA-5v2h-r2cx-5xgj",
     "title": "Inefficient Regular Expression Complexity in marked",
     "level": "HIGH",
     "fix": "4.0.10"
    },
    {
     "id": "GHSA-rrrm-qjm4-v8hf",
     "title": "Inefficient Regular Expression Complexity in marked",
     "level": "HIGH",
     "fix": "4.0.10"
    }
   ],
   "latest": "18.4.5",
   "exact": false,
   "version": "2.0.0",
   "gone": "",
   "behind": 16,
   "state": "bad",
   "fix": "4.0.10"
  },
  {
   "name": "node-sass",
   "real": "node-sass",
   "range": "7.0.3",
   "dev": true,
   "vulns": [],
   "latest": "9.0.0",
   "exact": false,
   "version": "7.0.3",
   "gone": "Node Sass is no longer supported. Please use `sass` or `sass-embedded` instead.",
   "behind": 2,
   "state": "dead"
  },
  {
   "name": "chalk",
   "real": "chalk",
   "range": "4.1.2",
   "dev": true,
   "vulns": [],
   "latest": "6.0.1",
   "exact": false,
   "version": "4.1.2",
   "gone": "",
   "behind": 2,
   "state": "stale"
  },
  {
   "name": "prettier",
   "real": "prettier",
   "range": "*",
   "dev": true,
   "vulns": [],
   "latest": "3.10.3",
   "exact": false,
   "version": "3.10.3",
   "gone": "",
   "behind": 0,
   "state": "ok"
  },
  {
   "name": "vite",
   "real": "vite",
   "range": "*",
   "dev": true,
   "vulns": [],
   "latest": "8.4.6",
   "exact": false,
   "version": "8.4.6",
   "gone": "",
   "behind": 0,
   "state": "ok"
  },
  {
   "name": "typescript",
   "real": "typescript",
   "range": "*",
   "dev": true,
   "vulns": [],
   "latest": "7.1.2",
   "exact": false,
   "version": "7.1.2",
   "gone": "",
   "behind": 0,
   "state": "ok"
  }
 ]
};
