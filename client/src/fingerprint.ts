import { FingerprintData } from './types.js';
import { hashString } from './utils.js';

const AUTOMATION_GLOBALS = [
  '__playwright',
  '__playwright_evaluation_script__',
  '__selenium_unwrapped',
  '__webdriver_evaluate',
  '__selenium_evaluate',
  '__webdriver_script_function',
  '__webdriver_script_func',
  '__lastWatirAlert',
  '__lastWatirConfirm',
  '__lastWatirPrompt',
  '_phantom',
  'callPhantom',
  '__nightmare',
  '_selenium',
  'calledSelenium',
  '_Selenium_IDE_Recorder',
  'domAutomation',
  'domAutomationController',
];

export async function collectFingerprint(): Promise<FingerprintData> {
  const automationProperties: string[] = [];
  for (const prop of AUTOMATION_GLOBALS) {
    if (prop in window || prop in (document as any)) {
      automationProperties.push(prop);
    }
  }

  const headlessSignals: string[] = [];

  if (!navigator.languages || navigator.languages.length === 0) {
    headlessSignals.push('no_languages');
  }

  if (navigator.plugins && navigator.plugins.length === 0 && !('ontouchstart' in window)) {
    headlessSignals.push('no_plugins_desktop');
  }

  if (screen.width === 0 && screen.height === 0) {
    headlessSignals.push('zero_screen');
  }

  if (screen.width === 800 && screen.height === 600) {
    headlessSignals.push('default_headless_screen');
  }

  const webglInfo = getWebGLInfo();
  if (webglInfo.renderer.toLowerCase().includes('swiftshader')) {
    headlessSignals.push('swiftshader');
  }

  const canvasHash = await getCanvasHash();

  return {
    webdriverPresent: !!(navigator as any).webdriver,
    pluginCount: navigator.plugins ? navigator.plugins.length : 0,
    languages: Array.from(navigator.languages || []),
    screenResolution: [screen.width, screen.height],
    colorDepth: screen.colorDepth,
    hardwareConcurrency: navigator.hardwareConcurrency || 0,
    deviceMemory: (navigator as any).deviceMemory,
    timezoneOffset: new Date().getTimezoneOffset(),
    touchSupport: 'ontouchstart' in window || navigator.maxTouchPoints > 0,
    webglRenderer: webglInfo.renderer,
    webglVendor: webglInfo.vendor,
    canvasHash,
    automationProperties,
    headlessSignals,
  };
}

function getWebGLInfo(): { renderer: string; vendor: string } {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    if (!gl) return { renderer: '', vendor: '' };

    const debugInfo = (gl as WebGLRenderingContext).getExtension('WEBGL_debug_renderer_info');
    if (!debugInfo) return { renderer: '', vendor: '' };

    return {
      renderer: (gl as WebGLRenderingContext).getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || '',
      vendor: (gl as WebGLRenderingContext).getParameter(debugInfo.UNMASKED_VENDOR_WEBGL) || '',
    };
  } catch {
    return { renderer: '', vendor: '' };
  }
}

async function getCanvasHash(): Promise<string> {
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 200;
    canvas.height = 50;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';

    ctx.textBaseline = 'top';
    ctx.font = '14px Arial';
    ctx.fillStyle = '#f60';
    ctx.fillRect(125, 1, 62, 20);
    ctx.fillStyle = '#069';
    ctx.fillText('AI-Verify-FP', 2, 15);
    ctx.fillStyle = 'rgba(102, 204, 0, 0.7)';
    ctx.fillText('AI-Verify-FP', 4, 17);

    const dataUrl = canvas.toDataURL();
    return hashString(dataUrl);
  } catch {
    return '';
  }
}
