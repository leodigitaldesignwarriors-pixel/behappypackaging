import { NextResponse, type NextRequest } from "next/server";

/**
 * Asia geo-block (Jhon, 2027-01-02): visitors from Asian countries see a
 * branded "Ahh snap!" landing page instead of the site.
 *
 * Safety rules:
 * - Search / AI / social crawlers are ALWAYS allowed, whatever their geo,
 *   so indexing and link previews never break.
 * - /robots.txt, /sitemap.xml, /llms.txt, the IndexNow key file and the
 *   favicon always pass (excluded in the matcher below).
 * - Unknown / missing country = allowed, so US/EU visitors are never
 *   blocked by a missing geo header.
 * - Transcontinental TR, CY, AM, AZ, GE are treated as Asia.
 */
const BLOCKED_COUNTRIES = new Set([
  "AF", "AM", "AZ", "BH", "BD", "BT", "BN", "KH", "CN", "CY", "GE", "HK",
  "IN", "ID", "IR", "IQ", "IL", "JP", "JO", "KZ", "KW", "KG", "LA", "LB",
  "MO", "MY", "MV", "MN", "MM", "NP", "KP", "OM", "PK", "PS", "PH", "QA",
  "SA", "SG", "KR", "LK", "SY", "TW", "TJ", "TH", "TL", "TR", "TM", "AE",
  "UZ", "VN", "YE",
]);

const ALLOWED_BOTS = [
  "googlebot",
  "bingbot",
  "gptbot",
  "oai-searchbot",
  "chatgpt-user",
  "perplexitybot",
  "perplexity-user",
  "claudebot",
  "claude-user",
  "applebot",
  "yandexbot",
  "ccbot",
  "duckduckbot",
  "facebookexternalhit",
  "twitterbot",
  "linkedinbot",
  "pinterestbot",
];

const BLOCKED_PAGE = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Ahh snap! | Be Happy Packaging</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    min-height: 100vh; display: flex; align-items: center; justify-content: center;
    background: #fffaf0; color: #111; padding: 24px;
    font-family: ui-rounded, "Segoe UI", system-ui, -apple-system, sans-serif;
    text-align: center;
  }
  .card { max-width: 520px; width: 100%; }
  .logo { display: block; width: min(340px, 82vw); height: auto; margin: 0 auto; }
  .stage { position: relative; height: 190px; margin: 26px auto 6px; width: 220px; }
  .box { position: absolute; left: 50%; bottom: 26px; width: 150px; margin-left: -75px;
         animation: hop 1.6s ease-in-out infinite; transform-origin: 50% 100%; }
  .shadow { position: absolute; left: 50%; bottom: 8px; width: 130px; height: 18px; margin-left: -65px;
            background: rgba(0,0,0,.18); border-radius: 50%;
            animation: shadow 1.6s ease-in-out infinite; }
  .flap-l { transform-origin: 18px 52px; animation: flapL 1.6s ease-in-out infinite; }
  .flap-r { transform-origin: 132px 52px; animation: flapR 1.6s ease-in-out infinite; }
  .eye { transform-origin: center; animation: blink 3.2s infinite; }
  @keyframes hop {
    0%, 100% { transform: translateY(0) rotate(-2deg) scale(1, 1); }
    30% { transform: translateY(-34px) rotate(2deg) scale(.98, 1.03); }
    55% { transform: translateY(0) rotate(0deg) scale(1.06, .92); }
    70% { transform: translateY(-12px) rotate(-3deg) scale(1, 1); }
  }
  @keyframes shadow {
    0%, 100% { transform: scaleX(1); opacity: 1; }
    30% { transform: scaleX(.62); opacity: .55; }
    55% { transform: scaleX(1.12); opacity: 1; }
    70% { transform: scaleX(.85); opacity: .8; }
  }
  @keyframes flapL { 0%, 100% { transform: rotate(0deg); } 30% { transform: rotate(-26deg); } 55% { transform: rotate(6deg); } }
  @keyframes flapR { 0%, 100% { transform: rotate(0deg); } 30% { transform: rotate(26deg); } 55% { transform: rotate(-6deg); } }
  @keyframes blink { 0%, 92%, 100% { transform: scaleY(1); } 95% { transform: scaleY(.12); } }
  h1 { font-size: clamp(40px, 10vw, 64px); font-weight: 900; line-height: 1; margin-top: 10px; }
  h1 .snap { background: linear-gradient(transparent 62%, #ffd400 62%); padding: 0 .08em; }
  p.lead { font-size: clamp(18px, 4.5vw, 22px); font-weight: 700; margin-top: 14px; }
  p.sub { color: #444; margin-top: 10px; line-height: 1.55; font-size: 16px; }
  a.mail { display: inline-block; margin-top: 22px; background: #111; color: #ffd400; font-weight: 800;
           text-decoration: none; padding: 13px 24px; border-radius: 999px; }
  a.mail:hover { background: #000; }
  .social { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; margin-top: 26px; }
  .social a { display: inline-flex; align-items: center; gap: 8px; background: #fff; color: #111;
              border: 2px solid #111; border-radius: 999px; padding: 9px 16px;
              font-weight: 800; font-size: 14px; text-decoration: none; }
  .social a:hover { background: #ffd400; }
  .social svg { width: 18px; height: 18px; flex: none; }
  @media (prefers-reduced-motion: reduce) {
    .box, .shadow, .flap-l, .flap-r, .eye { animation: none; }
  }
</style>
</head>
<body>
  <main class="card">
    <img class="logo" src="/images/logo-header.png" alt="Be Happy Packaging" width="2000" height="620">
    <div class="stage" aria-hidden="true">
      <div class="shadow"></div>
      <svg class="box" viewBox="0 0 150 130" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Smiling Be Happy Packaging box">
        <polygon class="flap-l" points="18,52 75,34 75,52 18,66" fill="#f5c400" stroke="#111" stroke-width="4" stroke-linejoin="round"/>
        <polygon class="flap-r" points="132,52 75,34 75,52 132,66" fill="#ffe14d" stroke="#111" stroke-width="4" stroke-linejoin="round"/>
        <rect x="18" y="52" width="114" height="72" rx="10" fill="#ffd400" stroke="#111" stroke-width="4"/>
        <line x1="75" y1="52" x2="75" y2="124" stroke="#111" stroke-width="3" opacity=".25"/>
        <circle class="eye" cx="54" cy="84" r="6" fill="#111"/>
        <circle class="eye" cx="96" cy="84" r="6" fill="#111"/>
        <path d="M56 100 Q75 116 94 100" fill="none" stroke="#111" stroke-width="5" stroke-linecap="round"/>
        <circle cx="40" cy="98" r="6" fill="#ff9d5c" opacity=".8"/>
        <circle cx="110" cy="98" r="6" fill="#ff9d5c" opacity=".8"/>
      </svg>
    </div>
    <h1>Ahh <span class="snap">snap!</span></h1>
    <p class="lead">We don&rsquo;t provide service in this region.</p>
    <p class="sub">Be Happy Packaging provides service in the US, UK, Canada and Europe.
       If you think you&rsquo;re seeing this by mistake, or you&rsquo;re ordering for a business in one of those regions, drop us a line.</p>
    <a class="mail" href="mailto:hello@behappypackaging.com">hello@behappypackaging.com</a>
    <nav class="social" aria-label="Be Happy Packaging on social media">
      <a href="https://www.instagram.com/behappypackaging/" target="_blank" rel="noopener">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1.3" fill="currentColor" stroke="none"/></svg>
        Instagram</a>
      <a href="https://www.linkedin.com/company/behappypackaging" target="_blank" rel="noopener">
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5C4.98 4.88 3.87 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1s2.48 1.12 2.48 2.5zM.22 8.09h4.56V23H.22zM8.34 8.09h4.37v2.04h.06c.61-1.15 2.1-2.37 4.32-2.37 4.62 0 5.47 3.04 5.47 7v8.24h-4.55v-7.31c0-1.74-.03-3.99-2.43-3.99-2.44 0-2.81 1.9-2.81 3.86V23H8.34z"/></svg>
        LinkedIn</a>
      <a href="https://www.pinterest.com/alibehappypackaging/" target="_blank" rel="noopener">
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.08 3.16 9.43 7.63 11.17-.11-.95-.2-2.4.04-3.44l1.4-5.96s-.36-.72-.36-1.78c0-1.66.97-2.9 2.17-2.9 1.02 0 1.51.77 1.51 1.69 0 1.03-.66 2.57-1 4-.28 1.19.6 2.16 1.78 2.16 2.13 0 3.77-2.25 3.77-5.49 0-2.87-2.06-4.88-5.01-4.88-3.41 0-5.42 2.56-5.42 5.21 0 1.03.4 2.14.89 2.74.1.12.11.22.08.35l-.33 1.36c-.05.22-.18.26-.4.16-1.5-.7-2.43-2.89-2.43-4.65 0-3.78 2.75-7.26 7.93-7.26 4.16 0 7.4 2.97 7.4 6.93 0 4.14-2.61 7.47-6.23 7.47-1.22 0-2.36-.63-2.75-1.38l-.75 2.85c-.27 1.04-1 2.35-1.49 3.15.92.28 1.9.44 2.91.44 6.63 0 12-5.37 12-12S18.63 0 12 0z"/></svg>
        Pinterest</a>
    </nav>
  </main>
</body>
</html>`;

export function proxy(request: NextRequest) {
  const country = (
    request.headers.get("x-vercel-ip-country") ??
    request.headers.get("cf-ipcountry") ??
    ""
  ).toUpperCase();

  // Unknown geo or non-Asian visitor: allow.
  if (!country || !BLOCKED_COUNTRIES.has(country)) {
    return NextResponse.next();
  }

  // Crawlers always pass, whatever their geo.
  const userAgent = (request.headers.get("user-agent") ?? "").toLowerCase();
  if (ALLOWED_BOTS.some((bot) => userAgent.includes(bot))) {
    return NextResponse.next();
  }

  return new NextResponse(BLOCKED_PAGE, {
    status: 403,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "x-robots-tag": "noindex, nofollow",
      "cache-control": "no-store",
    },
  });
}

export const config = {
  matcher: [
    // Everything except crawler/tool files that must always pass.
    "/((?!robots\\.txt|sitemap\\.xml|llms\\.txt|favicon\\.ico|images/logo-header\\.png|072f745b93c110ae12fd057032d86265\\.txt).*)",
  ],
};
