import React, { useState } from 'react';
import { AlertCircle, Link2Off, ExternalLink, Clock, FileText, Download, Zap } from 'lucide-react';

const DeadLinkAutopsy = () => {
  const [url, setUrl] = useState('');
  const [crawling, setCrawling] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');
  const [progress, setProgress] = useState('');

  const handleCrawl = async () => {
    if (!url) {
      setError('Please enter a URL');
      return;
    }

    try {
      new URL(url);
    } catch {
      setError('Please enter a valid URL (include http:// or https://)');
      return;
    }

    setCrawling(true);
    setError('');
    setResults(null);
    setProgress('Starting analysis...');

    try {
      setProgress('Sending request to backend...');
      
      const response = await fetch('/api/crawl', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          url: url,
          maxLinks: 50
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `API error: ${response.status}`);
      }

      setProgress('Processing results...');
      const data = await response.json();
      
      setProgress('Analysis complete!');
      setResults({
        scannedUrl: data.scannedUrl,
        totalDead: data.totalDead,
        deadLinks: data.deadLinks,
        timestamp: new Date().toISOString()
      });
    } catch (err) {
      setError(`Error: ${err.message}. Try the Quick Demo button or check if the URL is accessible.`);
    } finally {
      setCrawling(false);
      setProgress('');
    }
  };

  const loadDemoData = () => {
    const demoUrl = 'https://example-blog.com';
    setResults({
      scannedUrl: demoUrl,
      totalDead: 8,
      timestamp: new Date().toISOString(),
      deadLinks: [
        {
          url: `${demoUrl}/downloads/guide-2019.pdf`,
          status: 404,
          anchorText: 'Download Complete Guide',
          sourceUrl: demoUrl,
          wayback: {
            timestamp: '2019-08-15',
            url: 'https://web.archive.org/web/20190815/example.com/guide.pdf',
            status: '200'
          }
        },
        {
          url: `${demoUrl}/tools/calculator`,
          status: 404,
          anchorText: 'Try Our Calculator',
          sourceUrl: `${demoUrl}/resources`,
          wayback: {
            timestamp: '2020-03-22',
            url: 'https://web.archive.org/web/20200322/example.com/calc',
            status: '200'
          }
        },
        {
          url: 'https://defunct-startup.example/product',
          status: 'FAILED',
          anchorText: 'View Product Demo',
          sourceUrl: demoUrl,
          error: 'Connection failed - site may be down',
          wayback: {
            timestamp: '2018-11-10',
            url: 'https://web.archive.org/web/20181110/defunct-startup.example',
            status: '200'
          }
        },
        {
          url: `${demoUrl}/pricing-2020`,
          status: 410,
          anchorText: 'See 2020 Pricing',
          sourceUrl: `${demoUrl}/blog/announcement`,
          wayback: {
            timestamp: '2020-06-05',
            url: 'https://web.archive.org/web/20200605/example.com/pricing',
            status: '200'
          }
        },
        {
          url: `${demoUrl}/webinar-registration`,
          status: 404,
          anchorText: 'Register for Webinar',
          sourceUrl: demoUrl,
          wayback: {
            timestamp: '2021-01-20',
            url: 'https://web.archive.org/web/20210120/example.com/webinar',
            status: '200'
          }
        },
        {
          url: 'https://cdn.oldservice.net/library.js',
          status: 404,
          anchorText: 'Download Library',
          sourceUrl: `${demoUrl}/developers`,
          wayback: null
        },
        {
          url: `${demoUrl}/free-templates-2018`,
          status: 404,
          anchorText: 'Get Free Templates',
          sourceUrl: `${demoUrl}/freebies`,
          wayback: {
            timestamp: '2018-09-12',
            url: 'https://web.archive.org/web/20180912/example.com/templates',
            status: '200'
          }
        },
        {
          url: `${demoUrl}/old-api-docs`,
          status: 404,
          anchorText: 'API Documentation v1',
          sourceUrl: `${demoUrl}/docs`,
          wayback: {
            timestamp: '2017-04-30',
            url: 'https://web.archive.org/web/20170430/example.com/api',
            status: '200'
          }
        }
      ]
    });
  };

  const exportReport = () => {
    if (!results) return;

    const html = `
<!DOCTYPE html>
<html>
<head>
  <title>Dead-Link Autopsy Report - ${results.scannedUrl}</title>
  <style>
    body { font-family: system-ui; max-width: 1200px; margin: 40px auto; padding: 20px; background: #0f0f0f; color: #e0e0e0; }
    h1 { color: #ff4444; border-bottom: 2px solid #ff4444; padding-bottom: 10px; }
    .summary { background: #1a1a1a; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ff4444; }
    .dead-link { background: #1a1a1a; padding: 15px; margin: 15px 0; border-radius: 6px; border-left: 3px solid #ff4444; }
    .url { color: #ff6666; font-family: monospace; word-break: break-all; }
    .wayback { background: #2a2a2a; padding: 10px; margin-top: 10px; border-radius: 4px; }
    .status { display: inline-block; padding: 4px 8px; border-radius: 4px; font-weight: bold; font-size: 12px; }
    .status-404 { background: #ff4444; color: white; }
    .status-410 { background: #cc0000; color: white; }
    .status-failed { background: #ff8800; color: white; }
  </style>
</head>
<body>
  <h1>🔍 Dead-Link Autopsy Report</h1>
  <div class="summary">
    <p><strong>Scanned URL:</strong> ${results.scannedUrl}</p>
    <p><strong>Dead Links Found:</strong> ${results.totalDead}</p>
    <p><strong>Scan Date:</strong> ${new Date(results.timestamp).toLocaleString()}</p>
  </div>
  ${results.deadLinks.map((link, i) => `
    <div class="dead-link">
      <h3>💀 Dead Link #${i + 1}</h3>
      <p><strong>Status:</strong> <span class="status status-${link.status === 404 ? '404' : link.status === 410 ? '410' : 'failed'}">${link.status}</span></p>
      <p><strong>URL:</strong> <span class="url">${link.url}</span></p>
      <p><strong>Anchor Text:</strong> "${link.anchorText}"</p>
      <p><strong>Found on:</strong> ${link.sourceUrl}</p>
      ${link.wayback ? `
        <div class="wayback">
          <strong>🕰️ Wayback Machine Evidence:</strong><br>
          Last archived: ${link.wayback.timestamp}<br>
          <a href="${link.wayback.url}" target="_blank" style="color: #66aaff;">View archived version →</a>
        </div>
      ` : '<p><em>No archive found</em></p>'}
      ${link.error ? `<p style="color: #ff8800;"><em>${link.error}</em></p>` : ''}
    </div>
  `).join('')}
</body>
</html>`;

    const blob = new Blob([html], { type: 'text/html' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `dead-link-autopsy-${new Date().getTime()}.html`;
    a.click();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-red-950 to-gray-900 text-gray-100 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Link2Off className="w-12 h-12 text-red-500" />
            <h1 className="text-5xl font-bold bg-gradient-to-r from-red-500 to-orange-500 bg-clip-text text-transparent">
              Dead-Link Autopsy
            </h1>
          </div>
          <p className="text-gray-400 text-lg">Visual forensics for broken URLs • Find what died and why</p>
        </div>

        <div className="bg-gradient-to-br from-purple-900/40 to-blue-900/40 border border-purple-700/50 rounded-xl p-8 mb-8 text-center">
          <h2 className="text-2xl font-bold text-purple-300 mb-3">See It In Action</h2>
          <p className="text-gray-300 mb-6 max-w-2xl mx-auto">
            Click below to see how the tool analyzes broken links, extracts anchor text, 
            queries the Wayback Machine for historical data, and generates forensic reports.
          </p>
          <button
            onClick={loadDemoData}
            className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white text-lg font-semibold rounded-lg transition-all shadow-xl hover:shadow-purple-500/25 transform hover:scale-105"
          >
            <Zap className="w-6 h-6" />
            View Interactive Demo
          </button>
          <p className="text-gray-500 text-sm mt-4">
            Using representative data • No waiting required
          </p>
        </div>

        <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-6 mb-8">
          <div className="flex items-start gap-4">
            <AlertCircle className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
            <div className="flex-1 text-sm text-gray-400">
              <p className="mb-2">
                <strong className="text-gray-300">About Live Crawling:</strong> This version uses a backend API to crawl websites 
                without browser restrictions. When deployed to Vercel, it works on any public website.
              </p>
              <p>
                The serverless backend does the actual crawling, status checking, and Wayback Machine queries, 
                then returns results to the frontend.
              </p>
            </div>
          </div>
        </div>

        <details className="bg-gray-800 rounded-xl shadow-2xl border border-gray-700 mb-8">
          <summary className="px-8 py-4 cursor-pointer text-gray-300 hover:text-white transition-colors font-semibold">
            Try Live Crawling on Real Websites
          </summary>
          <div className="px-8 pb-8 pt-4">
            <p className="text-sm text-gray-400 mb-4">
              Uses backend API for real crawling. Works on any public website when deployed.
            </p>
            <div className="flex gap-4">
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://example.com or any blog/docs site"
                className="flex-1 px-6 py-4 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/20"
                disabled={crawling}
              />
              <button
                onClick={handleCrawl}
                disabled={crawling}
                className="px-8 py-4 bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 disabled:from-gray-700 disabled:to-gray-700 text-white font-semibold rounded-lg transition-all disabled:cursor-not-allowed shadow-lg hover:shadow-red-500/25"
              >
                {crawling ? (
                  <span className="flex items-center gap-2">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Scanning...
                  </span>
                ) : (
                  'Start Autopsy'
                )}
              </button>
            </div>
          
          {progress && (
            <div className="mt-4 p-3 bg-blue-900/20 border border-blue-700 rounded text-sm text-blue-300">
              {progress}
            </div>
          )}

          {error && (
            <div className="mt-4 p-4 bg-red-900/30 border border-red-700 rounded-lg flex items-center gap-2 text-red-200">
              <AlertCircle className="w-5 h-5" />
              {error}
            </div>
          )}

          <div className="mt-4 text-sm text-gray-500">
            <p>• Crawls up to 50 links per scan • Checks Wayback Machine for historical data</p>
            <p>• May take 30-60 seconds depending on site size</p>
          </div>
          </div>
        </details>

        {crawling && (
          <div className="text-center py-12">
            <div className="inline-block w-16 h-16 border-4 border-red-500 border-t-transparent rounded-full animate-spin mb-4" />
            <p className="text-xl text-gray-400">Performing forensic analysis...</p>
            <p className="text-sm text-gray-600 mt-2">{progress}</p>
          </div>
        )}

        {results && (
          <div className="space-y-6">
            <div className="bg-gradient-to-br from-red-900/40 to-orange-900/40 rounded-xl p-8 border border-red-700/50 shadow-xl">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h2 className="text-3xl font-bold text-red-400 mb-2">Crime Scene Report</h2>
                  <p className="text-gray-400">Scanned: {results.scannedUrl}</p>
                </div>
                <button
                  onClick={exportReport}
                  className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors shadow-lg"
                >
                  <Download className="w-5 h-5" />
                  Export Report
                </button>
              </div>

              <div className="grid grid-cols-3 gap-6">
                <div className="bg-gray-900/50 rounded-lg p-6 border border-gray-700">
                  <div className="text-4xl font-bold text-red-500 mb-2">{results.totalDead}</div>
                  <div className="text-gray-400">Dead Links Found</div>
                </div>
                <div className="bg-gray-900/50 rounded-lg p-6 border border-gray-700">
                  <div className="text-4xl font-bold text-orange-500 mb-2">
                    {results.deadLinks.filter(l => l.wayback).length}
                  </div>
                  <div className="text-gray-400">With Archive Data</div>
                </div>
                <div className="bg-gray-900/50 rounded-lg p-6 border border-gray-700">
                  <div className="text-4xl font-bold text-yellow-500 mb-2">
                    {results.deadLinks.filter(l => l.status === 404).length}
                  </div>
                  <div className="text-gray-400">404 Errors</div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-2xl font-bold text-gray-200 flex items-center gap-2">
                <FileText className="w-6 h-6 text-red-500" />
                Forensic Evidence ({results.totalDead} items)
              </h3>

              {results.deadLinks.length === 0 ? (
                <div className="bg-gray-800 rounded-lg p-12 text-center border border-gray-700">
                  <p className="text-xl text-green-400 mb-2">✓ No dead links found</p>
                  <p className="text-gray-500">This page appears to be healthy!</p>
                </div>
              ) : (
                results.deadLinks.map((link, idx) => (
                  <div
                    key={idx}
                    className="bg-gray-800 rounded-lg p-6 border-l-4 border-red-500 shadow-lg hover:shadow-xl transition-shadow"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl font-bold text-red-400">#{idx + 1}</span>
                        <span className={`px-3 py-1 rounded text-sm font-semibold ${
                          link.status === 404 ? 'bg-red-600' :
                          link.status === 410 ? 'bg-red-800' :
                          'bg-orange-600'
                        }`}>
                          {link.status}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <span className="text-gray-500 text-sm">Dead URL:</span>
                        <div className="mt-1 p-3 bg-gray-900 rounded font-mono text-sm text-red-400 break-all">
                          {link.url}
                        </div>
                      </div>

                      <div>
                        <span className="text-gray-500 text-sm">Anchor Text:</span>
                        <div className="mt-1 text-gray-300 italic">"{link.anchorText}"</div>
                      </div>

                      <div>
                        <span className="text-gray-500 text-sm">Found on:</span>
                        <div className="mt-1 text-blue-400 text-sm font-mono break-all">{link.sourceUrl}</div>
                      </div>

                      {link.error && (
                        <div className="p-3 bg-orange-900/30 border border-orange-700 rounded text-sm text-orange-300">
                          ⚠️ {link.error}
                        </div>
                      )}

                      {link.wayback ? (
                        <div className="mt-4 p-4 bg-blue-900/20 border border-blue-700 rounded-lg">
                          <div className="flex items-center gap-2 mb-2">
                            <Clock className="w-5 h-5 text-blue-400" />
                            <span className="font-semibold text-blue-400">Wayback Machine Evidence</span>
                          </div>
                          <div className="text-sm text-gray-300 space-y-1">
                            <p>Last archived: <span className="text-blue-300">{link.wayback.timestamp}</span></p>
                            <a
                              href={link.wayback.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-blue-400 hover:text-blue-300 transition-colors"
                            >
                              View archived snapshot
                              <ExternalLink className="w-4 h-4" />
                            </a>
                          </div>
                        </div>
                      ) : (
                        <div className="mt-4 p-4 bg-gray-900/50 border border-gray-700 rounded text-sm text-gray-500">
                          No archive found in Wayback Machine
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DeadLinkAutopsy;
