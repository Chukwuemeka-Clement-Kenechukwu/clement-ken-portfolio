import { next } from "@vercel/functions";

const API_BASE_URL = "https://clement-ken-portfolio.onrender.com/api/public";

const SOCIAL_CRAWLER_PATTERN =
  /facebookexternalhit|facebot|whatsapp|linkedinbot|twitterbot|xbot|slackbot|discordbot|telegrambot|pinterestbot|redditbot|skypeuripreview|google-inspectiontool/i;

const escapeHtml = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const getContentRoute = (pathname) => {
  const match = pathname.match(/^\/(projects|articles|journal)\/([^/]+)\/?$/);

  if (!match) return null;

  const [, section, encodedSlug] = match;

  let slug;

  try {
    slug = decodeURIComponent(encodedSlug);
  } catch {
    return null;
  }

  const routes = {
    projects: {
      endpoint: "projects",
      property: "project",
    },
    articles: {
      endpoint: "articles",
      property: "article",
    },
    journal: {
      endpoint: "journal",
      property: "entry",
    },
  };

  return {
    ...routes[section],
    slug,
  };
};

const getPreviewImage = (media = []) => {
  const imageMedia = media.filter((item) => item.media?.type === "IMAGE");

  const cover = imageMedia.find((item) => item.role === "COVER");

  if (cover) return cover.media;

  const hero = imageMedia.find((item) => item.role === "HERO");

  if (hero) return hero.media;

  return imageMedia[0]?.media || null;
};

const createPreviewHtml = ({
  title,
  description,
  image,
  url,
  imageAlt,
  contentType,
}) => {
  const safeTitle = escapeHtml(title);
  const safeDescription = escapeHtml(description);
  const safeImage = escapeHtml(image);
  const safeUrl = escapeHtml(url);
  const safeImageAlt = escapeHtml(imageAlt);

  const ogType = contentType === "projects" ? "website" : "article";

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />

  <title>${safeTitle}</title>
  <meta name="description" content="${safeDescription}" />

  <link rel="canonical" href="${safeUrl}" />

  <meta property="og:type" content="${ogType}" />
  <meta property="og:title" content="${safeTitle}" />
  <meta property="og:description" content="${safeDescription}" />
  <meta property="og:url" content="${safeUrl}" />

  ${safeImage ? `<meta property="og:image" content="${safeImage}" />` : ""}

  ${
    safeImage
      ? `<meta property="og:image:alt" content="${safeImageAlt}" />`
      : ""
  }

  <meta
    name="twitter:card"
    content="${safeImage ? "summary_large_image" : "summary"}"
  />

  <meta name="twitter:title" content="${safeTitle}" />
  <meta name="twitter:description" content="${safeDescription}" />

  ${safeImage ? `<meta name="twitter:image" content="${safeImage}" />` : ""}

  ${
    safeImage
      ? `<meta name="twitter:image:alt" content="${safeImageAlt}" />`
      : ""
  }
</head>
<body>
  <h1>${safeTitle}</h1>
  <p>${safeDescription}</p>
</body>
</html>`;
};

export default async function middleware(request) {
  const url = new URL(request.url);

  if (request.method !== "GET") {
    return next();
  }

  const route = getContentRoute(url.pathname);

  if (!route || !route.slug) {
    return next();
  }

  const userAgent = request.headers.get("user-agent") || "";

  if (!SOCIAL_CRAWLER_PATTERN.test(userAgent)) {
    return next();
  }

  try {
    const response = await fetch(
      `${API_BASE_URL}/${route.endpoint}/${encodeURIComponent(route.slug)}`,
      {
        headers: {
          Accept: "application/json",
        },
        signal: AbortSignal.timeout(10000),
      },
    );

    if (!response.ok) {
      return next();
    }

    const data = await response.json();
    const content = data[route.property];

    if (!content) {
      return next();
    }

    const title =
      content.seoTitle || content.title || "Clement Ken | Full-Stack Developer";

    const description =
      content.seoDescription ||
      content.description ||
      content.excerpt ||
      content.subtitle ||
      "Explore the work and writing of Clement Ken.";

    const previewMedia = getPreviewImage(content.media || []);

    const canonicalUrl = `${url.origin}${url.pathname}`;

    const html = createPreviewHtml({
      title,
      description,
      image: previewMedia?.url || "",
      imageAlt: previewMedia?.altText || title,
      url: canonicalUrl,
      contentType: route.endpoint,
    });

    return new Response(html, {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "public, max-age=300, s-maxage=300",
        "X-Robots-Tag": "index, follow",
      },
    });
  } catch (error) {
    console.error("Social preview middleware error:", error);
    return next();
  }
}

export const config = {
  matcher: ["/projects/:slug", "/articles/:slug", "/journal/:slug"],
};
