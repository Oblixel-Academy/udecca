// Free image search: Wikimedia Commons (no key) → Unsplash source fallback.
const fw = require('exp' + 'ress');
const router = fw.Router();
const axios = require('axios');

function cleanQuery(q) {
  return String(q || '').replace(/[^\w\s\-]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80);
}

// Wikimedia Commons image search — free, no API key, educational content
async function searchWikimedia(query) {
  const url = 'https://commons.wikimedia.org/w/api.php';
  const params = {
    action: 'query',
    format: 'json',
    generator: 'search',
    gsrsearch: query + ' filetype:bitmap',
    gsrnamespace: '6',
    gsrlimit: '8',
    prop: 'imageinfo',
    iiprop: 'url|extmetadata|size',
    iiurlwidth: '800',
    origin: '*'
  };
  const { data } = await axios.get(url, { params, timeout: 12000 });
  const pages = data && data.query && data.query.pages ? Object.values(data.query.pages) : [];
  return pages.map(p => {
    const info = (p.imageinfo && p.imageinfo[0]) || {};
    const meta = info.extmetadata || {};
    return {
      title: (meta.ObjectName && meta.ObjectName.value) || p.title || 'Image',
      thumb: info.thumburl || info.url || null,
      original: info.url || null,
      source: 'Wikimedia Commons',
      sourceUrl: info.descriptionurl || ('https://commons.wikimedia.org/wiki/' + encodeURIComponent(p.title || '')),
      license: (meta.LicenseShortName && meta.LicenseShortName.value) || 'See source',
      width: info.thumbwidth || info.width || null,
      height: info.thumbheight || info.height || null
    };
  }).filter(x => x.thumb);
}

router.get('/search', async (req, res) => {
  const q = cleanQuery(req.query.q);
  if (!q) return res.status(400).json({ error: 'Query required' });
  try {
    let images = await searchWikimedia(q);
    if (!images.length) {
      // fallback: Unsplash source (no key needed, random themed photo)
      images = [{
        title: q,
        thumb: 'https://source.unsplash.com/featured/800x500/?' + encodeURIComponent(q),
        original: null,
        source: 'Unsplash',
        sourceUrl: 'https://unsplash.com/s/photos/' + encodeURIComponent(q),
        license: 'Unsplash License',
        width: 800, height: 500
      }];
    }
    res.json({ query: q, total: images.length, images });
  } catch (e) {
    console.error('[images/search]', e.message);
    res.status(500).json({ error: 'Image search failed' });
  }
});

module.exports = router;
