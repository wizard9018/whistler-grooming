const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const PORT = Number(process.env.PORT || 3456);
const UPSTREAM_URL = 'https://whistlerpeak.com/grooming/block-grooming-grid.php';
const LIFTS_URL = 'https://whistlerpeak.com/livelifts/block-live-lifts.php';
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const LIFTS_CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes
const PUBLIC_DIR = path.join(__dirname, '..', 'public');
const FALLBACK_PATH = path.join(__dirname, '..', 'data', 'fallback.json');
const TRAILS_PATH = path.join(__dirname, '..', 'data', 'trails.geojson');

let liftsCache = {
  data: null,
  fetchedAt: 0,
};

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
};

let cache = {
  data: null,
  fetchedAt: 0,
};

/**
 * Parse groomingSections JSON and timestamp label from upstream HTML.
 */
function parseUpstreamHtml(html) {
  const labelMatch = html.match(/id="mountainLabel">([^<]+)/);
  const sectionsMatch = html.match(/const\s+groomingSections\s*=\s*(\{[\s\S]*?\});/);
  if (!sectionsMatch) {
    throw new Error('Could not locate groomingSections in upstream response');
  }
  const sections = JSON.parse(sectionsMatch[1]);
  const updatedLabel = labelMatch ? labelMatch[1].trim() : 'Live Report';
  return {
    updatedLabel,
    sections,
  };
}

/**
 * Fetch live grooming data with in-memory cache and local fallback.
 */
async function getGroomingData(forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && cache.data && now - cache.fetchedAt < CACHE_TTL_MS) {
    return { ...cache.data, source: 'cache', fetchedAt: cache.fetchedAt };
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    const res = await fetch(UPSTREAM_URL, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; WhistlerGroomingViewer/1.0)',
        Accept: 'text/html,application/xhtml+xml',
      },
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) {
      throw new Error(`Upstream HTTP ${res.status}`);
    }

    const html = await res.text();
    const parsed = parseUpstreamHtml(html);
    cache = { data: parsed, fetchedAt: now };
    return { ...parsed, source: 'live', fetchedAt: now };
  } catch (err) {
    if (cache.data) {
      return {
        ...cache.data,
        source: 'stale-cache',
        fetchedAt: cache.fetchedAt,
        warning: err.message,
      };
    }

    const fallbackRaw = fs.readFileSync(FALLBACK_PATH, 'utf8');
    const fallback = JSON.parse(fallbackRaw);
    return {
      ...fallback,
      source: 'fallback',
      fetchedAt: now,
      warning: err.message,
    };
  }
}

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

async function getLiftsData(forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && liftsCache.data && now - liftsCache.fetchedAt < LIFTS_CACHE_TTL_MS) {
    return { lifts: liftsCache.data, source: 'cache', fetchedAt: liftsCache.fetchedAt };
  }
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    const res = await fetch(LIFTS_URL, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; WhistlerGroomingViewer/1.0)',
      },
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) throw new Error(`Upstream HTTP ${res.status}`);
    const html = await res.text();
    const lifts = parseLiftsHtml(html);
    liftsCache = { data: lifts, fetchedAt: now };
    return { lifts, source: 'live', fetchedAt: now };
  } catch (err) {
    if (liftsCache.data) {
      return { lifts: liftsCache.data, source: 'stale-cache', fetchedAt: liftsCache.fetchedAt };
    }
    return { lifts: [], source: 'empty', fetchedAt: now, warning: err.message };
  }
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

function serveStatic(reqPath, res) {
  const safePath = reqPath === '/' ? '/index.html' : reqPath;
  const resolved = path.normalize(path.join(PUBLIC_DIR, safePath));
  if (!resolved.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.readFile(resolved, (err, content) => {
    if (err) {
      res.writeHead(err.code === 'ENOENT' ? 404 : 500);
      res.end(err.code === 'ENOENT' ? 'Not Found' : 'Server Error');
      return;
    }
    const ext = path.extname(resolved).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
    });
    res.end(content);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

  if (url.pathname === '/api/grooming') {
    const force = url.searchParams.get('refresh') === '1';
    try {
      const data = await getGroomingData(force);
      sendJson(res, 200, data);
    } catch (err) {
      sendJson(res, 500, { error: 'Failed to load grooming data', detail: err.message });
    }
    return;
  }

  if (url.pathname === '/api/lifts') {
    const force = url.searchParams.get('refresh') === '1';
    try {
      const data = await getLiftsData(force);
      sendJson(res, 200, data);
    } catch (err) {
      sendJson(res, 500, { error: 'Failed to load lifts data', detail: err.message });
    }
    return;
  }

  if (url.pathname === '/api/trails') {
    fs.readFile(TRAILS_PATH, (err, content) => {
      if (err) {
        sendJson(res, 404, { error: 'Trails GeoJSON not available' });
        return;
      }
      res.writeHead(200, {
        'Content-Type': 'application/geo+json; charset=utf-8',
        'Cache-Control': 'public, max-age=86400',
      });
      res.end(content);
    });
    return;
  }

  if (url.pathname === '/health') {
    sendJson(res, 200, { ok: true });
    return;
  }

  serveStatic(url.pathname, res);
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Whistler Grooming mobile app running at http://localhost:${PORT}`);
});
