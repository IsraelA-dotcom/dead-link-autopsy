import axios from 'axios';
import * as cheerio from 'cheerio';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { url, maxLinks = 50 } = req.body;

    if (!url) {
      return res.status(400).json({ error: 'URL is required' });
    }

    const response = await axios.get(url, {
      timeout: 10000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });

    const $ = cheerio.load(response.data);
    const links = [];
    const deadLinks = [];

    $('a[href]').each((i, elem) => {
      if (links.length >= maxLinks) return false;
      
      let href = $(elem).attr('href');
      const text = $(elem).text().trim() || '[no text]';

      if (!href || href.startsWith('javascript:') || href.startsWith('mailto:') || href.startsWith('#')) {
        return;
      }

      if (!href.startsWith('http')) {
        try {
          href = new URL(href, url).href;
        } catch {
          return;
        }
      }

      links.push({ url: href, text });
    });

    for (const link of links.slice(0, maxLinks)) {
      try {
        const linkResponse = await axios.head(link.url, {
          timeout: 5000,
          maxRedirects: 5,
          validateStatus: () => true
        });

        if (linkResponse.status === 404 || linkResponse.status === 410) {
          const wayback = await getWaybackSnapshot(link.url);

          deadLinks.push({
            url: link.url,
            status: linkResponse.status,
            anchorText: link.text,
            sourceUrl: url,
            wayback: wayback
          });
        }
      } catch (err) {
        const wayback = await getWaybackSnapshot(link.url);
        
        deadLinks.push({
          url: link.url,
          status: 'FAILED',
          anchorText: link.text,
          sourceUrl: url,
          wayback: wayback,
          error: 'Connection failed'
        });
      }
    }

    return res.status(200).json({
      scannedUrl: url,
      totalLinks: links.length,
      totalDead: deadLinks.length,
      deadLinks: deadLinks
    });

  } catch (error) {
    console.error('Crawl error:', error);
    return res.status(500).json({ 
      error: 'Failed to crawl website',
      message: error.message 
    });
  }
}

async function getWaybackSnapshot(url) {
  try {
    const cdxUrl = `https://web.archive.org/cdx/search/cdx?url=${encodeURIComponent(url)}&limit=1&output=json&fl=timestamp,original,statuscode`;
    const response = await axios.get(cdxUrl, { timeout: 5000 });

    if (response.data.length < 2) return null;

    const [timestamp, original, statuscode] = response.data[1];
    return {
      timestamp: `${timestamp.slice(0,4)}-${timestamp.slice(4,6)}-${timestamp.slice(6,8)}`,
      url: `https://web.archive.org/web/${timestamp}/${original}`,
      status: statuscode
    };
  } catch {
    return null;
  }
}
