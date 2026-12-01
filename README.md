# MediaDrop

A clean, mobile-friendly media downloader frontend designed for GitHub Pages and a separately hosted extraction API.

## Current status

The first frontend scaffold is committed:

- Responsive dark/light interface
- URL validation (HTTP and HTTPS only)
- Source recognition for Reddit, TikTok, Instagram, and X/Twitter
- Direct media URL detection
- Backend API integration point
- Honest status messaging when platform extraction is not configured

**Important:** platform extraction is not live yet. GitHub Pages serves static files; it cannot run Node.js extraction tools or FFmpeg. Direct media links may open in the browser rather than force a download, depending on the host's CORS and Content-Disposition headers.

## Files

- `index.html` — page structure
- `styles.css` — responsive design and themes
- `app.js` — URL parsing, source detection, and API integration point

## Local preview

Run a local static server from the repository directory:

```bash
python -m http.server 8080
```

Open http://localhost:8080.

## Backend contract

Set `API_BASE_URL` near the top of `app.js` to the HTTPS origin of a compatible backend.

The frontend sends:

```http
POST /api/analyze
Content-Type: application/json

{"url":"https://example.com/media"}
```

Expected JSON response:

```json
{
  "source": "Reddit",
  "title": "Example media",
  "message": "Choose a download.",
  "downloads": [
    {
      "label": "Video",
      "url": "https://api.example.net/download/temporary-id",
      "filename": "video.mp4"
    }
  ]
}
```

Only trusted backend responses should provide download URLs. A production backend must validate URLs and block localhost, private, link-local, and cloud metadata IP ranges to prevent SSRF. It should enforce request size, duration, rate, and concurrency limits; avoid logging sensitive URLs; and return short-lived download URLs.

## Extraction engine investigation

Cobalt is a candidate extraction engine for the selected social platforms. It is a Node.js service and may require native media-processing dependencies such as FFmpeg. It cannot be deployed as a normal Cloudflare Worker by simply copying the source. We must choose a compatible runtime and verify its current license, deployment requirements, and platform support before integrating it.

- Project: https://github.com/imputnet/cobalt
- API documentation: https://github.com/imputnet/cobalt/blob/main/docs/api.md

## GitHub Pages

In the repository, open **Settings → Pages** and select:

- Source: **Deploy from a branch**
- Branch: **main**
- Folder: **/(root)**

Save and wait for the Pages deployment to finish. The expected site address is:

https://craftyrobott.github.io/MediaDrop/

## Scope and responsible use

MediaDrop is intended for media that is publicly accessible and that the user owns or has permission to save. It will not bypass DRM, private accounts, paywalls, or other access controls. Platform behavior and availability can change. Respect copyright and each service's terms.
