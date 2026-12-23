/**
 * Deterministic, zero-dependency CSS and JavaScript minifiers for generated
 * WordPress plugin assets. Preserves strings, regex literals, calc() spacing,
 * and leading /*! license/version banners while keeping valid syntax.
 */

export function minifyCss(source: string): string {
  if (!source) return '';
  const len = source.length;
  let out = '';
  let i = 0;

  // Preserve leading license/version banner comment if present
  while (i < len && /\s/.test(source[i])) i++;
  if (source.startsWith('/*!', i)) {
    const end = source.indexOf('*/', i + 3);
    if (end !== -1) {
      out += source.slice(i, end + 2) + '\n';
      i = end + 2;
    }
  }

  let body = '';
  while (i < len) {
    const ch = source[i];
    const next = source[i + 1];

    // Preserve quoted strings intact
    if (ch === '"' || ch === "'") {
      const quote = ch;
      body += ch;
      i++;
      while (i < len) {
        const c = source[i];
        body += c;
        if (c === '\\' && i + 1 < len) {
          body += source[i + 1];
          i += 2;
          continue;
        }
        i++;
        if (c === quote) break;
      }
      continue;
    }

    // Strip standard /* ... */ comments
    if (ch === '/' && next === '*') {
      const end = source.indexOf('*/', i + 2);
      i = end === -1 ? len : end + 2;
      continue;
    }

    // Collapse runs of whitespace into a single space
    if (/\s/.test(ch)) {
      while (i < len && /\s/.test(source[i])) i++;
      if (body.length > 0 && body[body.length - 1] !== ' ') {
        body += ' ';
      }
      continue;
    }

    body += ch;
    i++;
  }

  // Safely trim whitespace around structural CSS tokens (never touching inside strings or calc + / -)
  // We split out quoted segments so regex replacements never alter string contents.
  const segments: string[] = [];
  let cursor = 0;
  let k = 0;
  while (k < body.length) {
    const c = body[k];
    if (c === '"' || c === "'") {
      if (k > cursor) segments.push(compressCssSegment(body.slice(cursor, k)));
      const start = k;
      const quote = c;
      k++;
      while (k < body.length) {
        if (body[k] === '\\' && k + 1 < body.length) {
          k += 2;
          continue;
        }
        if (body[k] === quote) {
          k++;
          break;
        }
        k++;
      }
      segments.push(body.slice(start, k));
      cursor = k;
      continue;
    }
    k++;
  }
  if (cursor < body.length) {
    segments.push(compressCssSegment(body.slice(cursor)));
  }

  return (out + segments.join('')).trim();
}

function compressCssSegment(seg: string): string {
  return seg
    .replace(/\s*([{}:;,>~])\s*/g, '$1')
    .replace(/;}/g, '}')
    .replace(/\(\s+/g, '(')
    .replace(/\s+\)/g, ')')
    .replace(/(?<!:)(\b(?:and|or|not))\(/gi, '$1 (')
    .replace(/!important/gi, '!important');
}

const REGEX_PRECEDING_KEYWORDS = new Set([
  'return',
  'throw',
  'case',
  'in',
  'instanceof',
  'typeof',
  'void',
  'delete',
  'new',
  'do',
  'else',
  'of',
  'yield',
  'await',
]);

function canPrecedeRegex(prevToken: string): boolean {
  if (!prevToken) return true;
  if (REGEX_PRECEDING_KEYWORDS.has(prevToken)) return true;
  const lastChar = prevToken[prevToken.length - 1];
  return '([{:;,=!?&|+-*%^~<>'.includes(lastChar);
}

/**
 * Lexer-based JS minifier that strips comments and redundant whitespace while
 * preserving strings, template literals, regex literals, and ASI-safe newlines.
 */
export function minifyJs(source: string): string {
  if (!source) return '';
  const len = source.length;
  let i = 0;
  let banner = '';

  while (i < len && /\s/.test(source[i])) i++;
  if (source.startsWith('/*!', i)) {
    const end = source.indexOf('*/', i + 3);
    if (end !== -1) {
      banner = source.slice(i, end + 2) + '\n';
      i = end + 2;
    }
  }

  const lines: string[] = [];
  let currentLine = '';
  let lastNonWsToken = '';

  const flushLine = () => {
    const trimmed = currentLine.trim();
    if (trimmed) {
      lines.push(trimmed);
    }
    currentLine = '';
  };

  while (i < len) {
    const ch = source[i];
    const next = source[i + 1];

    // Newline
    if (ch === '\r' || ch === '\n') {
      flushLine();
      i++;
      continue;
    }

    // Horizontal whitespace
    if (ch === ' ' || ch === '\t' || ch === '\f' || ch === '\v') {
      while (i < len && (source[i] === ' ' || source[i] === '\t' || source[i] === '\f' || source[i] === '\v')) {
        i++;
      }
      if (currentLine.length > 0 && currentLine[currentLine.length - 1] !== ' ') {
        currentLine += ' ';
      }
      continue;
    }

    // Single-line comment
    if (ch === '/' && next === '/') {
      i += 2;
      while (i < len && source[i] !== '\n' && source[i] !== '\r') i++;
      continue;
    }

    // Multi-line comment
    if (ch === '/' && next === '*') {
      const end = source.indexOf('*/', i + 2);
      if (end === -1) {
        i = len;
      } else {
        const hadNewline = source.slice(i, end + 2).includes('\n');
        i = end + 2;
        if (hadNewline) {
          flushLine();
        } else if (currentLine.length > 0 && currentLine[currentLine.length - 1] !== ' ') {
          currentLine += ' ';
        }
      }
      continue;
    }

    // Single or double quoted string
    if (ch === '"' || ch === "'") {
      const quote = ch;
      let str = ch;
      i++;
      while (i < len) {
        const c = source[i];
        str += c;
        if (c === '\\' && i + 1 < len) {
          str += source[i + 1];
          i += 2;
          continue;
        }
        i++;
        if (c === quote) break;
      }
      currentLine += str;
      lastNonWsToken = quote;
      continue;
    }

    // Template literal
    if (ch === '`') {
      let tpl = '`';
      i++;
      while (i < len) {
        const c = source[i];
        tpl += c;
        if (c === '\\' && i + 1 < len) {
          tpl += source[i + 1];
          i += 2;
          continue;
        }
        i++;
        if (c === '`') break;
      }
      currentLine += tpl;
      lastNonWsToken = '`';
      continue;
    }

    // Regex literal
    if (ch === '/' && canPrecedeRegex(lastNonWsToken)) {
      let rx = '/';
      let inClass = false;
      i++;
      while (i < len) {
        const c = source[i];
        rx += c;
        if (c === '\\' && i + 1 < len) {
          rx += source[i + 1];
          i += 2;
          continue;
        }
        if (c === '[') inClass = true;
        else if (c === ']') inClass = false;
        else if (c === '/' && !inClass) {
          i++;
          while (i < len && /[a-z]/i.test(source[i])) {
            rx += source[i];
            i++;
          }
          break;
        }
        i++;
      }
      currentLine += rx;
      lastNonWsToken = '/';
      continue;
    }

    // Identifiers / keywords
    if (/[A-Za-z_$]/.test(ch)) {
      let ident = '';
      while (i < len && /[A-Za-z0-9_$]/.test(source[i])) {
        ident += source[i];
        i++;
      }
      currentLine += ident;
      lastNonWsToken = ident;
      continue;
    }

    // Numbers
    if (/[0-9]/.test(ch)) {
      let num = '';
      while (i < len && /[0-9a-fA-FxXoObB._]/.test(source[i])) {
        num += source[i];
        i++;
      }
      currentLine += num;
      lastNonWsToken = num;
      continue;
    }

    // Punctuation/operators: safely trim adjacent spaces when unambiguous
    const prevCh = currentLine.length > 0 ? currentLine[currentLine.length - 1] : '';
    const isTrimLeftPunct = '([{;,?:'.includes(ch) || ch === ')' || ch === ']' || ch === '}';
    if (isTrimLeftPunct && prevCh === ' ') {
      // Keep space before '(' if preceded by keyword like return/if/else/case/typeof/in/of
      const beforeSpace = currentLine.slice(0, -1);
      const keepBeforeParen =
        ch === '(' && /\b(?:return|throw|case|in|of|typeof|delete|void|new|else)$/.test(beforeSpace);
      const keepBeforeBrace =
        ch === '{' && /\b(?:return|else|do|try|finally)$/.test(beforeSpace);
      if (!keepBeforeParen && !keepBeforeBrace) {
        currentLine = beforeSpace;
      }
    }

    currentLine += ch;
    lastNonWsToken = ch;
    i++;

    // Skip spaces immediately after non-ambiguous open/separator punctuation
    if ('([{;,'.includes(ch)) {
      while (i < len && (source[i] === ' ' || source[i] === '\t')) {
        i++;
      }
    }
  }

  flushLine();

  // Merge consecutive lines safely when the previous line ends with `{`, `;`, `,`, or `}` (where safe)
  let merged = '';
  for (let idx = 0; idx < lines.length; idx++) {
    const line = lines[idx];
    if (!merged) {
      merged = line;
      continue;
    }
    const prevEnd = merged[merged.length - 1];
    const nextStart = line[0];
    if (
      prevEnd === ';' ||
      prevEnd === '{' ||
      prevEnd === ',' ||
      (prevEnd === '}' && (nextStart === ';' || nextStart === ')' || nextStart === ']' || nextStart === ','))
    ) {
      merged += line;
    } else {
      merged += '\n' + line;
    }
  }

  return (banner + merged).trim();
}

export function formatByteSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}
