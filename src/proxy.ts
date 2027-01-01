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
  .logo { font-weight: 900; letter-spacing: .04em; font-size: clamp(20px, 5vw, 28px); line-height: 1.05; }
  .logo .pack { background: #ffd400; padding: 0 .28em; border-radius: .25em; }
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
  @media (prefers-reduced-motion: reduce) {
    .box, .shadow, .flap-l, .flap-r, .eye { animation: none; }
  }
</style>
</head>
<body>
  <main class="card">
    <div class="logo">BEHAPPY <span class="pack">PACKAGING</span></div>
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
    <p class="sub">Be Happy Packaging serves businesses in the United States.
       If you think you&rsquo;re seeing this by mistake, or you&rsquo;re ordering for a US business, drop us a line.</p>
    <a class="mail" href="mailto:hello@behappypackaging.com">hello@behappypackaging.com</a>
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
    "/((?!robots\\.txt|sitemap\\.xml|llms\\.txt|favicon\\.ico|072f745b93c110ae12fd057032d86265\\.txt).*)",
  ],
};
