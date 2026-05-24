import { HoneypotData } from './types.js';

let hiddenFieldFilled = false;
let invisibleLinkClicked = false;
let trapFormSubmitted = false;

export function injectHoneypots(): void {
  const input = document.createElement('input');
  input.type = 'text';
  input.name = 'email_confirm';
  input.tabIndex = -1;
  input.autocomplete = 'off';
  input.style.cssText = 'position:absolute;left:-9999px;opacity:0;height:0;width:0;overflow:hidden;';
  input.setAttribute('aria-hidden', 'true');

  input.addEventListener('input', () => {
    hiddenFieldFilled = true;
  });

  const link = document.createElement('a');
  link.href = '#av-trap';
  link.textContent = 'Click here';
  link.tabIndex = -1;
  link.style.cssText = 'position:absolute;left:-9999px;opacity:0;height:0;width:0;overflow:hidden;';
  link.setAttribute('aria-hidden', 'true');

  link.addEventListener('click', (e) => {
    e.preventDefault();
    invisibleLinkClicked = true;
  });

  const form = document.createElement('form');
  form.style.cssText = 'position:absolute;left:-9999px;opacity:0;height:0;width:0;overflow:hidden;';
  form.setAttribute('aria-hidden', 'true');

  const trapInput = document.createElement('input');
  trapInput.type = 'text';
  trapInput.name = 'phone_secondary';
  form.appendChild(trapInput);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    trapFormSubmitted = true;
  });

  document.body.appendChild(input);
  document.body.appendChild(link);
  document.body.appendChild(form);
}

export function getHoneypotData(): HoneypotData {
  return {
    hiddenFieldFilled,
    invisibleLinkClicked,
    trapFormSubmitted,
  };
}
