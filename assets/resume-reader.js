import { profile } from '/content.js';
import { getDocument, GlobalWorkerOptions } from './pdfjs/pdf.js';

// PDF.js is loaded only on this page. Every visit reads the configured PDF file.
GlobalWorkerOptions.workerSrc = '/assets/pdfjs/pdf.worker.js';
document.title = `${profile.name} — Resume`;
document.querySelector('#title').textContent = `${profile.name} — Resume`;
const original = document.querySelector('#original');
const message = document.querySelector('#status');
const pages = document.querySelector('#pages');
if (profile.resumePath) { original.href = profile.resumePath; original.hidden = false; }

try {
  if (!profile.resumePath) throw new Error('No approved resume is configured.');
  const documentPdf = await getDocument({
    url: profile.resumePath,
    standardFontDataUrl: '/assets/pdfjs/standard_fonts/',
  }).promise;
  const renderPages = [];
  for (let number = 1; number <= documentPdf.numPages; number++) {
    const page = await documentPdf.getPage(number);
    const originalSize = page.getViewport({scale:1});
    const wrapper = document.createElement('section');
    wrapper.className = 'page';
    wrapper.setAttribute('aria-label', `Resume page ${number} of ${documentPdf.numPages}`);
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden','true');
    const text = document.createElement('div');
    text.className = 'sr-only';
    const content = await page.getTextContent();
    text.textContent = content.items.map(item => item.str || '').join(' ');
    wrapper.append(canvas,text);
    pages.append(wrapper);
    let rendering = false;
    let requested = false;
    const render = async () => {
      if (rendering) { requested = true; return; }
      rendering = true;
      try {
        const width = Math.min(pages.clientWidth,1000);
        const viewport = page.getViewport({scale:width / originalSize.width * Math.min(devicePixelRatio || 1,2)});
        canvas.width = Math.round(viewport.width);
        canvas.height = Math.round(viewport.height);
        wrapper.style.width = `${width}px`;
        await page.render({canvasContext:canvas.getContext('2d'),viewport}).promise;
      } finally {
        rendering = false;
        if (requested) { requested = false; await render(); }
      }
    };
    await render();
    renderPages.push(render);
  }
  message.textContent = `${documentPdf.numPages} ${documentPdf.numPages === 1 ? 'page' : 'pages'} · Original PDF`;
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => Promise.all(renderPages.map(render => render())).catch(showError),150);
  });
} catch (error) {
  showError(error);
}

function showError() {
  message.textContent = 'The resume could not be displayed. Open the original PDF using the link above.';
}
