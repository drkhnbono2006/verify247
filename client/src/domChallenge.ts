import { hashString } from './utils.js';

interface DrawStep {
  type: 'rect' | 'text' | 'circle' | 'line';
  color: string;
  x: number;
  y: number;
  w?: number;
  h?: number;
  r?: number;
  x2?: number;
  y2?: number;
  text?: string;
  fontSize?: number;
}

interface DomChallengeData {
  id: string;
  width: number;
  height: number;
  steps: DrawStep[];
}

export async function solveDomChallenge(challenge: DomChallengeData): Promise<{ id: string; hash: string }> {
  const canvas = document.createElement('canvas');
  canvas.width = challenge.width;
  canvas.height = challenge.height;
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    return { id: challenge.id, hash: '' };
  }

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, challenge.width, challenge.height);

  for (const step of challenge.steps) {
    ctx.fillStyle = step.color;
    ctx.strokeStyle = step.color;

    switch (step.type) {
      case 'rect':
        ctx.fillRect(step.x, step.y, step.w!, step.h!);
        break;
      case 'text':
        ctx.font = `${step.fontSize}px sans-serif`;
        ctx.fillText(step.text!, step.x, step.y);
        break;
      case 'circle':
        ctx.beginPath();
        ctx.arc(step.x, step.y, step.r!, 0, Math.PI * 2);
        ctx.fill();
        break;
      case 'line':
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(step.x, step.y);
        ctx.lineTo(step.x2!, step.y2!);
        ctx.stroke();
        break;
    }
  }

  const imageData = ctx.getImageData(0, 0, challenge.width, challenge.height);
  const rawBytes = new Uint8Array(imageData.data.buffer);
  const hashHex = await hashArrayBuffer(rawBytes);

  return { id: challenge.id, hash: hashHex };
}

async function hashArrayBuffer(data: Uint8Array): Promise<string> {
  const buffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(buffer), (b) => b.toString(16).padStart(2, '0')).join('');
}
