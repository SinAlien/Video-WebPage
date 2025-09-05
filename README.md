# 🎬 Video Gallery – WordPress‑connected (Single Page)

A fast and minimal single-page video gallery inspired by Instagram profile layout.  
Content is managed via **WordPress** (Custom Post Type + ACF), and videos are fetched through a **REST API**.  
If WordPress is unreachable, the app falls back to a local `videos.json` file.

---

## ✨ Features

- Clean, minimal grid UI for video browsing
- Smooth playback: **only one video plays at a time**
- Fully **responsive** (desktop/tablet/mobile)
- Simple video management from WordPress admin panel:
  - **Title**, **Video URL**, **Video Code**
- Local fallback: `videos.json` used if WordPress fails

---

## 🧭 Architecture Overview

```
[Browser]
  └─ loads /index.html + /style.css + /script.js
        └─ fetch → /wp-json/video-gallery/v1/list  (WordPress REST)
              └─ PHP Snippet → MariaDB → JSON [{id, src, title}]
        └─ fallback → loads /videos.json
```

- **Frontend**: Pure HTML, CSS, and JavaScript. No frameworks.  
- **Backend**: WordPress (PHP) running on Apache + MariaDB  
  - CPT: `video`
  - ACF Fields: `video_url`, `video_code`
  - REST endpoint: `/wp-json/video-gallery/v1/list`
  - CORS enabled for development

> If frontend is deployed on a separate domain, set `WORDPRESS_API_URL` accordingly and configure **CORS**.

---

## 🗂 Project Structure

```
video-gallery/
├── index.html
├── style.css
├── script.js
├── favicon.ico
├── site.webmanifest
├── videos.json
└── assets/
    ├── avatar.png
    └── videos/
        ├── sample1.mp4
        ├── sample2.mp4
        └── sample3.mp4
```

### File Roles

- `index.html` – Page structure, video card template
- `style.css` – Responsive dark theme and grid layout
- `script.js` – Fetch + render video data (REST or fallback)
- `videos.json` – Local fallback video list
- `assets/` – Avatar image and video files

---

## ⚙️ Configuration

In `script.js`, set:

```js
const CONFIG = {
  DATA_SOURCE: 'wordpress', // or 'local'
  WORDPRESS_API_URL: 'http://localhost/wordpress/wp-json/video-gallery/v1/list',
  LOCAL_JSON_URL: 'videos.json',
};
```

---

## ▶️ Running Locally

### Method 1 (recommended)
```bash
npx serve -p 5173
# Visit: http://localhost:5173
```

### Method 2 (Python)
```bash
python -m http.server 5173
```

---

## 🗃 WordPress Setup (Summary)

1. Install WordPress (locally or hosted) with Apache + MariaDB
2. Install and activate:
   - **Code Snippets**
   - **Advanced Custom Fields (ACF)**
3. Create a snippet for CPT + REST + CORS
4. In ACF, add a field group:
   - `video_url` (URL/Text)
   - `video_code` (Text)
5. Add and publish video posts in the **Videos** section
6. Test output:
```
http://<your-wp-domain>/wp-json/video-gallery/v1/list
```

---

## 🔌 REST API Output

**Endpoint:**
```
GET /wp-json/video-gallery/v1/list
```

**Example Response:**
```json
[
  { "id": "VID-1001", "src": "https://your-site.com/.../video1.mp4", "title": "Video 1" },
  { "id": "VID-1002", "src": "https://your-site.com/.../video2.mp4", "title": "Video 2" }
]
```

---

## 🚀 Deployment

- Static hosting (Vercel / Netlify / GitHub Pages) is supported.
- For external WordPress, adjust:
  - `WORDPRESS_API_URL`
  - CORS headers to allow only frontend domain
- For large video files: use **CDN/Storage** (e.g. S3, Cloudflare R2)

---

## 🧪 Troubleshooting

- Empty video list? Ensure videos are `Published` and `video_url` is filled.
- CORS error? Check headers from backend.
- Mixed content (HTTPS)? Video URLs must use `https://`
- Autoplay blocked? Make sure video tags are `muted` and `playsinline`.

---

## 📦 Git Tips

```bash
git lfs install
git lfs track "*.mp4"
```

`.gitignore`:
```
.DS_Store
Thumbs.db
node_modules/
```

---

## 📄 License

Feel free to fork, modify, and use in your personal or client projects.