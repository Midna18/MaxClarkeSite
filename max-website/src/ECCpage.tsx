import  { useState } from 'react';
import {
    Eye, EyeOff, Copy, Check, Plus, KeyRound, Share2,
    ShieldCheck, Trash2, ArrowLeftRight, Clipboard, AlertCircle, Lock, Unlock,
} from 'lucide-react';
import {
    P256, generateKeys, sharedSecret, randomBigInt, messageToNumber, numberToMessage, type Point,
} from './ECC';
import './ECDHKeyring.css';
import TabbedWidget from "./components/tabSet.tsx";
import CodeDisplay from "./components/codeDisplay.tsx";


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
                <br/>
                <TabbedWidget tabs={[
                    { label: 'Description', content:
                            <div>
                                <p>
                                    Elliptic Curve Diffie-Hellman is a simple application of Elliptic Curve encryption.
                                    ECDH is a key exchange or key agreement protocol, which means that rather than
                                    directly encrypting a message it allows two key holders to find a shared secret
                                    number that can only be found with one of their private keys which can then be used
                                    as a key for a symmetric encryption algorithm like AES. Elliptic curve
                                    encryption leverages the trapdoor found in scalar point multiplication on an
                                    elliptic curve. It's easy to multiply a point by a scalar, but difficult to find the
                                    scalar that multiplies one point to another. <br/> <br/> The ECDH protocol is as
                                    follows:
                                </p>
                                <ol>
                                    <li>
                                        <p>
                                            Select an elliptic curve and generator point. The NSA publishes good options
                                            for this, In this example I'm using P-256. This information is public.
                                        </p>
                                    </li>
                                    <li>
                                        <p>
                                            For each key pair, choose a random large integer. This is the private key
                                            for each key pair.
                                        </p>
                                    </li>
                                    <li>
                                        <p>
                                            Use elliptic curve scalar multiplication to multiply the generator point by
                                            the chosen large integer to get a new point on the elliptic curve. This new
                                            point is the public key for the keypair.
                                        </p>
                                    </li>
                                    <li>
                                        <p>
                                            Elliptic curve scalar multiplication is kind of complicated. The naive way
                                            to compute it would be to repeatedly add the point to itself using elliptic
                                            curve point addition, but that would be computationally infeasible for the
                                            size of numbers we are using. Instead, there are a number of faster
                                            algorithms that can be used. The one I opted for was point doubling which
                                            approaches the product exponentially by doubling the point on each bit of
                                            the private key and only adding if the bit is a 1.
                                        </p>
                                    </li>
                                    <li>
                                        <p>
                                            To accomplish this point doubling, we still have to use elliptic curve point
                                            addition. This is where most of the complexity is. Geometrically, this
                                            'addition' draws a line between the two points we are adding (since there's
                                            only one point for doubling, we use the tangent line at the curve) and the result
                                            is the third intersection this line has with the elliptic curve but flipped
                                            over the x axis. This ensures the operation is closed and associative which
                                            is necessary to be generically applicable for cryptography.
                                        </p>
                                    </li>
                                    <li>
                                        <p>
                                            Now that you have both the private and public keys generated, all that's
                                            left is to find the shared secret between two key pairs. To do this, simply
                                            use scalar multiplication to multiply the other party's public key (a point
                                            on the elliptic curve) by your private key (a scalar). This is
                                            mathematically equivalent to the other party multiplying your public key by
                                            their private key and will result in the same final point. <br/> <br/>This
                                            works because scalar multiplication is associative. If our initial generator
                                            point is G, your private key is n, and their private key is m, then your
                                            public key is n * G, theirs is m * G, and the shared secret is n * m * G =
                                            m * n * G.
                                        </p>
                                    </li>
                                    <li>
                                        <p>
                                            Now that you have a shared secret, you can agree to interpret the shared
                                            point as a key (I just used the x coordinate, but for maximum efficiency and security I
                                            would use both coordinates) for a symmetric encryption algorithm like AES.
                                            I did not personally implement AES for this project, I just used digital XOR since
                                            it's easy, but you can imagine AES as just randomly shuffling the bits of the
                                            message according to each bit of the key.
                                        </p>
                                    </li>
                                </ol>
                            </div>},
                    { label: 'Code', content:
                            <div>
                                <p>
                                    The first important task is to define the elliptic curve, generator point, and
                                    modulus as well as a point struct to make things easier:
                                </p>
                                <CodeDisplay code={
                                    'export const P256 = {\n'+
                                    '   // the prime field modulus\n'+
                                    '   p: 0xFFFFFFFF00000001000000000000000000000000FFFFFFFFFFFFFFFFFFFFFFFFn,\n\n'+

                                    '   // curve coefficients for y² = x³ + ax + b\n'+
                                    '   a: 0xFFFFFFFF00000001000000000000000000000000FFFFFFFFFFFFFFFFFFFFFFFCn,\n'+
                                    '   b: 0x5AC635D8AA3A93E7B3EBBD55769886BC651D06B0CC53B0F63BCE3C3E27D2604Bn,\n\n'+

                                    '   // generator point G\n'+
                                    '   Gx: 0x6B17D1F2E12C4247F8BCE6E563A440F277037D812DEB33A0F4A13945D898C296n,\n'+
                                    '   Gy: 0x4FE342E2FE1A7F9B8EE7EB4A7C0F9E162BCE33576B315ECECBB6406837BF51F5n,\n\n'+

                                    '   // order of G (number of points on the curve)\n'+
                                    '   n: 0xFFFFFFFF00000000FFFFFFFFFFFFFFFFBCE6FAADA7179E84F3B9CAC2FC632551n,\n'+
                                    '};\n'+
                                    'export type Point = {x: bigint, y: bigint} | null;\n' +
                                    '\n' +
                                    'export const G: Point = {x: P256.Gx, y: P256.Gy};'

                                } language='ts'/>
                                <p>
                                    Then some helper functions that we'll use for generating the private key and for
                                    modular arithmetic all throughout:
                                </p>
                                <CodeDisplay code={'export function modInverse(e: bigint, wn: bigint): bigint{\n' +
                                    '    let old_r = wn;\n' +
                                    '    let r = e;\n' +
                                    '    let old_s = 0n;\n' +
                                    '    let s = 1n;\n' +
                                    '    while (r !== 0n){\n' +
                                    '        const q = old_r / r;\n' +
                                    '        [old_r, r] = [r, old_r - q * r];\n' +
                                    '        [old_s, s] = [s, old_s - q * s];\n' +
                                    '    }\n' +
                                    '    return ((old_s % wn) + wn) % wn;\n' +
                                    '}\n' +
                                    '\n' +
                                    'export function randomBigInt(bytes: number): bigint {\n' +
                                    '    const buffer = new Uint8Array(Math.floor(bytes));\n' +
                                    '    crypto.getRandomValues(buffer);\n' +
                                    '\n' +
                                    '    const hex = Array.from(buffer) // byte array to hex string instead of looping\n' +
                                    '        .map(b => b.toString(16).padStart(2, \'0\'))\n' +
                                    '        .join(\'\');\n' +
                                    '\n' +
                                    '    return BigInt(\'0x\' + hex);\n' +
                                    '}'} language='ts'/>
                                <p>
                                    Elliptic curve point addition with a catch for point doubling since normally lambda
                                    (the slope of the two points) would be 0/0 and break, so instead we use the slope of
                                    the tangent at the point we are doubling:
                                </p>
                                <CodeDisplay code={'export function pointAdd(P: Point, Q: Point): Point{\n' +
                                    '    if (P === null) return Q;\n' +
                                    '    if (Q === null) return P;\n' +
                                    '\n' +
                                    '    if (P.x === Q.x && P.y !== Q.y) return null;\n' +
                                    '\n' +
                                    '    let lambda: bigint;\n' +
                                    '    if (P.x === Q.x && P.y === Q.y) {\n' +
                                    '        //Point doubling\n' +
                                    '        const num = (3n * P.x ** 2n + P256.a) % P256.p;\n' +
                                    '        const den = modInverse(2n * P.y % P256.p, P256.p);\n' +
                                    '        lambda = num * den % P256.p;\n' +
                                    '    }else{\n' +
                                    '        //Standard point addition\n' +
                                    '        const num = (Q.y - P.y + P256.p) % P256.p;\n' +
                                    '        const den = modInverse((Q.x - P.x + P256.p) % P256.p, P256.p);\n' +
                                    '        lambda = num * den % P256.p;\n' +
                                    '    }\n' +
                                    '\n' +
                                    '    const x3 = (lambda ** 2n - P.x - Q.x + 2n * P256.p) % P256.p;\n' +
                                    '    const y3 = (lambda * (P.x - x3 + P256.p) % P256.p - P.y + P256.p) % P256.p;\n' +
                                    '\n' +
                                    '    return { x: x3, y: y3 };\n' +
                                    '}'} language='ts'/>
                                <p>
                                    Then scalar multiplication using pointwise addition:
                                </p>
                                <CodeDisplay code={'export function scalarMult(k: bigint, P: Point): Point{\n' +
                                    '    let result: Point = null;\n' +
                                    '    let addend = P; //current power of 2 multiple of P. 2^0 * P = P\n' +
                                    '\n' +
                                    '    while (k > 0n) {\n' +
                                    '        if (k & 1n) result = pointAdd(result, addend); // if the leading bit is a 1 add the accumulator\n' +
                                    '        addend = pointAdd(addend, addend);  // double every cycle\n' +
                                    '        k >>= 1n; //bit shift to continue to the next cycle\n' +
                                    '    }\n' +
                                    '    return result;\n' +
                                    '}'} language='ts'/>
                                <p>
                                    Key generation:
                                </p>
                                <CodeDisplay code={'export function generateKeys(k: bigint): {PU: Point, PR: bigint} {\n' +
                                    '    const PU = scalarMult(k, G);\n' +
                                    '    const PR = k;\n' +
                                    '\n' +
                                    '    return {PU, PR}\n' +
                                    '}'} language='ts'/>
                                <p>
                                    And finally deriving a shared secret between two key holders:
                                </p>
                                <CodeDisplay code={'export function sharedSecret(PU: Point, PR: bigint): bigint { //gives a private bigint between the owners of PU and PR\n' +
                                    '    const p = scalarMult(PR, PU);\n' +
                                    '    if (p === null) {\n' +
                                    '        return 0n;\n' +
                                    '    }\n' +
                                    '    return p.x;\n' +
                                    '}'} language='ts'/>


                            </div>}
                ]}/>
            </div>


        </div>
    );
}

export default ECDHPage