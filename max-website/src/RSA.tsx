const millerRabinIterations = 5;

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

function generateKeys(p: bigint, q: bigint): {e: bigint, n: bigint, d: bigint} {
    const n = p * q;
    const wn = (p - 1n) * (q - 1n);
    const e = 65537n;

    return {e, n, d: 1n}
}