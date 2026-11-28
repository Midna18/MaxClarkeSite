export const P256 = {
    // the prime field modulus
    p: 0xFFFFFFFF00000001000000000000000000000000FFFFFFFFFFFFFFFFFFFFFFFFn,

    // curve coefficients for y² = x³ + ax + b
    a: 0xFFFFFFFF00000001000000000000000000000000FFFFFFFFFFFFFFFFFFFFFFFCn,
    b: 0x5AC635D8AA3A93E7B3EBBD55769886BC651D06B0CC53B0F63BCE3C3E27D2604Bn,

    // generator point G
    Gx: 0x6B17D1F2E12C4247F8BCE6E563A440F277037D812DEB33A0F4A13945D898C296n,
    Gy: 0x4FE342E2FE1A7F9B8EE7EB4A7C0F9E162BCE33576B315ECECBB6406837BF51F5n,

    // order of G (number of points on the curve)
    n: 0xFFFFFFFF00000000FFFFFFFFFFFFFFFFBCE6FAADA7179E84F3B9CAC2FC632551n,
};

export type Point = {x: bigint, y: bigint} | null;

export const G: Point = {x: P256.Gx, y: P256.Gy};

export function modInverse(e: bigint, wn: bigint): bigint{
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

export function randomBigInt(bytes: number): bigint {
    const buffer = new Uint8Array(Math.floor(bytes));
    crypto.getRandomValues(buffer);

    const hex = Array.from(buffer) // byte array to hex string instead of looping
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');

    return BigInt('0x' + hex);
}

export function pointAdd(P: Point, Q: Point): Point{
    if (P === null) return Q;
    if (Q === null) return P;

    if (P.x === Q.x && P.y !== Q.y) return null;

    let lambda: bigint;
    if (P.x === Q.x && P.y === Q.y) {
        //Point doubling
        const num = (3n * P.x ** 2n + P256.a) % P256.p;
        const den = modInverse(2n * P.y % P256.p, P256.p);
        lambda = num * den % P256.p;
    }else{
        //Standard point addition
        const num = (Q.y - P.y + P256.p) % P256.p;
        const den = modInverse((Q.x - P.x + P256.p) % P256.p, P256.p);
        lambda = num * den % P256.p;
    }

    const x3 = (lambda ** 2n - P.x - Q.x + 2n * P256.p) % P256.p;
    const y3 = (lambda * (P.x - x3 + P256.p) % P256.p - P.y + P256.p) % P256.p;

    return { x: x3, y: y3 };
}

export function scalarMult(k: bigint, P: Point): Point{
    let result: Point = null;
    let addend = P; //current power of 2 multiple of P. 2^0 * P = P

    while (k > 0n) {
        if (k & 1n) result = pointAdd(result, addend); // if the leading bit is a 1 add the accumulator
        addend = pointAdd(addend, addend);  // double every cycle
        k >>= 1n; //bit shift to continue to the next cycle
    }
    return result;
}

export function generateKeys(k: bigint): {PU: Point, PR: bigint} {
    const PU = scalarMult(k, G);
    const PR = k;

    return {PU, PR}
}

export function sharedSecret(PU: Point, PR: bigint): bigint { //gives a private bigint between the owners of PU and PR
    const p = scalarMult(PR, PU);
    if (p === null) {
        return 0n;
    }
    return p.x;
}

export function messageToNumber(message: string): bigint {
    const bytes = new TextEncoder().encode(message); // UTF-8 bytes as Uint8Array
    const hex = Array.from(bytes)
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');
    return BigInt('0x0' + hex); // leading 0 keeps an empty message from throwing
}

export function numberToMessage(num: bigint): string {
    let hex = num.toString(16);
    if (hex.length % 2) hex = '0' + hex; // keep whole bytes
    const bytes = new Uint8Array(hex.match(/.{2}/g)!.map(b => parseInt(b, 16)));
    return new TextDecoder().decode(bytes);
}