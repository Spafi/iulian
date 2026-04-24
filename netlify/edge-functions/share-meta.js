const fallbackName = "Iulian";
const fallbackScore = 67;

function readName(url) {
  const queryName = url.searchParams.get("name")?.trim();

  if (queryName) {
    return queryName;
  }

  const pathName = decodeURIComponent(url.pathname).replace(/^\/+|\/+$/g, "").trim();
  return pathName || fallbackName;
}

function readScore(url) {
  const scoreValue = Number.parseInt(url.searchParams.get("score") ?? "", 10);

  if (Number.isNaN(scoreValue) || scoreValue < 0 || scoreValue > 100) {
    return fallbackScore;
  }

  return scoreValue;
}

function normalizeName(input) {
  const collapsed = input.replace(/[<>]/g, "").replace(/\s+/g, " ").trim();
  return collapsed || fallbackName;
}

function titleCaseName(name) {
  return name.replace(/\b\p{L}/gu, (character) => character.toUpperCase());
}

function slugifyName(name) {
  return name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function replaceTag(markup, pattern, replacement) {
  return markup.match(pattern) ? markup.replace(pattern, replacement) : markup;
}

export default async (request, context) => {
  if (request.method !== "GET") {
    return context.next();
  }

  const response = await context.next();
  const contentType = response.headers.get("content-type") ?? "";

  if (!contentType.includes("text/html")) {
    return response;
  }

  const requestUrl = new URL(request.url);
  const name = titleCaseName(normalizeName(readName(requestUrl)));
  const score = readScore(requestUrl);
  const canonicalUrl = `${requestUrl.origin}/${slugifyName(name) || "iulian"}?score=${score}`;
  const title = `Will ${name} Show Up? ${score}% chance today`;
  const description = `Today's shameful forecast gives ${name} a ${score}% chance of showing up. Open the predictor to reroll or post the result.`;
  const imageUrl = `${requestUrl.origin}/social-card.png`;

  let html = await response.text();

  html = html.replace(/<title>.*?<\/title>/, `<title>${title}</title>`);
  html = replaceTag(
    html,
    /<link rel="canonical" href=".*?" ?\/?>/,
    `<link rel="canonical" href="${canonicalUrl}" />`,
  );
  html = replaceTag(
    html,
    /<meta name="description" content=".*?" ?\/?>/,
    `<meta name="description" content="${description}" />`,
  );
  html = replaceTag(
    html,
    /<meta property="og:title" content=".*?" ?\/?>/,
    `<meta property="og:title" content="${title}" />`,
  );
  html = replaceTag(
    html,
    /<meta property="og:description" content=".*?" ?\/?>/,
    `<meta property="og:description" content="${description}" />`,
  );
  html = replaceTag(
    html,
    /<meta property="og:url" content=".*?" ?\/?>/,
    `<meta property="og:url" content="${canonicalUrl}" />`,
  );
  html = replaceTag(
    html,
    /<meta property="og:image" content=".*?" ?\/?>/,
    `<meta property="og:image" content="${imageUrl}" />`,
  );
  html = replaceTag(
    html,
    /<meta name="twitter:title" content=".*?" ?\/?>/,
    `<meta name="twitter:title" content="${title}" />`,
  );
  html = replaceTag(
    html,
    /<meta name="twitter:description" content=".*?" ?\/?>/,
    `<meta name="twitter:description" content="${description}" />`,
  );
  html = replaceTag(
    html,
    /<meta name="twitter:image" content=".*?" ?\/?>/,
    `<meta name="twitter:image" content="${imageUrl}" />`,
  );

  const headers = new Headers(response.headers);
  headers.delete("content-length");

  return new Response(html, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
};

export const config = {
  path: "/*",
};
