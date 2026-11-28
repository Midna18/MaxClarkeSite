import { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import './codeDisplay.css';

/* ----------------------------------------------------------------------
 * Tokeniser — lightweight, no dependencies
 * -------------------------------------------------------------------- */

type TokenType =
    | 'keyword' | 'string' | 'comment' | 'number'
    | 'function' | 'type' | 'operator' | 'plain';

type Token = { type: TokenType; value: string };

const JS_KEYWORDS = new Set([
    'as', 'async', 'await', 'break', 'case', 'catch', 'class', 'const',
    'continue', 'debugger', 'default', 'delete', 'do', 'else', 'export',
    'extends', 'false', 'finally', 'for', 'from', 'function', 'if',
    'import', 'in', 'instanceof', 'let', 'new', 'null', 'of', 'return',
    'static', 'super', 'switch', 'this', 'throw', 'true', 'try', 'type',
    'typeof', 'undefined', 'var', 'void', 'while', 'with', 'yield',
]);

const TS_TYPES = new Set([
    'any', 'bigint', 'boolean', 'never', 'number', 'object', 'string',
    'symbol', 'unknown', 'void', 'Array', 'Promise', 'Record', 'Map',
    'Set', 'Partial', 'Required', 'Readonly', 'Pick', 'Omit',
]);

// Ordered list of [regex, tokenType] pairs — first match wins per position
const JS_RULES: [RegExp, TokenType][] = [
    [/\/\/[^\n]*/,                          'comment'],   // line comment
    [/\/\*[\s\S]*?\*\//,                    'comment'],   // block comment
    [/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`/, 'string'],
    [/\b0x[\da-fA-F]+\b|\b\d+\.?\d*\b/,    'number'],
    [/[A-Z][A-Za-z0-9_]*(?=\s*[<(])/,      'type'],      // Constructor / generic
    [/\b[a-z_$][a-z0-9_$]*(?=\s*\()/,      'function'],  // function call
    [/\b(?:interface|enum)\s+([A-Za-z_$][A-Za-z0-9_$]*)/, 'type'],
    [/[+\-*/%=<>&|!?:;,~^]/,               'operator'],
];

function tokeniseJS(code: string): Token[] {
    const tokens: Token[] = [];
    let i = 0;
    while (i < code.length) {
        let matched = false;
        for (const [rx, type] of JS_RULES) {
            const r = new RegExp(rx.source, 'y');
            r.lastIndex = i;
            const m = r.exec(code);
            if (m) {
                tokens.push({ type, value: m[0] });
                i += m[0].length;
                matched = true;
                break;
            }
        }
        if (!matched) {
            // Word — check keyword / type lists
            const word = /^[A-Za-z_$][A-Za-z0-9_$]*/.exec(code.slice(i));
            if (word) {
                const w = word[0];
                const type: TokenType =
                    JS_KEYWORDS.has(w) ? 'keyword' :
                        TS_TYPES.has(w)    ? 'type'    : 'plain';
                tokens.push({ type, value: w });
                i += w.length;
            } else {
                tokens.push({ type: 'plain', value: code[i] });
                i++;
            }
        }
    }
    return tokens;
}

const CSS_RULES: [RegExp, TokenType][] = [
    [/\/\*[\s\S]*?\*\//,               'comment'],
    [/"[^"]*"|'[^']*'/,                'string'],
    [/#[\da-fA-F]{3,8}\b/,            'number'],
    [/\b\d+\.?\d*(?:px|em|rem|%|vh|vw|s|ms|deg)?\b/, 'number'],
    [/--[a-zA-Z-]+/,                   'type'],     // CSS var
    [/@[a-zA-Z-]+/,                    'keyword'],  // at-rule
    [/[a-zA-Z-]+(?=\s*:)/,            'function'], // property
    [/:[a-zA-Z-]+/,                    'keyword'],  // pseudo
    [/[{}:;,>~+]/,                     'operator'],
];

function tokeniseCSS(code: string): Token[] {
    const tokens: Token[] = [];
    let i = 0;
    while (i < code.length) {
        let matched = false;
        for (const [rx, type] of CSS_RULES) {
            const r = new RegExp(rx.source, 'y');
            r.lastIndex = i;
            const m = r.exec(code);
            if (m) {
                tokens.push({ type, value: m[0] });
                i += m[0].length;
                matched = true;
                break;
            }
        }
        if (!matched) {
            tokens.push({ type: 'plain', value: code[i] });
            i++;
        }
    }
    return tokens;
}

const HTML_RULES: [RegExp, TokenType][] = [
    [/<!--[\s\S]*?-->/,        'comment'],
    [/"[^"]*"|'[^']*'/,        'string'],
    [/<\/?[a-zA-Z][a-zA-Z0-9-]*/,'keyword'],  // tag name
    [/[a-zA-Z-]+=(?=["'])/,    'function'],   // attribute
    [/[<>/=]/,                  'operator'],
];

function tokeniseHTML(code: string): Token[] {
    const tokens: Token[] = [];
    let i = 0;
    while (i < code.length) {
        let matched = false;
        for (const [rx, type] of HTML_RULES) {
            const r = new RegExp(rx.source, 'y');
            r.lastIndex = i;
            const m = r.exec(code);
            if (m) {
                tokens.push({ type, value: m[0] });
                i += m[0].length;
                matched = true;
                break;
            }
        }
        if (!matched) {
            tokens.push({ type: 'plain', value: code[i] });
            i++;
        }
    }
    return tokens;
}

type Language = 'js' | 'ts' | 'jsx' | 'tsx' | 'css' | 'html' | 'plain';

function tokenise(code: string, lang: Language): Token[] {
    if (lang === 'css')  return tokeniseCSS(code);
    if (lang === 'html') return tokeniseHTML(code);
    if (lang === 'plain') return [{ type: 'plain', value: code }];
    return tokeniseJS(code);
}

/* ----------------------------------------------------------------------
 * Rendering helpers
 * -------------------------------------------------------------------- */

async function copyToClipboard(text: string): Promise<boolean> {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch {
        try {
            const ta = document.createElement('textarea');
            ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
            document.body.appendChild(ta); ta.select();
            document.execCommand('copy'); document.body.removeChild(ta);
            return true;
        } catch { return false; }
    }
}

const LANG_LABELS: Record<Language, string> = {
    js: 'JavaScript', ts: 'TypeScript', jsx: 'JSX', tsx: 'TSX',
    css: 'CSS', html: 'HTML', plain: 'Plain text',
};

/* ----------------------------------------------------------------------
 * Component
 * -------------------------------------------------------------------- */

type CodeDisplayProps = {
    code: string;
    language?: Language;
    showLineNumbers?: boolean;
};

export function CodeDisplay({
                                code,
                                language = 'plain',
                                showLineNumbers = true,
                            }: CodeDisplayProps) {
    const [copied, setCopied] = useState(false);

    async function handleCopy() {
        const ok = await copyToClipboard(code.trimEnd());
        if (ok) {
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
        }
    }

    const lines = code.trimEnd().split('\n');
    const tokens = tokenise(code.trimEnd(), language);

    // Split token stream back into per-line arrays for rendering
    const lineTokens: Token[][] = [[]];
    for (const tok of tokens) {
        const parts = tok.value.split('\n');
        parts.forEach((part, idx) => {
            if (idx > 0) lineTokens.push([]);
            if (part) lineTokens[lineTokens.length - 1].push({ type: tok.type, value: part });
        });
    }
    // Pad to match line count
    while (lineTokens.length < lines.length) lineTokens.push([]);

    return (
        <div className="code-display">
            <div className="code-display-header">
                <span className="code-display-lang">{LANG_LABELS[language]}</span>
                <button
                    className={`code-display-copy ${copied ? 'copied' : ''}`}
                    onClick={handleCopy}
                    title="Copy code"
                >
                    {copied ? <><Check size={13} /> Copied</> : <><Copy size={13} /> Copy</>}
                </button>
            </div>
            <div className="code-display-body">
                {showLineNumbers && (
                    <div className="code-display-gutter" aria-hidden>
                        {lines.map((_, i) => (
                            <span key={i} className="code-display-lineno">{i + 1}</span>
                        ))}
                    </div>
                )}
                <pre className="code-display-pre">
                    {lineTokens.map((toks, lineIdx) => (
                        <div key={lineIdx} className="code-display-line">
                            {toks.length === 0
                                ? <span>&nbsp;</span>
                                : toks.map((tok, j) => (
                                    <span key={j} className={`tok-${tok.type}`}>
                                        {tok.value}
                                    </span>
                                ))
                            }
                        </div>
                    ))}
                </pre>
            </div>
        </div>
    );
}

export default CodeDisplay;