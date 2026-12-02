const LIFTS_URL = 'https://whistlerpeak.com/livelifts/block-live-lifts.php';

function parseLiftsHtml(html) {
  const lifts = [];
  const re =
    /<div\s+class=['"]lift-container\s+([^'"]+)['"][^>]*>[\s\S]*?<div\s+class=['"]liftName[^'"]*['"][^>]*>([^<]+)<\/div>[\s\S]*?<div\s+class=['"]liftWait[^'"]*['"][^>]*>([^<]*)<\/div>/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    const cls = m[1].toLowerCase();
    const name = m[2].trim();
    const waitTime = m[3].trim();
    let status = 'closed';
    if (cls.includes('opencontainer')) status = 'open';
    else if (cls.includes('holdcontainer')) status = 'hold';
    else if (cls.includes('scheduledcontainer')) status = 'scheduled';
    else if (cls.includes('closedcontainer')) status = 'closed';
    lifts.push({ name, status, waitTime });
  }
  return lifts;
}

module.exports = async function handler(req, res) {
  const force = req.query && req.query.refresh === '1';

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    const upstream = await fetch(LIFTS_URL, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; WhistlerGroomingViewer/1.0)',
      },
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!upstream.ok) {
      throw new Error(`Upstream HTTP ${upstream.status}`);
    }

    const html = await upstream.text();
    const lifts = parseLiftsHtml(html);

    res.setHeader(
      'Cache-Control',
      force ? 'no-store' : 's-maxage=180, stale-while-revalidate=300'
    );
    return res.status(200).json({
      lifts,
      source: 'live',
      fetchedAt: Date.now(),
    });
  } catch (err) {
    return res.status(200).json({
      lifts: [],
      source: 'empty',
      fetchedAt: Date.now(),
      warning: err.message,
    });
  }
};
