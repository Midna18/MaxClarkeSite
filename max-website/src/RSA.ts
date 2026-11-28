const millerRabinIterations = 10;
const encrypt_const = 65537;

//gives an entropy-randomized bigint bytes long
function randomBigInt(bytes: number): bigint {
    const buffer = new Uint8Array(Math.floor(bytes));
    crypto.getRandomValues(buffer);

    const hex = Array.from(buffer) // byte array to hex string instead of looping
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');

    return BigInt('0x' + hex);
}

function modPow(base: bigint, exp: bigint, modulus: bigint): bigint {
    if (modulus === 1n) return 0n;
    let result = 1n;
    base = base % modulus;
    while (exp > 0n) {
        if (exp & 1n) result = (result * base) % modulus;
        base = (base * base) % modulus;
        exp >>= 1n;
    }
    return result;
}

function checkPrime(n: bigint): boolean{
    if (n <= 1n) return false;
    if (n <= 3n) return true;
    if ((n & 1n) === 0n) return false;

    const nNumBytes = Math.ceil(n.toString(2).length / 8);

    let d = n - 1n;
    let s = 0; //number of twos to divide out
    while ((d & 1n) === 0n) { //while n is even
        s++;
        d >>= 1n; //bitshift right
    }

    for (let i = 0; i < millerRabinIterations; i++) {
        //find a random base
        let a = randomBigInt(nNumBytes);
        while (a >= n - 1n || a < 2n) {
            a = randomBigInt(nNumBytes);
        }
        let x = modPow(a, d, n);

        if (x === 1n || x === n - 1n) { //likely prime if true
            continue;
        }

        let composite = true;
        for (let counter = 0; counter < s - 1; counter++) {
            x = modPow(x, 2n, n);
            if (x === n - 1n) {
                composite = false; // Found a witness for primality
                break;
            }
        }

        if (composite) {return false}
    }
    return true;
}

export function randomPrime(): bigint{
    let n = randomBigInt(64);
    while (!checkPrime(n) || n <= encrypt_const) {
        n = randomBigInt(64);
    }
    return n;
}

function modInverse(e: bigint, wn: bigint): bigint{
    let old_r = wn;
    let r = e;
    let old_s = 0n;
    let s = 1n;
    while (r !== 0n){
        const q = old_r / r;
        [old_r, r] = [r, old_r - q * r];
        [old_s, s] = [s, old_s - q * s];
    }
    return ((old_s % wn) + wn) % wn;
}

export function generateKeys(p: bigint, q: bigint): {e: bigint, n: bigint, d: bigint} {
    const n = p * q;
    const wn = (p - 1n) * (q - 1n);
    const e = 65537n;
    const d = modInverse(e, wn);

    return {e, n, d}
}

function messageToNumber(message: string): bigint {
    const bytes = new TextEncoder().encode(message); // UTF-8 bytes as Uint8Array
    const hex = Array.from(bytes)
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');
    return BigInt('0x' + hex);
}

function numberToMessage(num: bigint): string {
    const hex = num.toString(16).padStart(2, '0');
    const bytes = new Uint8Array(hex.match(/.{1,2}/g)!.map(b => parseInt(b, 16)));
    return new TextDecoder().decode(bytes);
}

export function encrypt(message: string, e: bigint, n: bigint): bigint{
    const m = messageToNumber(message);
    return modPow(m, e, n);
}

export function decrypt(ciphertext: bigint, d: bigint, n: bigint): string{
    const m = modPow(ciphertext, d, n);
    return numberToMessage(m);
}

