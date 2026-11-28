import { useState } from 'react';
import {
    Copy, Check, RefreshCw, KeyRound, Lock, Unlock, Eye, EyeOff,
} from 'lucide-react';
import { randomPrime, generateKeys, encrypt, decrypt } from './RSA';
import './ECDHKeyring.css';
import TabbedWidget from "./components/tabSet.tsx";
import CodeDisplay from "./components/codeDisplay.tsx";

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

type CopyBtnProps = {
    id: string;
    text: string;
    copiedKey: string | null;
    onCopy: (buttonId: string, text: string) => void;
};

function CopyBtn({ id, text, copiedKey, onCopy }: CopyBtnProps) {
    const copied = copiedKey === id;
    return (
        <button
            className={`ecdh-icon-btn ${copied ? 'copied' : ''}`}
            onClick={() => onCopy(id, text)}
            title="Copy"
        >
            {copied ? <Check size={13} /> : <Copy size={13} />}
        </button>
    );
}

export function RSAPage() {
    // Generated keys
    const [prime1, setPrime1] = useState<bigint | null>(null);
    const [prime2, setPrime2] = useState<bigint | null>(null);
    const [e, setE] = useState<bigint | null>(null);
    const [n, setN] = useState<bigint | null>(null);
    const [d, setD] = useState<bigint | null>(null);
    const [showD, setShowD] = useState(false);

    // Encrypt panel
    const [inputE, setInputE] = useState('');
    const [inputNE, setInputNE] = useState('');
    const [message, setMessage] = useState('');
    const [outputCipher, setOutputCipher] = useState('');
    const [encryptError, setEncryptError] = useState('');

    // Decrypt panel
    const [inputD, setInputD] = useState('');
    const [inputND, setInputND] = useState('');
    const [ciphertext, setCiphertext] = useState('');
    const [outputMessage, setOutputMessage] = useState('');
    const [decryptError, setDecryptError] = useState('');

    // Copy feedback
    const [copiedKey, setCopiedKey] = useState<string | null>(null);

    async function handleCopy(buttonId: string, text: string) {
        const ok = await copyToClipboard(text);
        if (ok) {
            setCopiedKey(buttonId);
            setTimeout(() => setCopiedKey(cur => cur === buttonId ? null : cur), 1500);
        }
    }

    function handleGenerate() {
        const p1 = randomPrime();
        const p2 = randomPrime();
        const { e: E, n: N, d: D } = generateKeys(p1, p2);
        setPrime1(p1);
        setPrime2(p2);
        setE(E);
        setN(N);
        setD(D);
        setShowD(false);
    }

    function handleEncrypt() {
        setEncryptError('');
        setOutputCipher('');
        try {
            const eBig = BigInt(inputE);
            const nBig = BigInt(inputNE);
            const encrypted = encrypt(message, eBig, nBig);
            setOutputCipher(encrypted.toString());
        } catch {
            setEncryptError('Please enter valid numeric values for e and n.');
        }
    }

    function handleDecrypt() {
        setDecryptError('');
        setOutputMessage('');
        try {
            const dBig = BigInt(inputD);
            const nBig = BigInt(inputND);
            const cipherBig = BigInt(ciphertext);
            const decrypted = decrypt(cipherBig, dBig, nBig);
            setOutputMessage(decrypted);
        } catch {
            setDecryptError('Please enter valid numeric values for d, n, and the ciphertext.');
        }
    }

    const keysGenerated = e !== null && n !== null && d !== null;

    return (
        <div className="ecdh-app">
            <div className="ecdh-shell">
                <h1 className="ecdh-title">RSA Encryption</h1>

                {/* ── Key generation ─────────────────────────────────────── */}
                <div className="ecdh-issue-panel">
                    <button className="ecdh-issue-btn" onClick={handleGenerate}>
                        <RefreshCw size={15} />
                        Generate primes &amp; keys
                    </button>
                </div>

                {keysGenerated && (
                    <div className="ecdh-card" style={{ marginBottom: 32 }}>
                        <div className="ecdh-card-head">
                            <div>
                                <p className="ecdh-card-name">Generated key material</p>
                                <div className="ecdh-card-meta">RSA · {n!.toString(2).length}-bit modulus</div>
                            </div>
                        </div>

                        {/* Prime 1 */}
                        <div className="ecdh-field">
                            <div className="ecdh-field-label-row">
                                <span className="ecdh-field-label priv">Prime 1</span>
                                <CopyBtn id="p1" text={prime1!.toString()} copiedKey={copiedKey} onCopy={handleCopy} />
                            </div>
                            <div className="ecdh-field-value">{prime1!.toString()}</div>
                        </div>

                        {/* Prime 2 */}
                        <div className="ecdh-field">
                            <div className="ecdh-field-label-row">
                                <span className="ecdh-field-label priv">Prime 2</span>
                                <CopyBtn id="p2" text={prime2!.toString()} copiedKey={copiedKey} onCopy={handleCopy} />
                            </div>
                            <div className="ecdh-field-value">{prime2!.toString()}</div>
                        </div>

                        {/* e (public) */}
                        <div className="ecdh-field">
                            <div className="ecdh-field-label-row">
                                <span className="ecdh-field-label pub"><KeyRound size={12} /> e (public exponent)</span>
                                <CopyBtn id="e" text={e!.toString()} copiedKey={copiedKey} onCopy={handleCopy} />
                            </div>
                            <div className="ecdh-field-value">{e!.toString()}</div>
                        </div>

                        {/* n (public) */}
                        <div className="ecdh-field">
                            <div className="ecdh-field-label-row">
                                <span className="ecdh-field-label pub"><KeyRound size={12} /> n (public modulus)</span>
                                <CopyBtn id="n" text={n!.toString()} copiedKey={copiedKey} onCopy={handleCopy} />
                            </div>
                            <div className="ecdh-field-value">{n!.toString()}</div>
                        </div>

                        {/* d (private) */}
                        <div className="ecdh-field">
                            <div className="ecdh-field-label-row">
                                <span className="ecdh-field-label priv"><Lock size={12} /> d (private exponent)</span>
                                <div className="ecdh-field-actions">
                                    <button
                                        className="ecdh-icon-btn"
                                        onClick={() => setShowD(v => !v)}
                                        title={showD ? 'Hide' : 'Show'}
                                    >
                                        {showD ? <EyeOff size={13} /> : <Eye size={13} />}
                                    </button>
                                    <CopyBtn id="d" text={d!.toString()} copiedKey={copiedKey} onCopy={handleCopy} />
                                </div>
                            </div>
                            <div className={`ecdh-field-value ${showD ? '' : 'masked'}`}>
                                {showD ? d!.toString() : '•'.repeat(24)}
                            </div>
                        </div>
                    </div>
                )}

                {/* ── Encrypt / Decrypt panels ────────────────────────────── */}
                <div className="ecdh-calc-row" style={{ alignItems: 'stretch' }}>

                    {/* Encrypt */}
                    <div className="ecdh-field-wrap">
                        <div className="ecdh-calc-panel" style={{ height: '100%' }}>
                            <div className="ecdh-section-head" style={{ marginBottom: 16 }}>
                                <Lock size={16} color="var(--teal)" />
                                <h2 className="ecdh-section-title">Encrypt</h2>
                            </div>

                            <div className="ecdh-field">
                                <div className="ecdh-field-label-row">
                                    <label className="ecdh-select-label" htmlFor="input-e">e</label>
                                </div>
                                <input
                                    id="input-e"
                                    className="ecdh-input"
                                    style={{ width: '100%', flex: 'none' }}
                                    type="text"
                                    placeholder="Public exponent"
                                    value={inputE}
                                    onChange={ev => { setInputE(ev.target.value); setOutputCipher(''); setEncryptError(''); }}
                                />
                            </div>

                            <div className="ecdh-field">
                                <div className="ecdh-field-label-row">
                                    <label className="ecdh-select-label" htmlFor="input-ne">n</label>
                                </div>
                                <input
                                    id="input-ne"
                                    className="ecdh-input"
                                    style={{ width: '100%', flex: 'none' }}
                                    type="text"
                                    placeholder="Public modulus"
                                    value={inputNE}
                                    onChange={ev => { setInputNE(ev.target.value); setOutputCipher(''); setEncryptError(''); }}
                                />
                            </div>

                            <div className="ecdh-field">
                                <div className="ecdh-field-label-row">
                                    <label className="ecdh-select-label" htmlFor="message">Message</label>
                                </div>
                                <textarea
                                    id="message"
                                    className="ecdh-textarea"
                                    placeholder="Plaintext to encrypt…"
                                    value={message}
                                    onChange={ev => { setMessage(ev.target.value); setOutputCipher(''); setEncryptError(''); }}
                                    rows={3}
                                />
                            </div>

                            <button
                                className="ecdh-derive-btn"
                                onClick={handleEncrypt}
                                disabled={!inputE.trim() || !inputNE.trim() || !message.trim()}
                            >
                                <Lock size={15} />
                                Encrypt message
                            </button>

                            {encryptError && (
                                <div className="ecdh-error">{encryptError}</div>
                            )}

                            {outputCipher && (
                                <div className="ecdh-result">
                                    <div className="ecdh-secret-box">
                                        <div className="ecdh-secret-label-row">
                                            <span className="ecdh-secret-label">Ciphertext</span>
                                            <CopyBtn id="cipher-out" text={outputCipher} copiedKey={copiedKey} onCopy={handleCopy} />
                                        </div>
                                        <div className="ecdh-secret-value">{outputCipher}</div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Decrypt */}
                    <div className="ecdh-field-wrap">
                        <div className="ecdh-calc-panel" style={{ height: '100%' }}>
                            <div className="ecdh-section-head" style={{ marginBottom: 16 }}>
                                <Unlock size={16} color="var(--amber)" />
                                <h2 className="ecdh-section-title">Decrypt</h2>
                            </div>

                            <div className="ecdh-field">
                                <div className="ecdh-field-label-row">
                                    <label className="ecdh-select-label" htmlFor="input-d">d</label>
                                </div>
                                <input
                                    id="input-d"
                                    className="ecdh-input"
                                    style={{ width: '100%', flex: 'none' }}
                                    type="text"
                                    placeholder="Private exponent"
                                    value={inputD}
                                    onChange={ev => { setInputD(ev.target.value); setOutputMessage(''); setDecryptError(''); }}
                                />
                            </div>

                            <div className="ecdh-field">
                                <div className="ecdh-field-label-row">
                                    <label className="ecdh-select-label" htmlFor="input-nd">n</label>
                                </div>
                                <input
                                    id="input-nd"
                                    className="ecdh-input"
                                    style={{ width: '100%', flex: 'none' }}
                                    type="text"
                                    placeholder="Public modulus"
                                    value={inputND}
                                    onChange={ev => { setInputND(ev.target.value); setOutputMessage(''); setDecryptError(''); }}
                                />
                            </div>

                            <div className="ecdh-field">
                                <div className="ecdh-field-label-row">
                                    <label className="ecdh-select-label" htmlFor="cipher-input">Ciphertext</label>
                                </div>
                                <textarea
                                    id="cipher-input"
                                    className="ecdh-textarea"
                                    placeholder="Ciphertext to decrypt…"
                                    value={ciphertext}
                                    onChange={ev => { setCiphertext(ev.target.value); setOutputMessage(''); setDecryptError(''); }}
                                    rows={3}
                                />
                            </div>

                            <button
                                className="ecdh-derive-btn"
                                onClick={handleDecrypt}
                                disabled={!inputD.trim() || !inputND.trim() || !ciphertext.trim()}
                            >
                                <Unlock size={15} />
                                Decrypt ciphertext
                            </button>

                            {decryptError && (
                                <div className="ecdh-error">{decryptError}</div>
                            )}

                            {outputMessage && (
                                <div className="ecdh-result">
                                    <div className="ecdh-secret-box">
                                        <div className="ecdh-secret-label-row">
                                            <span className="ecdh-secret-label">Plaintext</span>
                                            <CopyBtn id="msg-out" text={outputMessage} copiedKey={copiedKey} onCopy={handleCopy} />
                                        </div>
                                        <div className="ecdh-secret-value">{outputMessage}</div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                </div>
                <TabbedWidget tabs={[
                    { label: 'Description', content:
                            <div>
                                <p>
                                    RSA is a popular and simple asymmetric (separate keys for encrypting and decrypting) encryption algorithm that leverages the trapdoor found in multiplying prime numbers together.
                                    It's very fast and easy to multiply two primes together but slow and difficult to factor their product back to the original primes. <br/><br/>
                                    The process of using RSA goes as follows:
                                </p>
                                <ol>
                                    <li>
                                        <p>
                                            Select two large prime numbers, p and q. The industry standard for typical usage suggests using 1024 bit primes, but this toy example uses 512 bit primes.
                                            Since numbers of this magnitude cannot reasonably be verified as prime, it's typical to use a probabilistic algorithm like Miller-Rabin to find numbers that are very likely prime.
                                        </p>
                                    </li>
                                    <li>
                                        <p>
                                            Compute n = p * q. This is the aforementioned product that is difficult to factor. From here on out all our math is done in &#x2124;<sub>n</sub>, the ring of integers mod n.
                                        </p>
                                    </li>
                                    <li>
                                        <p>
                                            Compute Euler's Totient, &phi;(n) = (p-1) * (q-1). In &#x2124;<sub>n</sub> &phi;(n) has the property that any a &lt; n has a<sup>&phi;(n)</sup> = 1 due to the cyclic behavior of
                                            &#x2124;<sub>n</sub> and n being coprime with all a &ne; p &ne; q. &phi;(n) is the crux of generating the decryption key, so it's important to keep it private just like p and q.
                                        </p>
                                    </li>
                                    <li>
                                        <p>
                                            Choose e, the encryption key. e is required to be less than &phi;(n) and coprime with &phi;(n) but since e is meant to be public, most of the time people simply choose e = 65537
                                            because it's bit representation (10000000000000001) is really fast for the math we do with it. It's also the fifth fermat number which has interesting ties to constructible polygons
                                            (not that that matters here).
                                        </p>
                                    </li>
                                    <li>
                                        <p>
                                            Compute d, the decryption key. d is the modular inverse of e mod &phi;(n) such that d x e = 1 mod &phi;(n). You can find this using the extended euclidean algorithm, which is a slightly
                                            modified version of the process you use to find the Greatest Common Denominator of two numbers. Make sure to keep d private to the people who should be able to decrypt your message.
                                        </p>
                                    </li>
                                    <li>
                                        <p>
                                            Discard p, q, and &phi;(n). Now that e, n, and d are generated, any information that can be used to recreate them should be discarded.
                                        </p>
                                    </li>
                                    <li>
                                        <p>
                                            Encrypt a message. Create a numerical representation of your message m such that m &lt; n (encryption fails for a message larger than n) then calculate the ciphertext
                                            c = m<sup>e</sup>mod(n). Send this message to a recipient who knows d.
                                        </p>
                                    </li>
                                    <li>
                                        <p>
                                            Decrypt a ciphertext. Calculate m = c<sup>d</sup>mod(n) then turn m into text to find the original message.
                                        </p>
                                    </li>
                                </ol>
                            </div>},
                    { label: 'Code', content:
                            <div>
                                <p>
                                    The first important task is to generate p and q, which means we need to generate random large numbers:
                                </p>
                                <CodeDisplay code={'//gives an entropy-randomized bigint bytes long\n' +
                                    'function randomBigInt(bytes: number): bigint {\n' +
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
                                    Then we need to determine if the random number is prime with miller-rabbin:
                                </p>
                                <CodeDisplay code={'const millerRabinIterations = 10;\nconst encrypt_const = 65537;\n\n'+'function checkPrime(n: bigint): boolean{\n' +
                                    '    if (n <= 1n) return false;\n' +
                                    '    if (n <= 3n) return true;\n' +
                                    '    if ((n & 1n) === 0n) return false;\n' +
                                    '\n' +
                                    '    const nNumBytes = Math.ceil(n.toString(2).length / 8);\n' +
                                    '\n' +
                                    '    let d = n - 1n;\n' +
                                    '    let s = 0; //number of twos to divide out\n' +
                                    '    while ((d & 1n) === 0n) { //while n is even\n' +
                                    '        s++;\n' +
                                    '        d >>= 1n; //bitshift right\n' +
                                    '    }\n' +
                                    '\n' +
                                    '    for (let i = 0; i < millerRabinIterations; i++) {\n' +
                                    '        //find a random base\n' +
                                    '        let a = randomBigInt(nNumBytes);\n' +
                                    '        while (a >= n - 1n || a < 2n) {\n' +
                                    '            a = randomBigInt(nNumBytes);\n' +
                                    '        }\n' +
                                    '        let x = modPow(a, d, n);\n' +
                                    '\n' +
                                    '        if (x === 1n || x === n - 1n) { //likely prime if true\n' +
                                    '            continue;\n' +
                                    '        }\n' +
                                    '\n' +
                                    '        let composite = true;\n' +
                                    '        for (let counter = 0; counter < s - 1; counter++) {\n' +
                                    '            x = modPow(x, 2n, n);\n' +
                                    '            if (x === n - 1n) {\n' +
                                    '                composite = false; // Found a witness for primality\n' +
                                    '                break;\n' +
                                    '            }\n' +
                                    '        }\n' +
                                    '\n' +
                                    '        if (composite) {return false}\n' +
                                    '    }\n' +
                                    '    return true;\n' +
                                    '}\n\n' + 'function modPow(base: bigint, exp: bigint, modulus: bigint): bigint {\n' +
                                    '    if (modulus === 1n) return 0n;\n' +
                                    '    let result = 1n;\n' +
                                    '    base = base % modulus;\n' +
                                    '    while (exp > 0n) {\n' +
                                    '        if (exp & 1n) result = (result * base) % modulus;\n' +
                                    '        base = (base * base) % modulus;\n' +
                                    '        exp >>= 1n;\n' +
                                    '    }\n' +
                                    '    return result;\n' +
                                    '}\n\n'+'export function randomPrime(): bigint{\n' +
                                    '    let n = randomBigInt(64);\n' +
                                    '    while (!checkPrime(n) || n <= encrypt_const) {\n' +
                                    '        n = randomBigInt(64);\n' +
                                    '    }\n' +
                                    '    return n;\n' +
                                    '}'} language='ts'/>
                                <p>
                                    Then we need to generate the keys:
                                </p>
                                <CodeDisplay code={'function modInverse(e: bigint, wn: bigint): bigint{\n' +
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
                                    'export function generateKeys(p: bigint, q: bigint): {e: bigint, n: bigint, d: bigint} {\n' +
                                    '    const n = p * q;\n' +
                                    '    const wn = (p - 1n) * (q - 1n);\n' +
                                    '    const e = 65537n;\n' +
                                    '    const d = modInverse(e, wn);\n' +
                                    '\n' +
                                    '    return {e, n, d}\n' +
                                    '}'} language='ts'/>
                                <p>
                                    Lastly, encrypt and decrypt:
                                </p>
                                <CodeDisplay code={"function messageToNumber(message: string): bigint {\n" +
                                    "    const bytes = new TextEncoder().encode(message); // UTF-8 bytes as Uint8Array\n" +
                                    "    const hex = Array.from(bytes)\n" +
                                    "        .map(b => b.toString(16).padStart(2, '0'))\n" +
                                    "        .join('');\n" +
                                    "    return BigInt('0x' + hex);\n" +
                                    "}\n" +
                                    "\n" +
                                    "function numberToMessage(num: bigint): string {\n" +
                                    "    const hex = num.toString(16).padStart(2, '0');\n" +
                                    "    const bytes = new Uint8Array(hex.match(/.{1,2}/g)!.map(b => parseInt(b, 16)));\n" +
                                    "    return new TextDecoder().decode(bytes);\n" +
                                    "}\n" +
                                    "\n" +
                                    "export function encrypt(message: string, e: bigint, n: bigint): bigint{\n" +
                                    "    const m = messageToNumber(message);\n" +
                                    "    return modPow(m, e, n);\n" +
                                    "}\n" +
                                    "\n" +
                                    "export function decrypt(ciphertext: bigint, d: bigint, n: bigint): string{\n" +
                                    "    const m = modPow(ciphertext, d, n);\n" +
                                    "    return numberToMessage(m);\n" +
                                    "}"} language='ts'/>


                            </div>}
                ]}/>
            </div>
        </div>
    );
}

export default RSAPage;