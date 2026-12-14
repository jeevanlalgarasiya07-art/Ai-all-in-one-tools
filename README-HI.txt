# JEEVAN AI TOOLS — Starter Website

## Included working features
- Photo compressor (JPEG output and quality control)
- Photo resize by pixel dimensions
- JPG / PNG / WebP conversion
- Multiple photos to multi-page PDF
- PDF pages to JPG
- Merge PDFs
- Extract one PDF page
- Website/text QR generator (PNG download)
- Basic passport-ratio crop

## Not yet connected
- AI background removal: the page explains the model/API integration point. It is not falsely presented as working.
- Advanced AI upscaling, OCR, background changer and bulk tools are planned additions.

## Run locally
1. Unzip this folder.
2. Open `index.html` in Chrome/Edge while connected to the internet.
3. For best results, serve the folder with a local static server (for example VS Code Live Server).

Libraries are loaded from CDN, so the first load needs internet. File processing is performed in the browser for the implemented tools. Very large files may exceed device memory.

## Publish free with Cloudflare Pages
1. Create/sign in to a GitHub account.
2. Create a new public or private repository named `jeevan-ai-tools`.
3. Upload all files in this folder to the repository root (index.html must be at root).
4. Sign in to Cloudflare and open Workers & Pages → Create → Pages → Connect to Git.
5. Select the repository. Framework preset: None. Build command: leave blank. Build output directory: `/` (or `.` if prompted).
6. Deploy. Cloudflare will provide a `*.pages.dev` address.
7. Test every tool on a phone and desktop.

## Before public launch
- Replace `YOUR-EMAIL@example.com` in index.html with your real support email.
- Add your real business/contact details and review Privacy Policy and Terms.
- Add analytics only after updating the privacy notice and consent requirements applicable to your audience.
- Apply for AdSense only after the site has useful original content, clear navigation, contact details, and compliant policies. Approval and earnings are not guaranteed.
- Do not advertise the background remover or other unfinished features as working until implemented and tested.

## Costs
This starter can be hosted on a free static hosting tier. Free tiers have usage limits and can change. A custom domain, advanced AI inference/API, paid storage, or high-volume server processing may cost money.
