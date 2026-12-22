#!/usr/bin/env node
/**
 * 生成 BlockbenchSuperAgentMCP 仓库图标。
 * - assets/icon.svg 为可缩放矢量源文件
 * - assets/icon.png 为 512x512 透明圆角位图（检测到 Chrome/Chromium 时生成）
 *
 * 用法：node scripts/generate-icon.mjs
 * 可用 CHROME_PATH 指定浏览器可执行文件。
 */
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'assets');
const svgPath = join(outDir, 'icon.svg');
const pngPath = join(outDir, 'icon.png');

const star = (cx, cy, outer, inner = outer * 0.24) => {
    const points = [];
    for (let i = 0; i < 8; i++) {
        const angle = -Math.PI / 2 + (i * Math.PI) / 4;
        const radius = i % 2 ? inner : outer;
        points.push(`${(cx + Math.cos(angle) * radius).toFixed(1)},${(cy + Math.sin(angle) * radius).toFixed(1)}`);
    }
    return points.join(' ');
};

// 椭圆轨道上的点，绕中心旋转 -18°。
const orbitPoint = (tDegrees) => {
    const t = (tDegrees * Math.PI) / 180;
    const x = 212 * Math.cos(t);
    const y = 84 * Math.sin(t);
    const angle = (-18 * Math.PI) / 180;
    return [256 + x * Math.cos(angle) - y * Math.sin(angle), 264 + x * Math.sin(angle) + y * Math.cos(angle)];
};
const [nodeAx, nodeAy] = orbitPoint(-151);
const [nodeBx, nodeBy] = orbitPoint(28);

const grid = [];
for (let p = 32; p < 512; p += 64) {
    grid.push(`<path d="M${p} 0V512M0 ${p}H512"/>`);
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512" role="img" aria-labelledby="title desc">
  <title id="title">BlockbenchSuperAgentMCP</title>
  <desc id="desc">深色圆角方块内，一枚由紫色与绿色两面组成的等距方块，接缝处镶着一枚青白色独立补块，周围有轨道与星光。</desc>
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#11182d"/>
      <stop offset=".52" stop-color="#0b1222"/>
      <stop offset="1" stop-color="#07101b"/>
    </linearGradient>
    <radialGradient id="glowA" cx=".24" cy=".2" r=".64">
      <stop offset="0" stop-color="#8b5cf6" stop-opacity=".46"/>
      <stop offset=".55" stop-color="#8b5cf6" stop-opacity=".12"/>
      <stop offset="1" stop-color="#8b5cf6" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glowB" cx=".82" cy=".82" r=".58">
      <stop offset="0" stop-color="#22d3ee" stop-opacity=".28"/>
      <stop offset="1" stop-color="#22d3ee" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="topLeft" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#f5f3ff"/>
      <stop offset="1" stop-color="#c4b5fd"/>
    </linearGradient>
    <linearGradient id="topRight" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ecfdf5"/>
      <stop offset="1" stop-color="#6ee7b7"/>
    </linearGradient>
    <linearGradient id="left" x1=".1" y1="0" x2=".9" y2="1">
      <stop offset="0" stop-color="#a78bfa"/>
      <stop offset=".55" stop-color="#7c3aed"/>
      <stop offset="1" stop-color="#5b21b6"/>
    </linearGradient>
    <linearGradient id="right" x1=".05" y1="0" x2=".95" y2="1">
      <stop offset="0" stop-color="#6ee7b7"/>
      <stop offset=".55" stop-color="#10b981"/>
      <stop offset="1" stop-color="#047857"/>
    </linearGradient>
    <linearGradient id="patchLeft" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#bdf4ff"/>
      <stop offset="1" stop-color="#38bdf8"/>
    </linearGradient>
    <linearGradient id="patchRight" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffffff"/>
      <stop offset="1" stop-color="#5eead4"/>
    </linearGradient>
    <linearGradient id="orbit" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#67e8f9"/>
      <stop offset=".5" stop-color="#818cf8"/>
      <stop offset="1" stop-color="#f0abfc"/>
    </linearGradient>
    <linearGradient id="border" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#a78bfa"/>
      <stop offset=".5" stop-color="#22d3ee"/>
      <stop offset="1" stop-color="#34d399"/>
    </linearGradient>
    <clipPath id="tile">
      <rect width="512" height="512" rx="112"/>
    </clipPath>
    <filter id="soft" x="-60%" y="-60%" width="220%" height="220%">
      <feGaussianBlur stdDeviation="14"/>
    </filter>
    <filter id="glow" x="-80%" y="-80%" width="260%" height="260%">
      <feGaussianBlur stdDeviation="10" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <filter id="spark" x="-100%" y="-100%" width="300%" height="300%">
      <feGaussianBlur stdDeviation="5" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>

  <g clip-path="url(#tile)">
    <rect width="512" height="512" fill="url(#bg)"/>
    <rect width="512" height="512" fill="url(#glowA)"/>
    <rect width="512" height="512" fill="url(#glowB)"/>
    <g stroke="#cbd5e1" stroke-opacity=".065" stroke-width="1">${grid.join('')}</g>
    <circle cx="256" cy="264" r="198" fill="#0f172a" stroke="#cbd5e1" stroke-opacity=".1" stroke-width="2"/>

    <ellipse cx="256" cy="264" rx="212" ry="84" transform="rotate(-18 256 264)" fill="none"
      stroke="url(#orbit)" stroke-width="4" stroke-linecap="round" stroke-dasharray="3 17" opacity=".62"/>
    <circle cx="${nodeAx.toFixed(1)}" cy="${nodeAy.toFixed(1)}" r="11" fill="#c4b5fd" filter="url(#spark)"/>
    <circle cx="${nodeAx.toFixed(1)}" cy="${nodeAy.toFixed(1)}" r="5" fill="#f5f3ff"/>
    <circle cx="${nodeBx.toFixed(1)}" cy="${nodeBy.toFixed(1)}" r="12" fill="#5eead4" filter="url(#spark)"/>
    <circle cx="${nodeBx.toFixed(1)}" cy="${nodeBy.toFixed(1)}" r="5.5" fill="#ecfeff"/>

    <ellipse cx="256" cy="440" rx="142" ry="24" fill="#020617" opacity=".7" filter="url(#soft)"/>

    <!-- 等距方块：左紫右绿，对应两块需要接合的原生几何 -->
    <polygon points="256,82 104,168 256,254" fill="url(#topLeft)"/>
    <polygon points="256,82 408,168 256,254" fill="url(#topRight)"/>
    <polygon points="104,168 256,254 256,434 104,348" fill="url(#left)"/>
    <polygon points="408,168 256,254 256,434 408,348" fill="url(#right)"/>
    <g fill="none" stroke="#ffffff" stroke-linejoin="round">
      <polygon points="256,82 408,168 256,254 104,168" stroke-opacity=".34" stroke-width="2.4"/>
      <path d="M256 254V434" stroke="#0f172a" stroke-opacity=".35" stroke-width="3"/>
      <path d="M104 168 256 254 408 168" stroke-opacity=".28" stroke-width="2.2"/>
    </g>
    <path d="M256 82 104 168V184L256 98Z" fill="#ffffff" opacity=".13"/>

    <!-- 跨缝的独立补块：签名的镶嵌建模能力 -->
    <g filter="url(#glow)" opacity=".88">
      <polygon points="256,294 216,271.4 216,375.4 256,398" fill="#22d3ee"/>
      <polygon points="256,294 296,271.4 296,375.4 256,398" fill="#99f6e4"/>
    </g>
    <polygon points="256,294 216,271.4 216,375.4 256,398" fill="url(#patchLeft)"/>
    <polygon points="256,294 296,271.4 296,375.4 256,398" fill="url(#patchRight)"/>
    <path d="M256 294V398" stroke="#0f172a" stroke-opacity=".28" stroke-width="2.4"/>
    <path d="M256 294 216 271.4M256 294 296 271.4" stroke="#ffffff" stroke-opacity=".8" stroke-width="2"
      fill="none" stroke-linecap="round"/>

    <!-- 超能 Agent 星芒 -->
    <polygon points="${star(410, 108, 34)}" fill="#e0f2fe" filter="url(#spark)"/>
    <polygon points="${star(410, 108, 17)}" fill="#ffffff"/>
    <polygon points="${star(104, 430, 18)}" fill="#c4b5fd" opacity=".95"/>
  </g>
  <rect x="4" y="4" width="504" height="504" rx="108" fill="none" stroke="url(#border)" stroke-width="4" opacity=".72"/>
</svg>
`;

await mkdir(outDir, { recursive: true });
await writeFile(svgPath, svg, 'utf8');
console.log(`SVG written: ${svgPath}`);

const chromeCandidates = [
    process.env.CHROME_PATH,
    process.platform === 'win32' ? join(process.env.PROGRAMFILES || '', 'Google/Chrome/Application/chrome.exe') : undefined,
    process.platform === 'win32' ? join(process.env['PROGRAMFILES(X86)'] || '', 'Google/Chrome/Application/chrome.exe') : undefined,
    process.platform === 'win32' ? join(process.env.LOCALAPPDATA || '', 'Google/Chrome/Application/chrome.exe') : undefined,
    process.platform === 'darwin' ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : undefined,
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
].filter((candidate) => candidate && existsSync(candidate));

const chrome = chromeCandidates[0];
if (!chrome) {
    console.warn('未找到 Chrome/Chromium，仅生成 SVG。设置 CHROME_PATH 后重试可生成 PNG。');
    process.exit(0);
}

const profile = await mkdtemp(join(tmpdir(), 'ysm-icon-'));
try {
    const result = spawnSync(chrome, [
        '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
        `--user-data-dir=${profile}`, '--window-size=512,512', '--force-device-scale-factor=1',
        '--default-background-color=00000000', `--screenshot=${pngPath}`, pathToFileURL(svgPath).href,
    ], { stdio: 'ignore', timeout: 45_000 });
    if (result.error || result.status !== 0 || !existsSync(pngPath)) {
        throw result.error ?? new Error(`Chrome 生成 PNG 失败（exit ${result.status}）`);
    }
    console.log(`PNG written: ${pngPath}`);
} finally {
    await rm(profile, { recursive: true, force: true });
}
