import { writeFileSync } from 'fs';
import { createCanvas } from 'canvas';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const sizes = [16, 32, 48, 128];

function drawIcon(size) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');

  const gradient = ctx.createLinearGradient(0, 0, size, size);
  gradient.addColorStop(0, '#1E3A5F');
  gradient.addColorStop(1, '#334E68');

  const radius = size * 0.2;
  ctx.beginPath();
  ctx.moveTo(radius, 0);
  ctx.lineTo(size - radius, 0);
  ctx.quadraticCurveTo(size, 0, size, radius);
  ctx.lineTo(size, size - radius);
  ctx.quadraticCurveTo(size, size, size - radius, size);
  ctx.lineTo(radius, size);
  ctx.quadraticCurveTo(0, size, 0, size - radius);
  ctx.lineTo(0, radius);
  ctx.quadraticCurveTo(0, 0, radius, 0);
  ctx.closePath();
  ctx.fillStyle = gradient;
  ctx.fill();

  const scale = size / 128;
  const walletX = 34 * scale;
  const walletY = 28 * scale;
  const walletW = 60 * scale;
  const walletH = 52 * scale;

  ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
  roundRect(ctx, walletX, walletY + 20 * scale, walletW, walletH, 6 * scale);
  ctx.fill();

  ctx.fillStyle = '#E74C3C';
  roundRect(ctx, walletX, walletY + 20 * scale, walletW, 12 * scale, 6 * scale);
  ctx.fill();

  ctx.fillStyle = '#27AE60';
  ctx.beginPath();
  ctx.arc(walletX + 18 * scale, walletY + 64 * scale, 10 * scale, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#F39C12';
  ctx.beginPath();
  ctx.arc(walletX + 42 * scale, walletY + 64 * scale, 10 * scale, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#1E3A5F';
  ctx.beginPath();
  ctx.moveTo(walletX + 8 * scale, walletY + 10 * scale);
  ctx.lineTo(walletX + 52 * scale, walletY + 10 * scale);
  ctx.lineTo(walletX + 56 * scale, walletY + 14 * scale);
  ctx.lineTo(walletX + 4 * scale, walletY + 14 * scale);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#1E3A5F';
  ctx.lineWidth = 4 * scale;
  ctx.beginPath();
  ctx.arc(walletX + 30 * scale, walletY + 46 * scale, 14 * scale, 0, Math.PI * 2);
  ctx.setLineDash([12 * scale, 8 * scale]);
  ctx.lineDashOffset = -20 * scale;
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#1E3A5F';
  ctx.font = `bold ${12 * scale}px Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('70%', walletX + 30 * scale, walletY + 51 * scale);

  if (size >= 48) {
    ctx.fillStyle = 'white';
    ctx.font = `bold ${14 * scale}px Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('智慧记账', size / 2, size - 18 * scale);
  }

  return canvas.toBuffer('image/png');
}

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

const iconsDir = path.join(__dirname, '..', 'src', 'assets', 'icons');

sizes.forEach(size => {
  const buffer = drawIcon(size);
  writeFileSync(path.join(iconsDir, `icon-${size}.png`), buffer);
  console.log(`Generated icon-${size}.png`);
});

console.log('All icons generated successfully!');
