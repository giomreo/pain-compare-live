/* The window that shows a table over the page (every "View table" button of the Data tab). The page behind is darkened and does not move.
   window.openTable({ title, note, body }): body is the block to show; it is put back where it came from when the window closes.
   Closes with the button, a click on the dark part, the Escape key, or a change of page. */
window.openTable = function ({ title, note, body }) {
  const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const win = make('dialog', 'tablewin'), sheet = make('div', 'tsheet'), head = make('div', 'thead'), name = make('h2', '', title), close = make('button', 'btn', 'Close');
  const home = make('span'); home.hidden = true; if (body.parentNode) body.before(home);
  close.type = 'button'; name.id = 'tablewin-title'; win.setAttribute('aria-labelledby', name.id);
  head.append(name, close); sheet.append(head); if (note) sheet.append(make('p', 'meta', note)); sheet.append(body); win.append(sheet);
  body.hidden = false;
  const shut = () => win.close();
  close.addEventListener('click', shut); window.addEventListener('hashchange', shut);
  ['input', 'click'].forEach((n) => sheet.addEventListener(n, () => { sheet.style.minWidth = 'min(' + sheet.offsetWidth + 'px, 100%)'; }, true));   // filtering or turning a page does not make the window narrower
  let down = null; win.addEventListener('pointerdown', (e) => { down = e.target; });
  win.addEventListener('click', (e) => { if (e.target === win && down === win) shut(); });   // a drag that starts in the table does not close it
  win.addEventListener('close', () => { window.removeEventListener('hashchange', shut); body.hidden = true; if (home.parentNode) home.replaceWith(body); win.remove(); });
  document.querySelector('main').append(win);   // inside main, so that js/ui.js also pages and fits this table
  win.showModal();
};
