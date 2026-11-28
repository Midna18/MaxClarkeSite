import  { useState } from 'react';
import {
    Eye, EyeOff, Copy, Check, Plus, KeyRound, Share2,
    ShieldCheck, Trash2, ArrowLeftRight, Clipboard, AlertCircle, Lock, Unlock,
} from 'lucide-react';
import {
    P256, generateKeys, sharedSecret, randomBigInt, messageToNumber, numberToMessage, type Point,
} from './ECC';
import './ECDHKeyring.css';


type Card = {
    id: string;
    number: number;
    PR: bigint;
    PU: Point;
    showPrivate: boolean;
};

// The shared secret is 256 bits, so XOR can only cover a 32-byte message.
const MAX_MESSAGE_BYTES = 32;
const wrap = { overflowWrap: 'anywhere' } as const;

function publicKeyText(PU: Point): string {
    return PU ? `${PU.x}, ${PU.y}` : '';
}

async function copyToClipboard(text: string): Promise<boolean> {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch {
        try {
            const ta = document.createElement('textarea');
            ta.value = text;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
            return true;
        } catch {
            return false;
        }
    }
}

function makeId(): string {
    if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
    return 'card-' + Date.now() + '-' + Math.random().toString(16).slice(2);
}

function mod(a: bigint, m: bigint): bigint {
    return ((a % m) + m) % m;
}

function isOnCurve(P: Point): boolean {
    if (!P) return false;
    const lhs = mod(P.y * P.y, P256.p);
    const rhs = mod(P.x ** 3n + P256.a * P.x + P256.b, P256.p);
    return lhs === rhs;
}

function parsePrivateKey(input: string): { value: bigint | null; error: string | null } {
    const clean = input.trim();
    if (!clean) return { value: null, error: 'Paste a private key to continue.' };
    if (!/^[0-9]+$/.test(clean)) {
        return { value: null, error: 'Private key should be a base-10 number.' };
    }
    const value = BigInt(clean);
    if (value <= 0n || value >= P256.n) {
        return { value: null, error: 'Private key is out of range for P-256.' };
    }
    return { value, error: null };
}

function parsePublicKey(input: string): { value: Point | null; error: string | null } {
    const clean = input.trim();
    if (!clean) return { value: null, error: 'Paste a public key to continue.' };

    const match = clean.match(/^([0-9]+)[\s,]+([0-9]+)$/);
    if (!match) {
        return { value: null, error: 'Public key should be two base-10 numbers: x, y.' };
    }

    const point = { x: BigInt(match[1]), y: BigInt(match[2]) };
    if (point.x >= P256.p || point.y >= P256.p || !isOnCurve(point)) {
        return { value: null, error: "That isn't a valid point on the P-256 curve." };
    }
    return { value: point, error: null };
}

export function ECDHPage() {
    const [cards, setCards] = useState<Card[]>([]);
    const [nextNumber, setNextNumber] = useState(1);
    const [copiedKey, setCopiedKey] = useState<string | null>(null);

    const [privateInput, setPrivateInput] = useState('');
    const [publicInput, setPublicInput] = useState('');
    const [calcError, setCalcError] = useState<string | null>(null);
    const [secret, setSecret] = useState<bigint | null>(null);

    const [message, setMessage] = useState('');
    const [encrypted, setEncrypted] = useState<string | null>(null);
    const [cipherInput, setCipherInput] = useState('');
    const [decrypted, setDecrypted] = useState<string | null>(null);
    const [messageError, setMessageError] = useState<string | null>(null);

    const messageBytes = new TextEncoder().encode(message).length;

    function handleIssue() {
        const raw = randomBigInt(32);
        const k = (raw % (P256.n - 1n)) + 1n; // scalar in [1, n-1]
        const { PU, PR } = generateKeys(k);

        const card: Card = { id: makeId(), number: nextNumber, PR, PU, showPrivate: false };
        setCards((prev) => [...prev, card]);
        setNextNumber((n) => n + 1);
    }

    function handleRevoke(id: string) {
        setCards((prev) => prev.filter((c) => c.id !== id));
    }

    function togglePrivate(id: string) {
        setCards((prev) => prev.map((c) => (c.id === id ? { ...c, showPrivate: !c.showPrivate } : c)));
    }

    async function handleCopy(buttonId: string, text: string) {
        const ok = await copyToClipboard(text);
        if (ok) {
            setCopiedKey(buttonId);
            setTimeout(() => setCopiedKey((cur) => (cur === buttonId ? null : cur)), 1500);
        }
    }

    async function handlePasteInto(setter: (v: string) => void) {
        const text = await navigator.clipboard.readText();
        setter(text);
    }

    function clearResults() {
        setSecret(null);
        setCalcError(null);
        setEncrypted(null);
        setDecrypted(null);
        setMessageError(null);
    }

    function changePrivate(value: string) {
        setPrivateInput(value);
        clearResults();
    }

    function changePublic(value: string) {
        setPublicInput(value);
        clearResults();
    }

    function handleEncrypt() {
        if (secret === null || !message || messageBytes > MAX_MESSAGE_BYTES) return;
        setEncrypted((messageToNumber(message) ^ secret).toString());
    }

    function handleDecrypt() {
        if (secret === null) return;
        setDecrypted(null);
        setMessageError(null);

        const clean = cipherInput.trim();
        if (!/^[0-9]+$/.test(clean) || BigInt(clean) >= 1n << 256n) {
            setMessageError('Encrypted message should be a base-10 number below 2^256.');
            return;
        }
        setDecrypted(numberToMessage(BigInt(clean) ^ secret));
    }

    function handleDerive() {
        clearResults();

        const priv = parsePrivateKey(privateInput);
        if (priv.error || priv.value === null) {
            setCalcError(priv.error);
            return;
        }
        const pub = parsePublicKey(publicInput);
        if (pub.error || pub.value === null) {
            setCalcError(pub.error);
            return;
        }

        const result = sharedSecret(pub.value, priv.value);
        setSecret(result);
    }

    return (
        <div className="ecdh-app">
            <div className="ecdh-shell">
                <h1 className="ecdh-title">Elliptic Curve Diffie-Hellman Key Agreement</h1>

                <div className="ecdh-issue-panel">
                    <button className="ecdh-issue-btn" onClick={handleIssue}>
                        <Plus size={16} />
                        Generate Key Pair
                    </button>
                </div>

                <div className="ecdh-grid">
                    {cards.map((card) => {
                        const privText = card.PR.toString();
                        const privBtnId = `${card.id}-priv`;
                        const pubBtnId = `${card.id}-pub`;

                        return (
                            <div className="ecdh-card" key={card.id}>
                                <button
                                    className="ecdh-revoke"
                                    onClick={() => handleRevoke(card.id)}
                                    aria-label={`Revoke key pair ${card.number}`}
                                    title="Revoke card"
                                >
                                    <Trash2 size={14} />
                                </button>

                                <div className="ecdh-card-head">
                                    <div>
                                        <p className="ecdh-card-name">Key pair {card.number}</p>
                                    </div>
                                </div>

                                <div className="ecdh-field">
                                    <div className="ecdh-field-label-row">
                                        <span className="ecdh-field-label priv"><KeyRound size={12} /> Private key</span>
                                        <div className="ecdh-field-actions">
                                            <button
                                                className="ecdh-icon-btn"
                                                onClick={() => togglePrivate(card.id)}
                                                aria-label={card.showPrivate ? 'Hide private key' : 'Show private key'}
                                                title={card.showPrivate ? 'Hide' : 'Show'}
                                            >
                                                {card.showPrivate ? <EyeOff size={13} /> : <Eye size={13} />}
                                            </button>
                                            <button
                                                className={`ecdh-icon-btn ${copiedKey === privBtnId ? 'copied' : ''}`}
                                                onClick={() => handleCopy(privBtnId, privText)}
                                                aria-label="Copy private key"
                                                title="Copy"
                                            >
                                                {copiedKey === privBtnId ? <Check size={13} /> : <Copy size={13} />}
                                            </button>
                                        </div>
                                    </div>
                                    <div className={`ecdh-field-value ${card.showPrivate ? '' : 'masked'}`} style={wrap}>
                                        {card.showPrivate ? privText : '••••••••••••••••'}
                                    </div>
                                </div>

                                <div className="ecdh-field">
                                    <div className="ecdh-field-label-row">
                                        <span className="ecdh-field-label pub"><Share2 size={12} /> Public key</span>
                                        <div className="ecdh-field-actions">
                                            <button
                                                className={`ecdh-icon-btn ${copiedKey === pubBtnId ? 'copied' : ''}`}
                                                onClick={() => handleCopy(pubBtnId, publicKeyText(card.PU))}
                                                aria-label="Copy public key"
                                                title="Copy"
                                            >
                                                {copiedKey === pubBtnId ? <Check size={13} /> : <Copy size={13} />}
                                            </button>
                                        </div>
                                    </div>
                                    <div className="ecdh-field-value" style={wrap}>
                                        <div>x: {card.PU?.x.toString()}</div>
                                        <div>y: {card.PU?.y.toString()}</div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>



                <div className="ecdh-calc-panel">
                    <div className="ecdh-calc-row">
                        <div className="ecdh-field-wrap">
                            <div className="ecdh-select-label-row">
                                <label className="ecdh-select-label">Private key</label>
                                <button
                                    className="ecdh-icon-btn"
                                    onClick={() => handlePasteInto(changePrivate)}
                                    aria-label="Paste private key from clipboard"
                                    title="Paste from clipboard"
                                >
                                    <Clipboard size={13} />
                                </button>
                            </div>
                            <textarea
                                className="ecdh-textarea"
                                placeholder="Private key (base 10)"
                                value={privateInput}
                                onChange={(e) => changePrivate(e.target.value)}
                                rows={3}
                            />
                        </div>

                        <div className="ecdh-swap-icon"><ArrowLeftRight size={16} /></div>

                        <div className="ecdh-field-wrap">
                            <div className="ecdh-select-label-row">
                                <label className="ecdh-select-label">Public key</label>
                                <button
                                    className="ecdh-icon-btn"
                                    onClick={() => handlePasteInto(changePublic)}
                                    aria-label="Paste public key from clipboard"
                                    title="Paste from clipboard"
                                >
                                    <Clipboard size={13} />
                                </button>
                            </div>
                            <textarea
                                className="ecdh-textarea"
                                placeholder="Public key: x, y (base 10)"
                                value={publicInput}
                                onChange={(e) => changePublic(e.target.value)}
                                rows={3}
                            />
                        </div>
                    </div>

                    <button
                        className="ecdh-derive-btn"
                        onClick={handleDerive}
                        disabled={!privateInput.trim() || !publicInput.trim()}
                    >
                        <ShieldCheck size={16} />
                        Derive shared secret
                    </button>

                    {calcError && (
                        <div className="ecdh-error">
                            <AlertCircle size={14} />
                            {calcError}
                        </div>
                    )}

                    {secret !== null && (
                        <div className="ecdh-result">
                            <div className="ecdh-secret-box">
                                <div className="ecdh-secret-label-row">
                                    <span className="ecdh-secret-label">Shared secret (x-coordinate)</span>
                                    <button
                                        className={`ecdh-icon-btn ${copiedKey === 'secret' ? 'copied' : ''}`}
                                        onClick={() => handleCopy('secret', secret.toString())}
                                        aria-label="Copy shared secret"
                                        title="Copy"
                                    >
                                        {copiedKey === 'secret' ? <Check size={13} /> : <Copy size={13} />}
                                    </button>
                                </div>
                                <div className="ecdh-secret-value" style={wrap}>{secret.toString()}</div>
                            </div>

                            <div className="ecdh-field-wrap">
                                <label className="ecdh-select-label" htmlFor="ecdh-message">
                                    Message ({messageBytes}/{MAX_MESSAGE_BYTES} bytes)
                                </label>
                                <textarea
                                    id="ecdh-message"
                                    className="ecdh-textarea"
                                    value={message}
                                    onChange={(e) => { setMessage(e.target.value); setEncrypted(null); }}
                                    rows={2}
                                />
                                <button
                                    className="ecdh-derive-btn"
                                    onClick={handleEncrypt}
                                    disabled={!message || messageBytes > MAX_MESSAGE_BYTES}
                                >
                                    <Lock size={16} />
                                    Encrypt
                                </button>
                            </div>

                            {encrypted !== null && (
                                <div className="ecdh-secret-box">
                                    <div className="ecdh-secret-label-row">
                                        <span className="ecdh-secret-label">Encrypted message</span>
                                        <button
                                            className={`ecdh-icon-btn ${copiedKey === 'encrypted' ? 'copied' : ''}`}
                                            onClick={() => handleCopy('encrypted', encrypted)}
                                            aria-label="Copy encrypted message"
                                            title="Copy"
                                        >
                                            {copiedKey === 'encrypted' ? <Check size={13} /> : <Copy size={13} />}
                                        </button>
                                    </div>
                                    <div className="ecdh-secret-value" style={wrap}>{encrypted}</div>
                                </div>
                            )}

                            <div className="ecdh-field-wrap">
                                <div className="ecdh-select-label-row">
                                    <label className="ecdh-select-label" htmlFor="ecdh-cipher">Encrypted message to decrypt</label>
                                    <button
                                        className="ecdh-icon-btn"
                                        onClick={() => handlePasteInto((v) => { setCipherInput(v); setDecrypted(null); setMessageError(null); })}
                                        aria-label="Paste encrypted message from clipboard"
                                        title="Paste from clipboard"
                                    >
                                        <Clipboard size={13} />
                                    </button>
                                </div>
                                <textarea
                                    id="ecdh-cipher"
                                    className="ecdh-textarea"
                                    placeholder="Base-10 number"
                                    value={cipherInput}
                                    onChange={(e) => { setCipherInput(e.target.value); setDecrypted(null); setMessageError(null); }}
                                    rows={3}
                                />
                                <button className="ecdh-derive-btn" onClick={handleDecrypt} disabled={!cipherInput.trim()}>
                                    <Unlock size={16} />
                                    Decrypt
                                </button>
                            </div>

                            {messageError && (
                                <div className="ecdh-error">
                                    <AlertCircle size={14} />
                                    {messageError}
                                </div>
                            )}

                            {decrypted !== null && (
                                <div className="ecdh-secret-box">
                                    <span className="ecdh-secret-label">Decrypted message</span>
                                    <div className="ecdh-secret-value" style={wrap}>{decrypted}</div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default ECDHPage