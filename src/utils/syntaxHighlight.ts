export type TokenKind =
  | 'plain'
  | 'comment'
  | 'directive'
  | 'keyword'
  | 'type'
  | 'string'
  | 'number'
  | 'function'
  | 'key';

export interface CodeToken {
  kind: TokenKind;
  text: string;
}

const KEYWORDS = new Set([
  'if',
  'else',
  'for',
  'while',
  'do',
  'switch',
  'case',
  'break',
  'continue',
  'return',
  'const',
  'let',
  'var',
  'static',
  'volatile',
  'extern',
  'struct',
  'class',
  'public',
  'private',
  'def',
  'import',
  'from',
  'as',
  'try',
  'except',
  'finally',
  'with',
  'true',
  'false',
  'True',
  'False',
  'None',
  'null',
  'HIGH',
  'LOW',
  'INPUT',
  'OUTPUT',
  'INPUT_PULLUP',
  'OUTPUT_OPEN_DRAIN',
]);

const TYPES = new Set([
  'void',
  'int',
  'uint8_t',
  'uint16_t',
  'uint32_t',
  'int32_t',
  'float',
  'double',
  'bool',
  'boolean',
  'char',
  'byte',
  'unsigned',
  'long',
  'String',
  'size_t',
  'TaskHandle_t',
  'SemaphoreHandle_t',
  'Servo',
  'Adafruit_SSD1306',
  'Adafruit_BME280',
  'DHT',
  'WiFiClient',
  'PubSubClient',
  'GPIO',
]);

const CODE_REGEX =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|#(?:include|define|ifdef|endif|pragma)[^\n]*|#[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|0x[0-9a-fA-F]+|\b\d+(?:\.\d+)?(?:UL|L|f|F)?\b|\b[A-Za-z_]\w*(?=\s*\()|\b[A-Za-z_]\w*\b)/g;

export function tokenizeCodeLine(line: string, languageHint = 'cpp'): CodeToken[] {
  if (!line) return [{ kind: 'plain', text: '' }];
  const lang = languageHint.toLowerCase();

  if (lang === 'json') {
    const tokens: CodeToken[] = [];
    const jsonRegex = /("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d+)?/g;
    let last = 0;
    let match: RegExpExecArray | null;
    while ((match = jsonRegex.exec(line)) !== null) {
      if (match.index > last) {
        tokens.push({ kind: 'plain', text: line.slice(last, match.index) });
      }
      if (match[1] !== undefined) {
        tokens.push({ kind: match[2] ? 'key' : 'string', text: match[1] });
        if (match[2]) tokens.push({ kind: 'plain', text: match[2] });
      } else if (match[3] !== undefined) {
        tokens.push({ kind: 'keyword', text: match[3] });
      } else {
        tokens.push({ kind: 'number', text: match[0] });
      }
      last = jsonRegex.lastIndex;
    }
    if (last < line.length) {
      tokens.push({ kind: 'plain', text: line.slice(last) });
    }
    return tokens;
  }

  const tokens: CodeToken[] = [];
  let last = 0;
  let match: RegExpExecArray | null;
  CODE_REGEX.lastIndex = 0;

  while ((match = CODE_REGEX.exec(line)) !== null) {
    if (match.index > last) {
      tokens.push({ kind: 'plain', text: line.slice(last, match.index) });
    }
    const word = match[0];

    if (word.startsWith('//') || word.startsWith('/*')) {
      tokens.push({ kind: 'comment', text: word });
    } else if (word.startsWith('#include') || word.startsWith('#define') || word.startsWith('#pragma') || word.startsWith('#if') || word.startsWith('#end')) {
      tokens.push({ kind: 'directive', text: word });
    } else if (word.startsWith('#')) {
      tokens.push({ kind: lang === 'python' || lang === 'markdown' ? 'comment' : 'directive', text: word });
    } else if (word.startsWith('"') || word.startsWith("'")) {
      tokens.push({ kind: 'string', text: word });
    } else if (/^(0x[0-9a-fA-F]+|\d)/.test(word)) {
      tokens.push({ kind: 'number', text: word });
    } else if (KEYWORDS.has(word)) {
      tokens.push({ kind: 'keyword', text: word });
    } else if (TYPES.has(word)) {
      tokens.push({ kind: 'type', text: word });
    } else {
      const nextChar = line[CODE_REGEX.lastIndex];
      if (nextChar === '(') {
        tokens.push({ kind: 'function', text: word });
      } else {
        tokens.push({ kind: 'plain', text: word });
      }
    }
    last = CODE_REGEX.lastIndex;
  }

  if (last < line.length) {
    tokens.push({ kind: 'plain', text: line.slice(last) });
  }
  return tokens;
}
