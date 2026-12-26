import { readFileSync, writeFileSync } from 'node:fs';
import { Resvg } from '@resvg/resvg-js';

// Use the prototype's own SVG for the home screen and launch screen.
const html = readFileSync('www/index.html', 'utf8');
const logo = html.match(/const\s+logo\s*=\s*`(<svg[^>]*>[\s\S]*?<\/svg>)`/)?.[1];
if (!logo) {
    throw new Error('Missing inline SVG logo in the prototype');
}

const assets = 'ios/App/App/Assets.xcassets';
const artwork = logo.slice(logo.indexOf('>') + 1, logo.lastIndexOf('</svg>'));
function render(viewBox, body, size) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${viewBox}">${body}</svg>`;
    return new Resvg(svg, { background: '#e9f3ff' }).render().asPng();
}

// iOS supplies the icon mask. Keep the artwork full bleed underneath.
const icon = render('0 0 48 48', artwork.replace(/ rx="15"/, ''), 1024);
writeFileSync(`${assets}/AppIcon.appiconset/AppIcon-512@2x.png`, icon);
const splash = `${assets}/Splash.imageset`;
for (const { filename, scale } of JSON.parse(readFileSync(`${splash}/Contents.json`, 'utf8')).images) {
    writeFileSync(`${splash}/${filename}`, render('-168 -168 384 384', artwork, 896 * parseInt(scale, 10)));
}
