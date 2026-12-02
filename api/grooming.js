const fs = require('node:fs');
const path = require('node:path');

const UPSTREAM_URL = 'https://whistlerpeak.com/grooming/block-grooming-grid.php';

function parseUpstreamHtml(html) {
  const labelMatch = html.match(/id="mountainLabel">([^<]+)/);
  const sectionsMatch = html.match(/const\s+groomingSections\s*=\s*(\{[\s\S]*?\});/);
  if (!sectionsMatch) {
    throw new Error('Could not locate groomingSections in upstream response');
  }
  return {
    updatedLabel: labelMatch ? labelMatch[1].trim() : 'Live Report',
    sections: JSON.parse(sectionsMatch[1]),
  };
}

module.exports = async function handler(req, res) {
  const force = req.query && req.query.refresh === '1';

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    const upstream = await fetch(UPSTREAM_URL, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; WhistlerGroomingViewer/1.0)',
        Accept: 'text/html,application/xhtml+xml',
      },
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!upstream.ok) {
      throw new Error(`Upstream HTTP ${upstream.status}`);
    }

    const html = await upstream.text();
    const parsed = parseUpstreamHtml(html);

    res.setHeader(
      'Cache-Control',
      force ? 'no-store' : 's-maxage=300, stale-while-revalidate=600'
    );
    return res.status(200).json({
      ...parsed,
      source: 'live',
      fetchedAt: Date.now(),
    });
  } catch (err) {
    try {
      const fallbackPath = path.join(process.cwd(), 'data', 'fallback.json');
      const fallback = JSON.parse(fs.readFileSync(fallbackPath, 'utf8'));
      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).json({
        ...fallback,
        source: 'fallback',
        fetchedAt: Date.now(),
        warning: err.message,
      });
    } catch (fallbackErr) {
      return res.status(500).json({
        error: 'Failed to load grooming data',
        detail: err.message,
      });
    }
  }
};
