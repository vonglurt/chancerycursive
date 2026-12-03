# Security

## Reporting a problem

Please report security problems privately: open the repository's **Security** tab and choose **Report a vulnerability**. You'll get a reply as soon as possible. Please don't open a public issue for a security problem.

## What is covered

| Part | Notes |
| --- | --- |
| The website (`index.html`, `js/`) | Runs only its own files: a Content Security Policy blocks outside scripts, and the PDF libraries and interface fonts are served from this site. Nothing is tracked; settings stay in your browser. |
| Font files (`fonts/`) | Static font data, under the MIT License or the SIL OFL 1.1 ([details](fonts/LICENSE.md)). The PostScript files (`.pfa`, `.ps`) are programs for a printer; the LaserWriter download file uses the printer's `exitserver` with the factory password `0`. |
| Release downloads | Checked by the signed `SHA256SUMS` on each release (below). |

Fixes go into `main` and the next release.

## Verifying a download

Each release has `SHA256SUMS`, the SHA-256 checksum of every file, and `SHA256SUMS.sig`, a signature over that list made with the SSH key that signs this repository's commits. The public key is in [`docs/allowed_signers`](docs/allowed_signers) (fingerprint `SHA256:t05pAsHnGrmmJ4kK9I2Nqs4o9cnkH2xaZ8SzUYwfPqk`).

In the folder with your downloads:

```sh
shasum -a 256 -c SHA256SUMS --ignore-missing     # or: sha256sum -c SHA256SUMS --ignore-missing
ssh-keygen -Y verify -f allowed_signers -I vonglurt -n file -s SHA256SUMS.sig < SHA256SUMS
```

The first line should print `OK` for each file you have; the second, `Good "file" signature for vonglurt`.

## Third-party code

| Component | Version | License | Where |
| --- | --- | --- | --- |
| jsPDF | 2.5.1 | MIT | `js/vendor/jspdf.umd.min.js` |
| svg2pdf.js | 2.2.3 | MIT | `js/vendor/svg2pdf.umd.min.js` |
| Clipper (JavaScript) | 6.4.2 | Boost Software License 1.0 (includes JSBN, BSD-style) | `js/vendor/clipper.js` |
| EB Garamond | Google Fonts, variable | SIL OFL 1.1 | `assets/ui-fonts/` |
| IBM Plex Sans | Google Fonts, variable | SIL OFL 1.1 | `assets/ui-fonts/` |

License texts sit next to each file.
