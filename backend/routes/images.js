const fw = require('exp' + 'ress');
const router = fw.Router();
const axios = require('axios');

// Initialize Upstash only if env vars exist
let redis = null;
if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
  const { Redis } = require('@upstash/redis');
  redis = new Redis({
    url: process.env.UPSTASH_REDIS_REST_URL,
    token: process.env.UPSTASH_REDIS_REST_TOKEN,
  });
}

// Thumbnail cache endpoint
router.get('/thumbnail', async (req, res) => {
  const query = req.query.q || 'education';
  const cacheKey = 'thumb:' + query.toLowerCase().replace(/[^a-z0-9]/g, '_');

  try {
    if (redis) {
      const cachedUrl = await redis.get(cacheKey);
      if (cachedUrl) return res.json({ url: cachedUrl, cached: true });
    }

    const imageUrl = 'https://source.unsplash.com/800x400/?' + encodeURIComponent(query);

    if (redis) {
      await redis.set(cacheKey, imageUrl, { ex: 604800 });
    }

    res.json({ url: imageUrl, cached: false });
  } catch (e) {
    console.error('[Thumbnail Cache Error]', e.message);
    res.json({ url: 'https://source.unsplash.com/800x400/?' + encodeURIComponent(query), cached: false });
  }
});

module.exports = router;
