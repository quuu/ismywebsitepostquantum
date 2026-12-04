# Is my website post-quantum?

Live TLS 1.3 handshake probe and X.509 certificate chain inspector that scores any public website on post-quantum readiness: **[ismywebsitepostquantum.vercel.app](https://ismywebsitepostquantum.vercel.app)**.

This check is open source and based solely on observable network checks, derived from the best available public cryptographic guidance (NIST FIPS 203/204/205, IETF RFC 10024, and the December 2026 ONCD/NSA/CISA post-quantum transition advisories). MIT licensed and contributions are welcome.

---

## Scoring Algorithm (100 points)

TLS does two independent jobs: **scrambling traffic** (key exchange and protocol settings) and **proving website identity** (certificate authentication). Every domain is scored strictly on observable wire-level facts from a live TLS handshake and X.509 certificate chain inspection.

The total score is the sum of two pillars:

```text
Total Score (0–100) = Traffic Encryption (0–60) + Certificates (0–40)
```

Implementation: [`src/lib/scoring.ts`](./src/lib/scoring.ts) · Wire probe: [`src/lib/tls-probe.ts`](./src/lib/tls-probe.ts) · ASN.1 DER parser: [`src/lib/asn1.ts`](./src/lib/asn1.ts).

> **Note on public WebPKI certificates:** Post-quantum certificates are not yet available for public websites. Chrome has no immediate plan to add standalone ML-DSA X.509 roots to its main root store and instead targets **Merkle Tree Certificates** in a separate root store starting around Q3 2027. Because of this, **A+** (`97–100`) is reserved for full post-quantum certificates and is not reachable on the public web today. **A** (`88–96`) is the highest grade achievable for public websites right now.

### 1. Traffic Encryption (60 points)

Evaluated by sending a real raw TLS 1.3 `ClientHello` on port `443` containing a genuine `X25519MLKEM768` (`0x11ec`) key share (generated with `@noble/post-quantum` ML-KEM-768 + X25519) alongside `X25519` fallback, and advertising `X25519MLKEM768`, `SecP256r1MLKEM768`, `SecP384r1MLKEM1024`, pure `MLKEM1024`/`768`/`512`, `X25519Kyber768Draft00`, `X25519`, `P-256`, `P-384`, and `P-521`. Both `ServerHello` and `HelloRetryRequest` are parsed directly from the wire.

In parallel, separate raw `ClientHello` probes test:
- Whether deprecated `TLSv1.0` (`0x0301`) or `TLSv1.1` (`0x0302`) are accepted, and whether `TLSv1.2` (`0x0303`) is supported, to determine the server's minimum TLS version (`inconclusive` if a probe times out rather than assuming disabled).
- Whether non-forward-secret static RSA key exchange (`TLS_RSA_WITH_*`) is accepted on `TLSv1.2`.

#### Key Exchange (45 points)

| Negotiated Group | Wire ID | Points | Rationale |
| --- | --- | ---: | --- |
| `X25519MLKEM768`, `SecP256r1MLKEM768`, `SecP384r1MLKEM1024`, `MLKEM1024`/`768`/`512` | `0x11ec`, `0x11eb`, `0x11ed`, `0x0200–0x0202` | 45 | Standardized NIST ML-KEM hybrid (RFC 10024) or pure ML-KEM, protecting recorded traffic from known future decryption |
| `X25519Kyber768Draft00` | `0x6399` | 30 | Pre-standard Kyber draft, should be updated to standardized ML-KEM |
| `secp384r1` (`P-384`), `secp521r1` (`P-521`) | `0x0018`, `0x0019` | 18 | Larger classical curves accepted by NSA interim guidance (CNSA 1.0 specifies `P-384`, and the advisory also allows `P-521`), not yet PQ |
| `X25519`, `secp256r1` (`P-256`) | `0x001d`, `0x0017` | 0 | Classical 256-bit ECC key exchange excluded from the NSA's approved list, with independent analysis pointing to 256-bit curves as the primary concern |
| Other classical / non-PFS | n/a | 0 | No post-quantum or strong interim key exchange |

#### Protocol, Minimum Version & Forward Secrecy (15 points)

| Negotiated Protocol & Minimum Version | Points | Rationale |
| --- | ---: | --- |
| `TLSv1.3` with `TLSv1.2+` minimum (`TLSv1.0`/`TLSv1.1` disabled) | 15 | Modern TLS with mandatory forward secrecy and deprecated protocols (RFC 8996) disabled |
| `TLSv1.3`, with deprecated `TLSv1.0` or `TLSv1.1` still accepted | 5 | Deducts 10 pts until minimum TLS version is raised to `TLSv1.2+` |
| `TLSv1.2` with `ECDHE` forward secrecy (`TLSv1.2` min) | 8 | Classical forward secrecy, but cannot negotiate ML-KEM hybrids (`0` pts if `TLSv1.0`/`1.1` enabled) |
| Older TLS (`TLSv1.0`/`TLSv1.1` only) or non-PFS cipher suites | 0 | Deprecated protocol or lacks forward secrecy |

---

### 2. Certificates (Authentication Chain, 40 points)

Evaluated by inspecting the full presented X.509 DER certificate chain (leaf, intermediates, and root) and parsing exact `SubjectPublicKeyInfo` and `signatureAlgorithm` OIDs.

#### Algorithm Strength: Weakest Non-Root Link (28 points)

Authentication is only as strong as the weakest key in the chain, so the algorithm score is determined by the **weakest non-root certificate** across the leaf and all presented intermediates (for example, a `P-384` leaf signed by a `P-256` intermediate is scored as `P-256`).

| Weakest Non-Root Certificate in Chain | Points | Rationale |
| --- | ---: | --- |
| Full post-quantum chain (`ML-DSA` / `SLH-DSA`) | 28 | Standardized NIST post-quantum signatures across leaf and intermediates |
| Strong classical interim (`P-384`, `P-521`, `RSA-3072+`) | 24 | Aligns with NSA interim PKI guidance while public browsers prepare Merkle Tree Certificates |
| Classical `RSA-2048` | 18 | Most common classical certificate today (NSA guidance prefers `RSA-3072`/`P-384` and allows `RSA-2048` only for legacy roots, serving as a practical stopgap on the public web) |
| Non-CNSA ECC / EdDSA (`ECDSA P-256`, `Ed25519`, `Ed448`) | 6 | Excluded from the NSA's approved interim list, with independent analysis suggesting 256-bit curves are the main concern |
| Weak (`RSA < 2048`, `SHA-1`/`MD5` on leaf or intermediate), expired, or untrusted chain | 0–4 | Fails baseline trust or uses deprecated cryptography (`0` if expired/untrusted) |

#### Certificate Lifetime: Rotation Agility Proxy (12 points)

Certificate lifetime is largely set by the CA and serves as a proxy for automated issuance and rotation readiness. The CA/Browser Forum maximum lifetime is **200 days** in 2026 (dropping to **100 days** in March 2027 and **47 days** in 2029). Awarded only when the chain is valid and non-weak:

| Leaf Certificate Lifetime | Points |
| --- | ---: |
| `≤ 100` days (ready for the March 2027 CA/B Forum limit) | 12 |
| `101–200` days (within the current 200-day CA/B Forum limit) | 8 |
| `201–400` days | 4 |
| `> 400` days or invalid/expired chain | 0 |

---

### Letter Grades

| Grade | Score Range | What It Means |
| --- | --- | --- |
| **A+** | `97–100` | Full `ML-KEM` traffic + post-quantum certificate chain (not yet reachable on the public WebPKI) |
| **A** | `88–96` | `ML-KEM` traffic active (`TLSv1.2+` min) + strong interim (`P-384`/`RSA-3072+`) or short-lived `RSA-2048` chain |
| **A-** | `82–87` | `ML-KEM` traffic active + longer-lived `RSA-2048` chain |
| **B+** | `75–81` | `ML-KEM` traffic active + `P-256` leaf/intermediate, or `RSA-2048` with `TLSv1.0`/`1.1` still enabled |
| **B** | `65–74` | Partial post-quantum adoption (e.g. legacy Kyber draft, or `ML-KEM` + `P-256` with `TLSv1.0`/`1.1` enabled) |
| **C** | `50–64` | Classical TLS only with stronger interim curves or `RSA-2048` |
| **D** | `35–49` | Classical TLS only (e.g. `X25519` + `RSA-2048` cert) |
| **F** | `0–34` | Pure 256-bit ECC end-to-end (`X25519`/`P-256` key exchange + `P-256` chain) or broken/legacy TLS |

### Reference Benchmarks

| Example Posture | Traffic | Certificates | Total | Grade |
| --- | ---: | ---: | ---: | --- |
| `X25519MLKEM768` + `ML-DSA` chain (90d) | 60 / 60 | 40 / 40 | 100 | **A+** |
| `X25519MLKEM768` + `P-384` / `RSA-3072` chain (90d) | 60 / 60 | 36 / 40 | 96 | **A** |
| `X25519MLKEM768` + `RSA-2048` chain (90d) | 60 / 60 | 30 / 40 | 90 | **A** |
| `X25519MLKEM768` (`TLSv1.0` min) + `RSA-2048` (90d) | 50 / 60 | 30 / 40 | 80 | **B+** |
| `X25519MLKEM768` + `ECDSA P-256` chain (90d) | 60 / 60 | 18 / 40 | 78 | **B+** |
| `X25519MLKEM768` (`TLSv1.0` min) + `ECDSA P-256` (90d) | 50 / 60 | 18 / 40 | 68 | **B** |
| `X25519` + `RSA-2048` (200d) | 15 / 60 | 26 / 40 | 41 | **D** |
| `X25519` + `ECDSA P-256` (90d) | 15 / 60 | 18 / 40 | 33 | **F** |
| `X25519` + `ECDSA P-256` (365d) | 15 / 60 | 10 / 40 | 25 | **F** |

---

## Caching, Abuse Protection, and JSON API

- **Vercel Runtime Cache (`@vercel/functions`):** Complete scan results are cached regionally for 5 minutes per normalized domain so repeated checks do not hammer target origins. Inconclusive or partial probes are not cached.
- **Vercel BotID (`botid`):** Fresh scan submissions (`POST /api/check`) are verified with `checkBotId()`, failing closed in production.
- **SSRF protection:** The probe resolves DNS once, rejects private, loopback, link-local, NAT64 (`64:ff9b::/96`), documentation/test, and reserved IP ranges, and pins all outbound sockets to the validated IP.
- **JSON view:** Recently scanned domains can be read directly via `GET /api/check?domain=vercel.com` from Runtime Cache.
- **Markdown for agents:** Every page negotiates `Accept: text/markdown` ([acceptmarkdown.com](https://acceptmarkdown.com)) in [`src/proxy.ts`](./src/proxy.ts), including `/<domain>` (cached result) and Markdown 404s. Page copy lives in [`src/lib/site-content.ts`](./src/lib/site-content.ts) and renders to both HTML and Markdown.

## Local Development

```bash
pnpm install
pnpm dev
pnpm test
```

Open `http://localhost:3000`.

## Contributing

Issues and pull requests are welcome, especially around:
- New post-quantum TLS named groups or certificate OIDs (e.g. Merkle Tree Certificates, Composite signatures, `ML-DSA` variants)
- Edge CDN / provider detection accuracy (outermost TLS-terminating CDN headers must always take precedence over forwarded origin headers)
- Scoring rubric refinements as NIST, IETF, CA/Browser Forum, and browser WebPKI timelines evolve

## License

[MIT](./LICENSE)
