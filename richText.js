const ALLOWED_TAGS = new Set([
  'P',
  'BR',
  'STRONG',
  'B',
  'EM',
  'I',
  'U',
  'S',
  'STRIKE',
  'H1',
  'H2',
  'H3',
  'H4',
  'UL',
  'OL',
  'LI',
  'BLOCKQUOTE',
  'DIV',
  'SPAN',
  'FONT',
  'A',
  'HR',
]);

const STYLE_TAGS = new Set([
  'P',
  'DIV',
  'SPAN',
  'H1',
  'H2',
  'H3',
  'H4',
  'BLOCKQUOTE',
  'LI',
  'UL',
  'OL',
]);

const REMOVE_TAGS = new Set([
  'SCRIPT',
  'STYLE',
  'IFRAME',
  'OBJECT',
  'EMBED',
  'FORM',
  'INPUT',
  'BUTTON',
  'SELECT',
  'TEXTAREA',
  'LINK',
  'META',
  'SVG',
  'MATH',
]);

const escapeHtml = (value) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');

const sanitizeStyle = (style) => {
  if (typeof style !== 'string') return '';
  const allowed = /^(font-size|font-family|color|background-color|text-align)\s*:/i;
  const unsafe = /url\s*\(|expression\s*\(|javascript:|@import|behavior\s*:/i;
  const declarations = style
    .split(';')
    .map((part) => part.trim())
    .filter(Boolean)
    .filter((part) => allowed.test(part) && !unsafe.test(part));

  return declarations.slice(0, 8).join('; ');
};

export const sanitizeBlogHtml = (html) => {
  if (typeof html !== 'string' || !html.trim()) return '';

  const doc = new DOMParser().parseFromString(`<div id="growaansh-blog-root">${html}</div>`, 'text/html');
  const root = doc.getElementById('growaansh-blog-root');
  if (!root) return '';

  const cleanNode = (node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) return;
      if (child.nodeType !== Node.ELEMENT_NODE) {
        child.remove();
        return;
      }

      const tag = child.tagName;
      if (REMOVE_TAGS.has(tag)) {
        child.remove();
        return;
      }

      if (!ALLOWED_TAGS.has(tag)) {
        while (child.firstChild) node.insertBefore(child.firstChild, child);
        node.removeChild(child);
        return;
      }

      [...child.attributes].forEach((attr) => {
        const name = attr.name.toLowerCase();
        const keep =
          (tag === 'A' && ['href', 'target', 'rel'].includes(name)) ||
          (tag === 'FONT' && name === 'size') ||
          (STYLE_TAGS.has(tag) && name === 'style');
        if (!keep) child.removeAttribute(attr.name);
      });

      if (tag === 'FONT') {
        const size = Number(child.getAttribute('size'));
        child.setAttribute('size', Number.isFinite(size) ? String(Math.min(7, Math.max(1, size))) : '3');
      }

      if (tag === 'A') {
        const href = child.getAttribute('href') || '';
        if (!/^(https?:|mailto:|tel:)/i.test(href.trim())) {
          child.removeAttribute('href');
        }
        child.setAttribute('target', '_blank');
        child.setAttribute('rel', 'noopener noreferrer');
      }

      if (STYLE_TAGS.has(tag) && child.hasAttribute('style')) {
        const clean = sanitizeStyle(child.getAttribute('style'));
        if (clean) child.setAttribute('style', clean);
        else child.removeAttribute('style');
      }

      cleanNode(child);
    });
  };

  cleanNode(root);
  return root.innerHTML;
};

export const blogContentToHtml = (content) => {
  const value = typeof content === 'string' ? content.trim() : '';
  if (!value) return '';
  if (/<[a-z][\s\S]*>/i.test(value)) return sanitizeBlogHtml(value);

  return value
    .split(/\n{2,}/)
    .map((paragraph) => `<p>${escapeHtml(paragraph).replace(/\n/g, '<br>')}</p>`)
    .join('');
};

export const stripHtmlToText = (html) => {
  if (typeof html !== 'string' || !html.trim()) return '';
  if (!/<[a-z][\s\S]*>/i.test(html)) return html;

  const doc = new DOMParser().parseFromString(`<div>${html}</div>`, 'text/html');
  const root = doc.body;
  root.querySelectorAll('br').forEach((br) => br.replaceWith('\n'));
  root
    .querySelectorAll('p, div, h1, h2, h3, h4, li, blockquote, hr')
    .forEach((el) => el.appendChild(doc.createTextNode('\n')));

  return (root.textContent || '')
    .replace(/\u00a0/g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
};
