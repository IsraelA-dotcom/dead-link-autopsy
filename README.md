# 🔍 Dead-Link Autopsy

Visual forensics tool for identifying and investigating broken URLs on any website.

## Features

- 🔎 Crawls websites and identifies broken links (404, 410 errors)
- 🕰️ Integrates with Wayback Machine to show historical snapshots
- 📊 Extracts anchor text and source context
- 📥 Exports standalone HTML forensic reports
- ⚡ Serverless backend for unrestricted crawling

## Tech Stack

- **Frontend:** React, Tailwind CSS, Lucide Icons
- **Backend:** Vercel Serverless Functions (Node.js)
- **APIs:** Wayback Machine CDX API
- **Libraries:** Axios, Cheerio

## Live Demo

[View Live Site](https://your-project.vercel.app)

## Local Development

```bash
npm install
npm run dev
Open http://localhost:5173
Deployment
Deployed on Vercel with automatic CI/CD from GitHub.
How It Works
User submits a URL
Backend serverless function fetches the page
Cheerio parses HTML and extracts all links
Each link is checked for status (HEAD request)
For broken links, Wayback Machine is queried
Results returned with forensic analysis
Future Enhancements
[ ] Scheduled monitoring
[ ] Email alerts
[ ] Chrome extension version
[ ] Historical trend analysis
