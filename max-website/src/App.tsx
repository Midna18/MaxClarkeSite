import { useState } from 'react'
import { randomPrime, generateKeys, encrypt, decrypt } from "./RSA.tsx";
import './App.css'

function App() {
  const [prime1, setPrime1] = useState<bigint>(0n)
  const [prime2, setPrime2] = useState<bigint>(0n)
    const [e, setE] = useState<bigint>(0n)
    const [n, setN] = useState<bigint>(0n)
    const [d, setD] = useState<bigint>(0n)

    const [inputE, setInputE] = useState<string>('')
    const [inputNE, setInputNE] = useState<string>('')
    const [message, setMessage] = useState<string>('')
    const [outputCipher, setOutputCipher] = useState<string>('')

    const [inputD, setInputD] = useState<string>('')
    const [inputND, setInputND] = useState<string>('')
    const [ciphertext, setCiphertext] = useState<string>('')
    const [outputMessage, setOutputMessage] = useState<string>('')

  const handleGenerate = () => {
    let generatedPrime1 = randomPrime();
    setPrime1(generatedPrime1);
    let generatedPrime2 = randomPrime()
    setPrime2(generatedPrime2);
      const { e: E, n: N, d: D } = generateKeys(generatedPrime1, generatedPrime2);
      setE(E)
      setN(N)
      setD(D)
  }

  const handleEncrypt = () => {
      try {
          const eBig = BigInt(inputE);
          const nBig = BigInt(inputNE);
          const encrypted = encrypt(message, eBig, nBig);
          setOutputCipher(encrypted.toString());
      } catch (error) {
          alert("Please enter valid numeric BigInt values for e and n.");
      }
  }

  const handleDecrypt = () => {
      try {
          const dBig = BigInt(inputD);
          const nBig = BigInt(inputND);
          const decrypted = decrypt(BigInt(ciphertext), dBig, nBig);
          setOutputMessage(decrypted.toString());
      } catch (error) {
          alert("Please enter valid numeric BigInt values for d, n, and cipher text.");
      }
  }


  return (
      <div className="card">
        <h2>RSA Encryption</h2>

        <button onClick={handleGenerate}>
          Generate Primes and Keys
        </button>

        <div className="result-container">
          <h3>Generated Primes:</h3>
          <p className="prime-display">
            {/* BigInts can be rendered directly in JSX as text, but we handle the null state first */}
            Prime 1: {prime1 !== 0n ? prime1.toString() : ""}
          </p>
          <p className="prime-display">
            Prime 2: {prime2 !== 0n ? prime2.toString() : ""}
          </p>
            <p className="key-display">
                e (public): {e !== 0n ? e.toString() : ""}
            </p>
            <p className="key-display">
                n (public): {n !== 0n ? n.toString() : ""}
            </p>
            <p className="key-display">
                d (private): {d !== 0n ? d.toString() : ""}
            </p>
        </div>
          <div style={{ display: 'flex', gap: '10px' }}>
              <div style={{ flex: 1 , justifyContent: 'center' }}>
                  <h3>
                      Encrypt
                  </h3>
                  <div>
                      <label htmlFor="e">e: </label>
                      <input type="text" id="e" name="e"></input>
                  </div>
                  <div>
                      <label htmlFor="ne">n: </label>
                      <input type="text" id="ne" name="ne"></input>
                  </div>
                  <br/>
                  <p>Message</p>
                  <input type="text" id="message" name="message"></input>
              </div>
              <div style={{ flex: 1, justifyContent: 'center' }}>
                  <h3>
                      Decrypt
                  </h3>
                  <div>
                      <label htmlFor="d">d: </label>
                      <input type="text" id="d" name="d"></input>
                  </div>
                  <div>
                      <label htmlFor="nd">n: </label>
                      <input type="text" id="nd" name="nd"></input>
                  </div>
                  <br/>
                  <p>Cypher Text</p>
                  <input type="text" id="message" name="message"></input>
              </div>
          </div>
      </div>
  )
}


export default App