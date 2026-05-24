import crypto from 'crypto';
import { createCanvas } from 'canvas';
import { store } from '../store/sessionStore.js';

export interface DomChallengeInstruction {
  id: string;
  width: number;
  height: number;
  steps: DrawStep[];
}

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

const COLORS = ['#e74c3c', '#3498db', '#2ecc71', '#f39c12', '#9b59b6', '#1abc9c', '#e67e22', '#34495e'];

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickColor(): string {
  return COLORS[randomInt(0, COLORS.length - 1)];
}

export function generateDomChallenge(): DomChallengeInstruction {
  const width = 200;
  const height = 100;
  const stepCount = randomInt(3, 6);
  const steps: DrawStep[] = [];

  for (let i = 0; i < stepCount; i++) {
    const type = (['rect', 'text', 'circle', 'line'] as const)[randomInt(0, 3)];
    const color = pickColor();

    switch (type) {
      case 'rect':
        steps.push({
          type, color,
          x: randomInt(5, 120), y: randomInt(5, 50),
          w: randomInt(20, 60), h: randomInt(15, 40),
        });
        break;
      case 'text':
        steps.push({
          type, color,
          x: randomInt(5, 100), y: randomInt(20, 80),
          text: crypto.randomBytes(3).toString('hex'),
          fontSize: randomInt(12, 20),
        });
        break;
      case 'circle':
        steps.push({
          type, color,
          x: randomInt(30, 170), y: randomInt(20, 80),
          r: randomInt(8, 25),
        });
        break;
      case 'line':
        steps.push({
          type, color,
          x: randomInt(5, 100), y: randomInt(5, 90),
          x2: randomInt(100, 190), y2: randomInt(5, 90),
        });
        break;
    }
  }

  const id = crypto.randomBytes(16).toString('hex');
  const challenge: DomChallengeInstruction = { id, width, height, steps };

  const expectedHash = renderServerSide(challenge);
  store.storeDomChallenge(id, expectedHash);

  return challenge;
}

function renderServerSide(challenge: DomChallengeInstruction): string {
  const canvas = createCanvas(challenge.width, challenge.height);
  const ctx = canvas.getContext('2d');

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

  const buffer = canvas.toBuffer('raw');
  return crypto.createHash('sha256').update(buffer).digest('hex');
}

export function verifyDomChallenge(challengeId: string, clientHash: string): number {
  if (!challengeId || !clientHash) return 1;

  const record = store.getDomChallenge(challengeId);
  if (!record) return 1;

  store.removeDomChallenge(challengeId);

  if (record.expectedHash === clientHash) return 0;

  return 1;
}
