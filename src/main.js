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
    if (navigator.share) {
      await navigator.share({
        title: `Will ${currentGuestName} Show Up?`,
        text: shareText,
        url: shareUrl,
      });
      setShareFeedback("Shame successfully broadcast.");
      return;
    }

    const socialUrl = new URL("https://twitter.com/intent/tweet");
    socialUrl.searchParams.set("text", shareText);
    socialUrl.searchParams.set("url", shareUrl);
    window.open(socialUrl.toString(), "_blank", "noopener,noreferrer");
    setShareFeedback("Share window opened. Use your powers irresponsibly.");
  } catch (error) {
    try {
      await navigator.clipboard.writeText(`${shareText} ${shareUrl}`);
      setShareFeedback("Share text copied. Paste it anywhere shame is welcome.");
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
