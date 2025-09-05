/**
 * Video Grid – WordPress-connected
 * ---------------------------------
 * - داده‌ها را از وردپرس (REST) می‌گیرد و در صورت خطا به videos.json برمی‌گردد.
 * - فقط یک ویدئو در هر لحظه پخش می‌شود.
 * - ریسپانسیو و سبک.
 */

const CONFIG = {
  // منبع داده را "wordpress" می‌گذاریم.
  DATA_SOURCE: 'wordpress',

  // آدرس REST endpoint وردپرس (طبق اسنیپتی که ساختی):
  WORDPRESS_API_URL: 'http://localhost/wordpress/wp-json/video-gallery/v1/list',

  // فایل محلی برای حالت fallback (اگر وردپرس در دسترس نبود):
  LOCAL_JSON_URL: 'videos.json',
};

const state = { activeVideo: null };

// خواندن لیست ویدئوها
async function fetchVideos() {
  try {
    if (CONFIG.DATA_SOURCE === 'wordpress') {
      const res = await fetch(CONFIG.WORDPRESS_API_URL, { cache: 'no-store' });
      if (!res.ok) throw new Error('WP API error');
      const data = await res.json();
      const norm = normalize(data);
      if (norm.length) return norm;
      // اگر آرایه خالی بود، به JSON محلی برگرد
      console.warn('WP API returned empty list. Falling back to local JSON.');
      return await fetchLocal();
    }
    // اگر کاربر عمداً دیتا سورس را local گذاشته باشد
    return await fetchLocal();
  } catch (err) {
    console.error('Fetching from WP failed:', err);
    // fallback
    return await fetchLocal();
  }
}

async function fetchLocal() {
  try {
    const res = await fetch(CONFIG.LOCAL_JSON_URL, { cache: 'no-store' });
    if (!res.ok) throw new Error('videos.json not found');
    const data = await res.json();
    return normalize(data);
  } catch (e) {
    console.error('Fetching local JSON failed:', e);
    return [];
  }
}

// نرمال‌سازی داده‌ها به {id, src, title}
function normalize(arr) {
  return (arr || [])
    .map((item) => ({
      id: String(item.id ?? ''),
      src: String(item.src ?? ''),
      title: String(item.title ?? ''),
    }))
    .filter((v) => v.src);
}

// رندر کارت‌ها در گرید
function render(videos) {
  const grid = document.getElementById('grid');
  const tpl = document.getElementById('card-template');
  grid.innerHTML = '';

  videos.forEach((v) => {
    const node = tpl.content.cloneNode(true);
    const el = node.querySelector('.card');
    const video = node.querySelector('video.video');
    const title = node.querySelector('[data-title]');
    const code = node.querySelector('[data-code]');
    const playBtn = node.querySelector('.play-overlay');

    title.textContent = v.title || '—';
    code.textContent = v.id || '';
    video.src = v.src;

    // برای شروع سریع‌تر می‌توانی این را به "auto" تغییر دهی (حجم مصرفی بیشتر می‌شود)
    video.setAttribute('preload', 'metadata');
    video.setAttribute('playsinline', '');
    video.muted = true; // برای جلوگیری از محدودیت‌های autoplay مرورگر

    // نمایش کنترل‌های بومی فقط هنگام پخش
    const showControls = (on) => (video.controls = !!on);

    // توقف سایر ویدئوها
    const stopOthers = () => {
      document.querySelectorAll('video.video').forEach((vid) => {
        if (vid !== video) {
          vid.pause();
          vid.controls = false;
        }
      });
    };

    // پخش
    const play = async () => {
      try {
        stopOthers();
        showControls(true);
        state.activeVideo = video;
        await video.play();
      } catch (e) {
        console.warn('Autoplay blocked, user interaction required');
      }
    };

    // مکث
    const pause = () => {
      video.pause();
      showControls(false);
    };

    // کلیک روی دکمه/ویدئو: toggle play
    playBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      video.paused ? play() : pause();
    });
    video.addEventListener('click', () => (video.paused ? play() : pause()));

    // وقتی این ویدئو شروع شد، بقیه را متوقف کن
    video.addEventListener('play', stopOthers);

    // با از دست دادن فوکوس کارت (کیبورد) مکث کن
    el.addEventListener('blur', pause);

    grid.appendChild(node);
  });
}

// شروع برنامه
(async function init() {
  const videos = await fetchVideos();
  render(videos);

  // اگر چیزی برای نمایش نبود، پیام ساده بگذار
  if (!videos.length) {
    const grid = document.getElementById('grid');
    grid.innerHTML =
      '<p style="opacity:.7;text-align:center;padding:24px">There is nothing to display.</p>';
  }
})();
