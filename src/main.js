import "./style.css";
import * as THREE from "three";

const guestNameEl = document.querySelector("#guest-name");
const nameFormEl = document.querySelector("#name-form");
const nameInputEl = document.querySelector("#name-input");
const percentageEl = document.querySelector("#percentage");
const verdictEl = document.querySelector("#verdict");
const rerollBtn = document.querySelector("#reroll");
const shamefulShareBtn = document.querySelector("#shameful-share");
const shareFeedbackEl = document.querySelector("#share-feedback");
const todayEl = document.querySelector("#today");
const footerNameEl = document.querySelector("#footer-name");
const shellEl = document.querySelector(".scene-shell");

todayEl.textContent = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
}).format(new Date());

const fallbackName = "Iulian";

function readNameFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const queryName = params.get("name")?.trim();

  if (queryName) {
    return queryName;
  }

  const pathName = decodeURIComponent(window.location.pathname)
    .replace(/^\/+|\/+$/g, "")
    .trim();

  if (pathName) {
    return pathName
      .split("/")
      .filter(Boolean)
      .map((part) => part.replace(/[-_]+/g, " "))
      .join(" ");
  }

  return fallbackName;
}

function readScoreFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const scoreValue = Number.parseInt(params.get("score") ?? "", 10);

  if (Number.isNaN(scoreValue) || scoreValue < 0 || scoreValue > 100) {
    return null;
  }

  return scoreValue;
}

function normalizeName(input) {
  const collapsed = input
    .replace(/[<>]/g, "")
    .replace(/\s+/g, " ")
    .trim();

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

function buildVerdicts(name) {
  return [
    {
      max: 14,
      text: `Absolutely not. ${name} is spiritually still in pajamas.`,
    },
    {
      max: 34,
      text: "Possible, but only if teleportation or guilt kicks in.",
    },
    {
      max: 54,
      text: `A dramatic maybe. ${name} is probably typing 'on my way' right now.`,
    },
    {
      max: 74,
      text: "Suspiciously plausible. Someone keep the snacks warm.",
    },
    {
      max: 89,
      text: `Strong odds. The universe already reserved ${name} a chair.`,
    },
    {
      max: 100,
      text: `Lock in. If ${name} misses this, destiny owes everyone an apology.`,
    },
  ];
}

function updateNameReferences(name) {
  guestNameEl.textContent = name;
  footerNameEl.textContent = name;
  nameInputEl.value = name;
  document.title = `Will ${name} Show Up?`;
}

let currentGuestName = titleCaseName(normalizeName(readNameFromUrl()));
let currentVerdicts = buildVerdicts(currentGuestName);
let currentScore = readScoreFromUrl() ?? randomPercentage();

function buildShareUrl(name, score) {
  const shareUrl = new URL(window.location.origin);
  shareUrl.pathname = `/${slugifyName(name) || "iulian"}`;
  shareUrl.searchParams.set("score", String(score));
  return shareUrl.toString();
}

function syncUrl() {
  const nextUrl = buildShareUrl(currentGuestName, currentScore);
  window.history.replaceState({}, "", nextUrl);
}

function setShareFeedback(message) {
  shareFeedbackEl.textContent = message;
}

function buildShareText() {
  return `The shameful attendance machine says ${currentGuestName} is ${currentScore}% likely to show up today.`;
}

function getPublicBaseUrl() {
  const canonicalHref =
    document.querySelector('link[rel="canonical"]')?.getAttribute("href") ??
    "https://will-iulian-show-up.com/";

  const canonicalUrl = new URL(canonicalHref, window.location.origin);
  return canonicalUrl.origin;
}

function wrapText(context, text, maxWidth) {
  const words = text.split(/\s+/);
  const lines = [];
  let currentLine = "";

  for (const word of words) {
    const nextLine = currentLine ? `${currentLine} ${word}` : word;

    if (context.measureText(nextLine).width > maxWidth && currentLine) {
      lines.push(currentLine);
      currentLine = word;
      continue;
    }

    currentLine = nextLine;
  }

  if (currentLine) {
    lines.push(currentLine);
  }

  return lines;
}

function drawRoundedRect(context, x, y, width, height, radius) {
  const clampedRadius = Math.min(radius, width / 2, height / 2);

  context.beginPath();
  context.moveTo(x + clampedRadius, y);
  context.lineTo(x + width - clampedRadius, y);
  context.quadraticCurveTo(x + width, y, x + width, y + clampedRadius);
  context.lineTo(x + width, y + height - clampedRadius);
  context.quadraticCurveTo(
    x + width,
    y + height,
    x + width - clampedRadius,
    y + height,
  );
  context.lineTo(x + clampedRadius, y + height);
  context.quadraticCurveTo(x, y + height, x, y + height - clampedRadius);
  context.lineTo(x, y + clampedRadius);
  context.quadraticCurveTo(x, y, x + clampedRadius, y);
  context.closePath();
}

async function createSharePoster() {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1350;

  const context = canvas.getContext("2d");
  const gradient = context.createLinearGradient(0, 0, 1080, 1350);
  gradient.addColorStop(0, "#090814");
  gradient.addColorStop(0.45, "#14193b");
  gradient.addColorStop(1, "#05070e");
  context.fillStyle = gradient;
  context.fillRect(0, 0, canvas.width, canvas.height);

  const orbGradient = context.createRadialGradient(180, 200, 30, 180, 200, 320);
  orbGradient.addColorStop(0, "rgba(51, 240, 255, 0.42)");
  orbGradient.addColorStop(1, "rgba(51, 240, 255, 0)");
  context.fillStyle = orbGradient;
  context.fillRect(0, 0, canvas.width, canvas.height);

  const glowGradient = context.createRadialGradient(900, 260, 20, 900, 260, 280);
  glowGradient.addColorStop(0, "rgba(255, 79, 216, 0.4)");
  glowGradient.addColorStop(1, "rgba(255, 79, 216, 0)");
  context.fillStyle = glowGradient;
  context.fillRect(0, 0, canvas.width, canvas.height);

  context.fillStyle = "rgba(255, 255, 255, 0.05)";
  for (let index = 0; index < 80; index += 1) {
    const x = (index * 173) % canvas.width;
    const y = (index * 241) % canvas.height;
    const size = 2 + ((index * 7) % 6);
    context.beginPath();
    context.arc(x, y, size, 0, Math.PI * 2);
    context.fill();
  }

  context.fillStyle = "rgba(8, 11, 28, 0.54)";
  context.strokeStyle = "rgba(255, 255, 255, 0.14)";
  context.lineWidth = 2;
  drawRoundedRect(context, 72, 70, 936, 1210, 38);
  context.fill();
  context.stroke();

  context.fillStyle = "rgba(255, 255, 255, 0.06)";
  drawRoundedRect(context, 118, 160, 844, 390, 28);
  context.fill();

  context.fillStyle = "#33f0ff";
  context.font = "700 28px Manrope, sans-serif";
  context.fillText("TODAY'S ULTRA-SCIENTIFIC FORECAST", 126, 140);

  context.fillStyle = "#fdf7ff";
  context.font = "900 92px Bebas Neue, Manrope, sans-serif";
  context.fillText("WILL", 126, 270);

  context.font = "900 108px Bebas Neue, Manrope, sans-serif";
  const nameLines = wrapText(context, currentGuestName.toUpperCase(), 540);
  nameLines.slice(0, 2).forEach((line, index) => {
    context.fillText(line, 126, 382 + index * 96);
  });

  context.font = "900 92px Bebas Neue, Manrope, sans-serif";
  const headlineBottom = 382 + Math.max(nameLines.slice(0, 2).length - 1, 0) * 96;
  context.fillText("SHOW UP?", 126, headlineBottom + 120);

  context.beginPath();
  context.arc(760, 356, 168, 0, Math.PI * 2);
  context.fillStyle = "rgba(255, 255, 255, 0.08)";
  context.fill();

  const ringGradient = context.createConicGradient(-Math.PI / 2, 760, 356);
  ringGradient.addColorStop(0, "#ff4fd8");
  ringGradient.addColorStop(Math.min(currentScore / 100, 1), "#ffe68a");
  ringGradient.addColorStop(
    Math.min(currentScore / 100, 1),
    "rgba(255, 255, 255, 0.1)",
  );
  ringGradient.addColorStop(1, "rgba(255, 255, 255, 0.1)");
  context.beginPath();
  context.arc(760, 356, 168, 0, Math.PI * 2);
  context.strokeStyle = ringGradient;
  context.lineWidth = 22;
  context.stroke();

  context.beginPath();
  context.arc(760, 356, 126, 0, Math.PI * 2);
  context.fillStyle = "rgba(5, 8, 20, 0.92)";
  context.fill();

  context.fillStyle = "#fdf7ff";
  context.font = "900 116px Bebas Neue, Manrope, sans-serif";
  context.textAlign = "center";
  context.fillText(`${currentScore}%`, 760, 383);

  context.fillStyle = "rgba(253, 247, 255, 0.75)";
  context.font = "700 22px Manrope, sans-serif";
  context.fillText("chance of arrival", 760, 425);

  context.fillStyle = "rgba(255, 255, 255, 0.06)";
  drawRoundedRect(context, 118, 600, 844, 454, 28);
  context.fill();

  context.textAlign = "left";
  context.fillStyle = "#fdf7ff";
  context.font = "800 28px Manrope, sans-serif";
  context.fillText("VERDICT", 146, 660);

  context.font = "800 52px Manrope, sans-serif";
  const verdictLines = wrapText(context, lookupVerdict(currentScore), 760);
  verdictLines.slice(0, 4).forEach((line, index) => {
    context.fillText(line, 146, 760 + index * 66);
  });

  const sharePath = `/${slugifyName(currentGuestName) || "iulian"}?score=${currentScore}`;
  const shareDisplay = `${new URL(getPublicBaseUrl()).host}${sharePath}`;

  context.fillStyle = "rgba(255, 255, 255, 0.08)";
  drawRoundedRect(context, 118, 1096, 844, 118, 24);
  context.fill();

  context.fillStyle = "#33f0ff";
  context.font = "700 24px Manrope, sans-serif";
  context.fillText("SHAMEFUL SHARE LINK", 146, 1144);

  context.fillStyle = "rgba(253, 247, 255, 0.65)";
  context.font = "700 26px Manrope, sans-serif";
  const linkLines = wrapText(context, shareDisplay, 760);
  linkLines.slice(0, 2).forEach((line, index) => {
    context.fillText(line, 146, 1190 + index * 34);
  });

  const blob = await new Promise((resolve) => {
    canvas.toBlob(resolve, "image/png");
  });

  if (!blob) {
    throw new Error("Poster generation failed");
  }

  return blob;
}

function downloadBlob(blob, filename) {
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = filename;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}

updateNameReferences(currentGuestName);
syncUrl();

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x030712, 0.06);

const camera = new THREE.PerspectiveCamera(
  55,
  window.innerWidth / window.innerHeight,
  0.1,
  100,
);
camera.position.set(0, 0.2, 9);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setClearColor(0x000000, 0);
shellEl.prepend(renderer.domElement);

const ambient = new THREE.AmbientLight(0x88b8ff, 0.7);
scene.add(ambient);

const pinkLight = new THREE.PointLight(0xff4fd8, 12, 24, 2);
pinkLight.position.set(5, 3, 6);
scene.add(pinkLight);

const cyanLight = new THREE.PointLight(0x33f0ff, 10, 24, 2);
cyanLight.position.set(-6, -4, 5);
scene.add(cyanLight);

const coreGroup = new THREE.Group();
scene.add(coreGroup);

const orbGeometry = new THREE.IcosahedronGeometry(2.15, 8);
const orbMaterial = new THREE.MeshPhysicalMaterial({
  color: 0xffe68a,
  emissive: 0x401056,
  emissiveIntensity: 0.8,
  roughness: 0.18,
  metalness: 0.42,
  clearcoat: 1,
  transparent: true,
  opacity: 0.78,
  wireframe: true,
});
const orb = new THREE.Mesh(orbGeometry, orbMaterial);
coreGroup.add(orb);

const haloGeometry = new THREE.TorusGeometry(3.35, 0.045, 24, 300);
const haloMaterial = new THREE.MeshBasicMaterial({
  color: 0x33f0ff,
  transparent: true,
  opacity: 0.75,
});
const halo = new THREE.Mesh(haloGeometry, haloMaterial);
halo.rotation.x = Math.PI * 0.35;
halo.rotation.y = Math.PI * 0.12;
coreGroup.add(halo);

const halo2 = halo.clone();
halo2.material = haloMaterial.clone();
halo2.material.color.set(0xff4fd8);
halo2.material.opacity = 0.45;
halo2.scale.setScalar(0.8);
halo2.rotation.x = -Math.PI * 0.55;
halo2.rotation.z = Math.PI * 0.22;
coreGroup.add(halo2);

const starCount = 1200;
const starsGeometry = new THREE.BufferGeometry();
const starPositions = new Float32Array(starCount * 3);
const starSizes = new Float32Array(starCount);

for (let i = 0; i < starCount; i += 1) {
  const stride = i * 3;
  const radius = 10 + Math.random() * 22;
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);

  starPositions[stride] = radius * Math.sin(phi) * Math.cos(theta);
  starPositions[stride + 1] = radius * Math.sin(phi) * Math.sin(theta);
  starPositions[stride + 2] = radius * Math.cos(phi);
  starSizes[i] = 0.6 + Math.random() * 1.8;
}

starsGeometry.setAttribute(
  "position",
  new THREE.BufferAttribute(starPositions, 3),
);
starsGeometry.setAttribute("size", new THREE.BufferAttribute(starSizes, 1));

const starsMaterial = new THREE.PointsMaterial({
  color: 0xfff1fb,
  size: 0.08,
  transparent: true,
  opacity: 0.85,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});

const stars = new THREE.Points(starsGeometry, starsMaterial);
scene.add(stars);

const cursor = { x: 0, y: 0 };
window.addEventListener("pointermove", (event) => {
  cursor.x = (event.clientX / window.innerWidth) * 2 - 1;
  cursor.y = (event.clientY / window.innerHeight) * 2 - 1;
});

function randomPercentage() {
  return Math.floor(Math.random() * 101);
}

function lookupVerdict(value) {
  return (
    currentVerdicts.find((entry) => value <= entry.max)?.text ??
    currentVerdicts.at(-1).text
  );
}

function applyPercentage(value) {
  currentScore = value;
  percentageEl.textContent = `${value}%`;
  verdictEl.textContent = lookupVerdict(value);

  const hue = 10 + value * 1.1;
  document.documentElement.style.setProperty("--score-hue", `${hue}`);
  document.documentElement.style.setProperty("--score-fill", `${value}%`);
  syncUrl();
  setShareFeedback("");

  shellEl.classList.remove("pulse");
  void shellEl.offsetWidth;
  shellEl.classList.add("pulse");
}

rerollBtn.addEventListener("click", () => {
  applyPercentage(randomPercentage());
});

nameFormEl.addEventListener("submit", (event) => {
  event.preventDefault();

  currentGuestName = titleCaseName(normalizeName(nameInputEl.value));
  currentVerdicts = buildVerdicts(currentGuestName);
  updateNameReferences(currentGuestName);
  applyPercentage(randomPercentage());
});

shamefulShareBtn.addEventListener("click", async () => {
  const shareUrl = buildShareUrl(currentGuestName, currentScore);
  const shareText = buildShareText();

  try {
    const shareBlob = await createSharePoster();
    const shareFile = new File(
      [shareBlob],
      `${slugifyName(currentGuestName) || "guest"}-${currentScore}.png`,
      { type: "image/png" },
    );

    if (
      navigator.share &&
      navigator.canShare &&
      navigator.canShare({ files: [shareFile] })
    ) {
      await navigator.share({
        title: `Will ${currentGuestName} Show Up?`,
        text: shareText,
        files: [shareFile],
        url: shareUrl,
      });
      setShareFeedback(
        "Poster shared. On mobile, pick Instagram or Facebook from the share sheet.",
      );
      return;
    }

    downloadBlob(
      shareBlob,
      `${slugifyName(currentGuestName) || "guest"}-${currentScore}-poster.png`,
    );
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(`${shareText} ${shareUrl}`);
    }
    setShareFeedback(
      "Poster downloaded and caption copied. Upload it to Instagram or Facebook.",
    );
  } catch (error) {
    try {
      const fallbackBlob = await createSharePoster();
      downloadBlob(
        fallbackBlob,
        `${slugifyName(currentGuestName) || "guest"}-${currentScore}-poster.png`,
      );
      setShareFeedback("Poster downloaded. Upload it manually if needed.");
    } catch {
      setShareFeedback("Sharing failed. The shame remains local.");
    }
  }
});

applyPercentage(currentScore);

const clock = new THREE.Clock();

function animate() {
  const elapsed = clock.getElapsedTime();

  coreGroup.rotation.x = elapsed * 0.16 + cursor.y * 0.18;
  coreGroup.rotation.y = elapsed * 0.3 + cursor.x * 0.25;
  coreGroup.position.y = Math.sin(elapsed * 1.4) * 0.2;

  orb.rotation.x += 0.0018;
  orb.rotation.y += 0.0024;
  halo.rotation.z += 0.003;
  halo2.rotation.y -= 0.0034;

  stars.rotation.y = elapsed * 0.03;
  stars.rotation.x = Math.sin(elapsed * 0.14) * 0.08;

  camera.position.x += ((cursor.x * 0.7) - camera.position.x) * 0.035;
  camera.position.y += ((-cursor.y * 0.4) - camera.position.y) * 0.035;
  camera.lookAt(0, 0, 0);

  renderer.render(scene, camera);
  window.requestAnimationFrame(animate);
}

animate();

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
