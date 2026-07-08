const express = require('express');
const puppeteer = require('puppeteer');
const cheerio = require('cheerio');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// UI Dashboard Frontend HTML/CSS/JS (FIXED & FULLY MAPPED TO NEW METRICS)
app.get('/', (req, res) => {
    res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>JS & Next.js SEO Live Auditor</title>
        <style>
            :root {
                --bg-main: #0f172a;
                --bg-card: #1e293b;
                --accent: #38bdf8;
                --text-main: #f8fafc;
                --text-muted: #94a3b8;
                --success: #4ade80;
                --danger: #f87171;
                --warning: #fbbf24;
            }
            * { box-sizing: border-box; margin: 0; padding: 0; }
            body { font-family: 'Segoe UI', Arial, sans-serif; background: var(--bg-main); color: var(--text-main); padding: 40px 20px; }
            .container { max-width: 1100px; margin: 0 auto; }
            header { text-align: center; margin-bottom: 40px; }
            header h1 { font-size: 2.5rem; color: var(--text-main); margin-bottom: 10px; }
            header p { color: var(--text-muted); }
            .search-box { display: flex; gap: 10px; background: var(--bg-card); padding: 15px; border-radius: 12px; box-shadow: 0 10px 25px rgba(0,0,0,0.3); margin-bottom: 30px; }
            input { flex: 1; padding: 15px; border: 1px solid #334155; border-radius: 8px; background: #0f172a; color: white; font-size: 1rem; }
            input:focus { border-color: var(--accent); outline: none; }
            button { background: var(--accent); color: #0f172a; border: none; padding: 0 30px; border-radius: 8px; font-weight: bold; cursor: pointer; font-size: 1rem; transition: all 0.2s; }
            button:hover { opacity: 0.9; transform: translateY(-1px); }
            .loading { display: none; text-align: center; font-size: 1.2rem; color: var(--accent); margin: 20px 0; }
            .results { display: none; background: var(--bg-card); border-radius: 12px; padding: 30px; box-shadow: 0 10px 25px rgba(0,0,0,0.3); }
            .meta-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 20px; margin-bottom: 30px; }
            .card { background: #0f172a; padding: 20px; border-radius: 8px; border: 1px solid #334155; }
            .card h3 { font-size: 0.9rem; color: var(--text-muted); margin-bottom: 5px; text-transform: uppercase; }
            .card p { font-size: 1.1rem; font-weight: 600; word-break: break-all; }
            .pass { color: var(--success); }
            .fail { color: var(--danger); }
            .warn { color: var(--warning); }
            .issue-list { margin-top: 20px; list-style: none; }
            .issue-item { padding: 15px; background: #1e293b; border-left: 5px solid; border-radius: 4px; margin-bottom: 12px; font-size: 0.95rem; background: #0f172a; }
            .issue-fail { border-left-color: var(--danger); }
            .issue-warn { border-left-color: var(--warning); }
            
            /* Styles for Tables */
            .table-section { margin-top: 30px; background: #0f172a; border-radius: 8px; padding: 20px; border: 1px solid #334155; }
            .table-section h3 { font-size: 1.2rem; color: var(--accent); margin-bottom: 15px; }
            table { width: 100%; border-collapse: collapse; text-align: left; margin-bottom: 20px; font-size: 0.95rem; }
            th, td { padding: 12px; border-bottom: 1px solid #1e293b; }
            th { background: #1e293b; color: var(--text-main); text-transform: uppercase; font-size: 0.8rem; letter-spacing: 0.05em; }
            tr:hover td { background: rgba(56, 189, 248, 0.05); }

            .copy-btn { background: #22c55e; color: white; padding: 10px 20px; margin-bottom: 15px; font-size: 0.9rem; border: none; border-radius: 6px; cursor: pointer; font-weight: bold;}
            .copy-btn:hover { background: #16a34a; }
            textarea { width: 100%; height: 350px; background: #020617; color: #38bdf8; font-family: monospace; padding: 15px; border-radius: 8px; border: 1px solid #334155; resize: vertical; }
        </style>
    </head>
    <body>
        <div class="container">
            <header>
                <h1>JS & Next.js SEO Auditor</h1>
                <p>Advanced diagnostic crawler evaluating dynamic JavaScript payload processing architectures</p>
            </header>
            
            <div class="search-box">
                <input type="url" id="targetUrl" placeholder="https://example.com" required value="https://">
                <button onclick="runAudit()">Audit URL</button>
            </div>

            <div class="loading" id="loading">🕵️‍♂️ Activating Headless Browser Platform... Settling Full Network Payload Layers...</div>

            <div class="results" id="results">
                <h2 style="margin-bottom: 20px; color: var(--accent);">SEO Core Analysis Metrics</h2>
                <div class="meta-grid">
                    <div class="card"><h3>Title</h3><p id="resTitle">-</p></div>
                    <div class="card"><h3>Meta Description</h3><p id="resDesc">-</p></div>
                    <div class="card"><h3>Total Load Time</h3><p id="resTime" style="font-size: 1.5rem;">-</p></div>
                </div>
                <div class="meta-grid">
                    <div class="card"><h3>H1 Tag Count</h3><p id="resH1">-</p></div>
                    <div class="card"><h3>Images Log</h3><p id="resImages">-</p></div>
                    <div class="card"><h3>Internal / External Links</h3><p id="resLinks">-</p></div>
                </div>
                <div class="meta-grid">
                    <div class="card"><h3>Next.js Signature Mapped</h3><p id="resFramework">-</p></div>
                    <div class="card"><h3>__NEXT_DATA__ Data Block Size</h3><p id="resNextData">-</p></div>
                    <div class="card"><h3>Hydration API Requests Count</h3><p id="resApiCount">-</p></div>
                </div>

                <h3 style="margin-top: 30px; margin-bottom: 15px; border-bottom: 2px solid #334155; padding-bottom: 5px;">Critical Errors & Warnings Detected</h3>
                <ul class="issue-list" id="issuesList"></ul>

                <div id="pageObjectsTest" style="margin-top: 40px;">
                    <h2 style="margin-bottom: 5px; color: var(--accent);">Page Objects Test Breakdowns</h2>
                    <p id="httpRequestsNotice" style="font-weight: 600; margin-bottom: 20px;"></p>

                    <div class="table-section">
                        <h3>Content Size by Content Type</h3>
                        <table id="tableSizeType">
                            <thead>
                                <tr><th>Content Type</th><th>Percent</th><th>Size</th></tr>
                            </thead>
                            <tbody></tbody>
                        </table>
                    </div>

                    <div class="table-section">
                        <h3>Requests by Content Type</h3>
                        <table id="tableReqsType">
                            <thead>
                                <tr><th>Content Type</th><th>Percent</th><th>Requests</th></tr>
                            </thead>
                            <tbody></tbody>
                        </table>
                    </div>

                    <div class="table-section">
                        <h3>Content Size by Domain</h3>
                        <table id="tableSizeDomain">
                            <thead>
                                <tr><th>Domain</th><th>Percent</th><th>Size</th></tr>
                            </thead>
                            <tbody></tbody>
                        </table>
                    </div>

                    <div class="table-section">
                        <h3>Requests by Domain</h3>
                        <table id="tableReqsDomain">
                            <thead>
                                <tr><th>Domain</th><th>Percent</th><th>Requests</th></tr>
                            </thead>
                            <tbody></tbody>
                        </table>
                    </div>
                </div>

                <h3 style="margin-top: 40px; margin-bottom: 10px; color: var(--success);">Raw JSON Report Structure (Share with AI)</h3>
                <button class="copy-btn" onclick="copyJsonReport()">Copy JSON Payload Data</button>
                <textarea id="rawJsonArea" readonly></textarea>
            </div>
        </div>

        <script>
            // Helper function to dynamically append dynamic table row components
            function populateTable(tableId, dataArray, keys, isSize = false) {
                const tbody = document.querySelector(\`#\${tableId} tbody\`);
                tbody.innerHTML = "";
                dataArray.forEach(item => {
                    const tr = document.createElement('tr');
                    const val = isSize ? formatBytes(item[keys[2]]) : item[keys[2]];
                    tr.innerHTML = \`<td>\${item[keys[0]]}</td><td>\${item[keys[1]]}%</td><td>\${val}</td>\`;
                    tbody.appendChild(tr);
                });
            }

            function formatBytes(bytes) {
                if (bytes === 0) return '0 B';
                const k = 1024;
                const sizes = ['B', 'Kb', 'Mb', 'Gb'];
                const i = Math.floor(Math.log(bytes) / Math.log(k));
                return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
            }

            async function runAudit() {
                const url = document.getElementById('targetUrl').value;
                const loading = document.getElementById('loading');
                const results = document.getElementById('results');
                const issuesList = document.getElementById('issuesList');
                
                if(!url || url === "https://" || url === "") return alert("Please enter a valid URL target asset");
                
                loading.style.display = "block";
                results.style.display = "none";
                issuesList.innerHTML = "";

                try {
                    const response = await fetch('/api/audit', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ url })
                    });
                    const resData = await response.json();
                    
                    if(!resData.success) {
                        alert("Crawler Engine Exception: " + resData.message);
                        return;
                    }

                    // Map Metrics Data Model
                    document.getElementById('resTitle').innerText = resData.seoElements.title || "Missing Element Tag";
                    document.getElementById('resDesc').innerText = resData.seoElements.metaDescription || "Missing Element Tag";
                    
                    const timeEl = document.getElementById('resTime');
                    timeEl.innerText = resData.metrics.totalLoadTimeMs + " ms";
                    timeEl.className = resData.metrics.totalLoadTimeMs > 4000 ? "fail" : "pass";

                    document.getElementById('resH1').innerText = resData.seoElements.headingStructure.h1Count;
                    document.getElementById('resH1').className = resData.seoElements.headingStructure.h1Count === 1 ? "pass" : "fail";
                    
                    document.getElementById('resImages').innerText = resData.mediaAndLinks.images.missingAltCount + " / " + resData.mediaAndLinks.images.totalCount + " missing alt";
                    document.getElementById('resLinks').innerText = "Internal: " + resData.mediaAndLinks.links.internalCount + " | External: " + resData.mediaAndLinks.links.externalCount;
                    
                    document.getElementById('resFramework').innerHTML = resData.nextJsSpecifics.detectedNextFramework ? '<span class="pass">True (Next.js Found)</span>' : '<span class="warn">False (Plain Client Environment)</span>';
                    document.getElementById('resNextData').innerText = resData.nextJsSpecifics.nextDataJsonLengthBytes + " bytes";
                    document.getElementById('resApiCount').innerText = resData.metrics.apiRequestsFiredDuringHydration + " backend calls";

                    // Map Issue Arrays Semantic Elements
                    if(resData.diagnostics.criticalErrors.length === 0 && resData.diagnostics.warnings.length === 0) {
                        issuesList.innerHTML = '<li class="issue-item pass" style="border-left-color: var(--success)">✓ Bravo! Zero structural crawling blockers detected on this layout level.</li>';
                    } else {
                        resData.diagnostics.criticalErrors.forEach(err => {
                            const li = document.createElement('li');
                            li.className = 'issue-item issue-fail';
                            li.innerHTML = \`<strong>[CRITICAL ERROR] \${err.error}</strong><br><span style="color: var(--text-muted);">Impact:</span> \${err.impact}<br><span style="color: var(--accent);">Resolution:</span> \${err.resolution}\`;
                            issuesList.appendChild(li);
                        });

                        resData.diagnostics.warnings.forEach(warn => {
                            const li = document.createElement('li');
                            li.className = 'issue-item issue-warn';
                            li.innerHTML = \`<strong>[WARNING]</strong> \${warn.warning}<br><span style="color: var(--accent);">Resolution:</span> \${warn.resolution}\`;
                            issuesList.appendChild(li);
                        });
                    }

                    // Map Page Objects Feature UI Components
                    const po = resData.pageObjectsTest;
                    const noticeEl = document.getElementById('httpRequestsNotice');
                    if(po.totalRequests > 20) {
                        noticeEl.innerHTML = \`<span class="fail">⚠️ This webpage is using more than 20 HTTP requests (\${po.totalRequests} total), which can slow down page loading and negatively impact user experience!</span>\`;
                    } else {
                        noticeEl.innerHTML = \`<span class="pass">✓ Great! This page optimized payload delivery into safe bounds (\${po.totalRequests} requests).</span>\`;
                    }

                    populateTable('tableSizeType', po.contentSizeByType, ['contentType', 'percent', 'size'], true);
                    populateTable('tableReqsType', po.requestsByType, ['contentType', 'percent', 'requests'], false);
                    populateTable('tableSizeDomain', po.contentSizeByDomain, ['domain', 'percent', 'size'], true);
                    populateTable('tableReqsDomain', po.requestsByDomain, ['domain', 'percent', 'requests'], false);

                    // Populate JSON Area Output 
                    document.getElementById('rawJsonArea').value = JSON.stringify(resData, null, 4);
                    results.style.display = "block";

                } catch (err) {
                    console.error(err);
                    alert("Failed to compile connection requests to node server proxy engine.");
                } finally {
                    loading.style.display = "none";
                }
            }

            window.copyJsonReport = function() {
                const copyText = document.getElementById("rawJsonArea");
                copyText.select();
                copyText.setSelectionRange(0, 99999);
                navigator.clipboard.writeText(copyText.value);
                alert("Deep-dive JSON Audit Engine data compiled to clipboard!");
            }
        </script>
    </body>
    </html>
    `);
});

// Live SEO Audit API using Headless Browser Crawling Architecture
app.post('/api/audit', async (req, res) => {
    const { url } = req.body;
    if (!url) return res.status(400).json({ success: false, message: "URL required" });

    let browser;
    try {
        const startTime = Date.now();

        browser = await puppeteer.launch({
            headless: 'new',
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });

        const page = await browser.newPage();
        await page.setUserAgent('Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)');

        // Intercept network requests to calculate internal metrics
        let apiRequestsCount = 0;
        let totalPayloadSize = 0;

        // Data Objects tracking allocations for the Page Objects feature
        const typeBreakdown = {
            image: { size: 0, count: 0 },
            javascript: { size: 0, count: 0 },
            css: { size: 0, count: 0 },
            html: { size: 0, count: 0 },
            font: { size: 0, count: 0 },
            other: { size: 0, count: 0 }
        };
        const domainBreakdown = {};
        let grandTotalRequests = 0;
        let grandTotalSizeCalculated = 0;

        page.on('response', response => {
            const reqUrl = response.url();
            if (reqUrl.includes('/api/')) apiRequestsCount++;
            
            // Extract Origin Domain
            let host = 'unknown';
            try {
                host = new URL(reqUrl).hostname;
            } catch (e) {}

            // Determine Content MIME type mapping group
            const contentTypeHeader = response.headers()['content-type'] || '';
            let mappedType = 'other';
            
            if (contentTypeHeader.includes('image')) mappedType = 'image';
            else if (contentTypeHeader.includes('javascript') || contentTypeHeader.includes('ecmascript')) mappedType = 'javascript';
            else if (contentTypeHeader.includes('css')) mappedType = 'css';
            else if (contentTypeHeader.includes('html')) mappedType = 'html';
            else if (contentTypeHeader.includes('font') || contentTypeHeader.includes('woff')) mappedType = 'font';

            // Extract Response size length
            let size = 0;
            try {
                const headers = response.headers();
                if (headers['content-length']) {
                    size = parseInt(headers['content-length'], 10);
                    totalPayloadSize += size;
                }
            } catch (e) { }

            // Aggregate metrics counters
            grandTotalRequests++;
            grandTotalSizeCalculated += size;

            // Increment Type Maps
            typeBreakdown[mappedType].count++;
            typeBreakdown[mappedType].size += size;

            // Increment Domain Maps
            if (!domainBreakdown[host]) {
                domainBreakdown[host] = { size: 0, count: 0 };
            }
            domainBreakdown[host].count++;
            domainBreakdown[host].size += size;
        });

        // Navigate and wait for complete hydration settlement
        const navResponse = await page.goto(url, { waitUntil: 'networkidle0', timeout: 45000 });
        const loadTimeMs = Date.now() - startTime;

        const html = await page.content();
        const $ = cheerio.load(html);

        // 1. Basic Metadata
        const title = $('title').text().trim();
        const metaDescription = $('meta[name="description"]').attr('content')?.trim() || "";

        // 2. Open Graph (Social Meta Setup)
        const ogTitle = $('meta[property="og:title"]').attr('content') || "";
        const ogDescription = $('meta[property="og:description"]').attr('content') || "";
        const ogImage = $('meta[property="og:image"]').attr('content') || "";

        // 3. Structural Headings Profile
        const headings = { h1: [], h2: [], h3: [] };
        $('h1').each((i, el) => headings.h1.push($(el).text().trim()));
        $('h2').each((i, el) => headings.h2.push($(el).text().trim()));
        $('h3').each((i, el) => headings.h3.push($(el).text().trim()));

        // 4. Image & Media Deep Dive
        let totalImages = 0;
        const missingAltImages = [];
        $('img').each((i, el) => {
            totalImages++;
            const src = $(el).attr('src') || $(el).attr('imagesrcset') || "unknown";
            if (!$(el).attr('alt')) {
                missingAltImages.push({ index: i, src: src.substring(0, 100) });
            }
        });

        // 5. Internal vs External Link Architecture
        const internalLinks = [];
        const externalLinks = [];
        $('a').each((i, el) => {
            const href = $(el).attr('href');
            if (href) {
                if (href.startsWith('/') || href.includes(url.replace('https://', '').replace('http://', ''))) {
                    internalLinks.push(href);
                } else if (href.startsWith('http')) {
                    externalLinks.push(href);
                }
            }
        });

        // 6. Next.js Hydration Inspection
        const hasNextData = $('#__NEXT_DATA__').length > 0;
        let nextDataSizePayload = 0;
        if (hasNextData) {
            nextDataSizePayload = $('#__NEXT_DATA__').html().length;
        }

        // 7. Advanced Automated Issue Audit Engine
        const criticalErrors = [];
        const warnings = [];

        if (loadTimeMs > 4000) {
            criticalErrors.push({
                error: "Extreme JS Hydration Delay",
                impact: "Googlebot likely cuts execution early due to high loading times, causing your pages to be completely ignored.",
                resolution: "Implement Next.js Incremental Static Regeneration (ISR) or Server-Side Rendering (SSR). Avoid blocking fetches in useEffect on the client side."
            });
        }

        if (!title) criticalErrors.push({ error: "Missing Title Tag", impact: "Severe indexation blocker.", resolution: "Add a static or dynamic alternative title." });
        if (!metaDescription) criticalErrors.push({ error: "Missing Meta Description", impact: "Reduces Click-Through-Rate (CTR).", resolution: "Implement a concise metadata layout block." });
        if (headings.h1.length === 0) criticalErrors.push({ error: "Missing Heading Level 1", impact: "Semantic structure unreadable.", resolution: "Wrap your main brand or category title in an <h1> tag." });
        if (headings.h1.length > 1) warnings.push({ warning: "Multiple H1 tags discovered", resolution: "Consolidate your semantic workflow down to a single master page header." });

        if (!ogTitle || !ogDescription) {
            warnings.push({ warning: "Missing Open Graph Social Architecture", resolution: "Add og:title and og:description properties for valid social crawling configurations." });
        }

        if (missingAltImages.length > 0) {
            warnings.push({ warning: `Missing Alt Attributes found on ${missingAltImages.length} images.`, resolution: "Pass contextual alt strings to the Next.js <Image /> component layout." });
        }

        // 8. Processing Object test allocations arrays formatters
        const percentSafe = (val, total) => total > 0 ? parseFloat(((val / total) * 100).toFixed(1)) : 0;

        const contentSizeByType = Object.keys(typeBreakdown).map(type => ({
            contentType: type,
            percent: percentSafe(typeBreakdown[type].size, grandTotalSizeCalculated),
            size: typeBreakdown[type].size
        })).sort((a, b) => b.size - a.size);

        const requestsByType = Object.keys(typeBreakdown).map(type => ({
            contentType: type,
            percent: percentSafe(typeBreakdown[type].count, grandTotalRequests),
            requests: typeBreakdown[type].count
        })).sort((a, b) => b.requests - a.requests);

        const contentSizeByDomain = Object.keys(domainBreakdown).map(domain => ({
            domain,
            percent: percentSafe(domainBreakdown[domain].size, grandTotalSizeCalculated),
            size: domainBreakdown[domain].size
        })).sort((a, b) => b.size - a.size);

        const requestsByDomain = Object.keys(domainBreakdown).map(domain => ({
            domain,
            percent: percentSafe(domainBreakdown[domain].count, grandTotalRequests),
            requests: domainBreakdown[domain].count
        })).sort((a, b) => b.requests - a.requests);

        // Compile comprehensive payload back to UI
        res.json({
            success: true,
            inspectedUrl: url,
            timestamp: new Date().toISOString(),
            metrics: {
                totalLoadTimeMs: loadTimeMs,
                httpResponseStatus: navResponse.status(),
                estimatedPayloadSizeBytes: totalPayloadSize,
                apiRequestsFiredDuringHydration: apiRequestsCount
            },
            seoElements: {
                title,
                metaDescription,
                openGraph: { ogTitle, ogDescription, ogImage },
                headingStructure: {
                    h1Count: headings.h1.length,
                    h2Count: headings.h2.length,
                    h3Count: headings.h3.length,
                    h1Manifest: headings.h1
                }
            },
            mediaAndLinks: {
                images: { totalCount: totalImages, missingAltCount: missingAltImages.length, badImagesLog: missingAltImages },
                links: { internalCount: internalLinks.length, externalCount: externalLinks.length }
            },
            nextJsSpecifics: {
                detectedNextFramework: html.includes('_next/static'),
                serializedNextDataFound: hasNextData,
                nextDataJsonLengthBytes: nextDataSizePayload
            },
            pageObjectsTest: {
                totalRequests: grandTotalRequests,
                totalSize: grandTotalSizeCalculated,
                contentSizeByType,
                requestsByType,
                contentSizeByDomain,
                requestsByDomain
            },
            diagnostics: {
                criticalIssuesCount: criticalErrors.length,
                warningIssuesCount: warnings.length,
                criticalErrors,
                warnings
            }
        });

    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    } finally {
        if (browser) await browser.close();
    }
});

app.listen(PORT, () => console.log(`🚀 SEO Analyzer Engine active at http://localhost:${PORT}`));