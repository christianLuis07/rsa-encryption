import React, { useState } from 'react';
import {
  Lock,
  Unlock,
  Info,
  CheckCircle,
  XCircle,
  ArrowRight,
  Check,
  Zap,
  Hash,
  FileText,
  AlertTriangle,
} from 'lucide-react';

// Fungsi GCD
function gcd(a, b) {
  return b === 0 ? a : gcd(b, a % b);
}

// Fungsi mencari invers modular
function modInverse(e, phi) {
  let [old_r, r] = [e, phi];
  let [old_s, s] = [1, 0];
  while (r !== 0) {
    const quotient = Math.floor(old_r / r);
    [old_r, r] = [r, old_r - quotient * r];
    [old_s, s] = [s, old_s - quotient * s];
  }
  const result = ((old_s % phi) + phi) % phi;
  if ((e * result) % phi !== 1) throw new Error('Tidak ada invers modular!');
  return result;
}

// Fungsi pangkat modular
function modPow(base, exponent, modulus) {
  if (modulus === 1) return 0;
  let result = 1;
  base = base % modulus;
  while (exponent > 0) {
    if (exponent % 2 === 1) result = (result * base) % modulus;
    exponent = Math.floor(exponent / 2);
    base = (base * base) % modulus;
  }
  return result;
}

// Hitung digit maksimal yang aman
function getMaxDigits(n) {
  return Math.floor(Math.log10(n));
}

// Konversi teks ke blok
function textToBlocks(text, blockSize) {
  let asciiStr = text
    .split('')
    .map((ch) => ch.charCodeAt(0).toString())
    .join('');

  const blocks = [];
  for (let i = 0; i < asciiStr.length; i += blockSize) {
    let chunk = asciiStr.slice(i, i + blockSize);
    if (chunk.length < blockSize) {
      chunk = chunk.padStart(blockSize, '0');
    }
    blocks.push(chunk);
  }
  return blocks;
}

// Konversi blok ke teks
function blocksToText(blocks, blockSize) {
  let numStr = blocks.join('');
  const lastBlock = blocks[blocks.length - 1];
  let hasPadding = false;
  let paddingLength = 0;

  if (lastBlock.startsWith('0')) {
    for (let i = 0; i < lastBlock.length; i++) {
      if (lastBlock[i] === '0') {
        paddingLength++;
      } else {
        break;
      }
    }

    const remainingDigits = lastBlock.slice(paddingLength);
    if (remainingDigits.length > 0) {
      const value = parseInt(remainingDigits);
      if (value < 32 && paddingLength > 0) {
        hasPadding = true;
      }
    }
  }

  if (hasPadding) {
    numStr = numStr.slice(0, -blockSize);
    numStr += lastBlock.slice(paddingLength);
  }

  const chars = [];
  let i = 0;

  while (i < numStr.length) {
    if (i + 3 <= numStr.length) {
      let code3 = parseInt(numStr.slice(i, i + 3));
      if (code3 >= 32 && code3 <= 126) {
        chars.push(String.fromCharCode(code3));
        i += 3;
        continue;
      }
    }

    if (i + 2 <= numStr.length) {
      let code2 = parseInt(numStr.slice(i, i + 2));
      if (code2 >= 32 && code2 <= 126) {
        chars.push(String.fromCharCode(code2));
        i += 2;
        continue;
      }
    }

    i++;
  }

  return chars.join('');
}

export default function App() {
  const [step, setStep] = useState(1);
  const [p, setP] = useState('');
  const [q, setQ] = useState('');
  const [e, setE] = useState('');
  const [blockSize, setBlockSize] = useState('');
  const [message, setMessage] = useState('');

  const [n, setN] = useState(0);
  const [phi, setPhi] = useState(0);
  const [d, setD] = useState(0);
  const [maxDigits, setMaxDigits] = useState(0);
  const [blocks, setBlocks] = useState([]);
  const [encrypted, setEncrypted] = useState([]);
  const [decrypted, setDecrypted] = useState([]);
  const [plaintext, setPlaintext] = useState('');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleStep1 = () => {
    setError('');
    const pNum = parseInt(p);
    const qNum = parseInt(q);

    if (isNaN(pNum) || isNaN(qNum) || pNum < 2 || qNum < 2) {
      setError('Masukkan bilangan prima p dan q yang valid (minimal 2)');
      return;
    }

    const nVal = pNum * qNum;
    const phiVal = (pNum - 1) * (qNum - 1);

    setN(nVal);
    setPhi(phiVal);
    setMaxDigits(getMaxDigits(nVal));
    setSuccess(`n = ${nVal}, φ(n) = ${phiVal}`);
    setStep(2);
  };

  const handleStep2 = () => {
    setError('');
    const eNum = parseInt(e);

    if (isNaN(eNum) || eNum < 2) {
      setError('Masukkan nilai e yang valid (minimal 2)');
      return;
    }

    if (gcd(eNum, phi) !== 1) {
      setError(
        `Nilai e=${eNum} tidak relatif prima dengan φ(n)=${phi}. GCD(${eNum}, ${phi}) = ${gcd(
          eNum,
          phi
        )} ≠ 1`
      );
      return;
    }

    try {
      const dVal = modInverse(eNum, phi);
      setD(dVal);
      setSuccess(`Private key berhasil dihitung! d = ${dVal}`);
      setStep(3);
    } catch (err) {
      setError('Gagal menghitung invers modular');
    }
  };

  const handleStep3 = () => {
    setError('');
    let blockSizeNum = blockSize === '' ? maxDigits : parseInt(blockSize);

    if (isNaN(blockSizeNum) || blockSizeNum < 2) {
      setError('Ukuran blok minimal adalah 2 digit');
      return;
    }

    if (blockSizeNum > maxDigits) {
      setError(
        `Ukuran blok terlalu besar! Maksimal ${maxDigits} digit untuk n=${n}`
      );
      return;
    }

    setBlockSize(blockSizeNum.toString());
    setSuccess(`Ukuran blok: ${blockSizeNum} digit`);
    setStep(4);
  };

  const handleEncrypt = () => {
    setError('');
    if (!message.trim()) {
      setError('Masukkan pesan yang ingin dienkripsi');
      return;
    }

    const blockSizeNum = parseInt(blockSize);
    const messageBlocks = textToBlocks(message, blockSizeNum);

    const invalidBlocks = messageBlocks.filter((b) => parseInt(b) >= n);
    if (invalidBlocks.length > 0) {
      setError(`ERROR: Ada blok yang >= n! Gunakan ukuran blok lebih kecil.`);
      return;
    }

    setBlocks(messageBlocks);

    const eNum = parseInt(e);
    const encryptedBlocks = messageBlocks.map((m) =>
      modPow(parseInt(m), eNum, n)
    );
    setEncrypted(encryptedBlocks);

    const decryptedBlocks = encryptedBlocks.map((c) => modPow(c, d, n));
    const decryptedBlocksStr = decryptedBlocks.map((num) =>
      String(num).padStart(blockSizeNum, '0')
    );
    setDecrypted(decryptedBlocksStr);

    const decryptedText = blocksToText(decryptedBlocksStr, blockSizeNum);
    setPlaintext(decryptedText);

    if (decryptedText === message) {
      setSuccess('SUKSES! Enkripsi dan dekripsi berhasil.');
    } else {
      setError('Hasil dekripsi tidak sama dengan plaintext asli.');
    }

    setStep(5);
  };

  const reset = () => {
    setStep(1);
    setP('');
    setQ('');
    setE('');
    setBlockSize('');
    setMessage('');
    setN(0);
    setPhi(0);
    setD(0);
    setMaxDigits(0);
    setBlocks([]);
    setEncrypted([]);
    setDecrypted([]);
    setPlaintext('');
    setError('');
    setSuccess('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#313647] via-[#435663] to-[#A3B087] py-4 sm:py-8 px-3 sm:px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-6 sm:mb-8">
          <div className="flex items-center justify-center mb-3 sm:mb-4">
            <Lock className="w-8 h-8 sm:w-12 sm:h-12 text-[#A3B087] mr-2 sm:mr-3" />
            <h1 className="text-2xl sm:text-4xl font-bold text-[#FFF8D4]">
              RSA Encryption
            </h1>
          </div>
          <p className="text-[#FFF8D4]/80 text-sm sm:text-lg px-2">
            Enkripsi dan Dekripsi Pesan dengan Algoritma RSA
          </p>
        </div>

        {/* Progress Steps */}
        <div className="bg-[#313647]/50 backdrop-blur-lg rounded-xl sm:rounded-2xl p-3 sm:p-6 mb-4 sm:mb-6">
          <div className="flex items-center justify-between">
            {[1, 2, 3, 4, 5].map((s) => (
              <div key={s} className="flex items-center">
                <div
                  className={`w-7 h-7 sm:w-10 sm:h-10 rounded-full flex items-center justify-center font-bold text-xs sm:text-base ${
                    step >= s
                      ? 'bg-[#A3B087] text-[#313647]'
                      : 'bg-white/10 text-[#FFF8D4]/40'
                  }`}
                >
                  {s}
                </div>
                {s < 5 && (
                  <div
                    className={`w-6 sm:w-12 h-1 mx-1 sm:mx-2 ${
                      step > s ? 'bg-[#A3B087]' : 'bg-white/10'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-2 sm:mt-3 text-[9px] sm:text-xs text-[#FFF8D4]/70 px-1">
            <span>Kunci</span>
            <span>Nilai e</span>
            <span>Blok</span>
            <span>Pesan</span>
            <span>Hasil</span>
          </div>
        </div>

        {/* Main Content */}
        <div className="bg-[#313647]/50 backdrop-blur-lg rounded-xl sm:rounded-2xl p-4 sm:p-8 shadow-2xl">
          {error && (
            <div className="mb-4 sm:mb-6 p-3 sm:p-4 bg-red-500/20 border border-red-500 rounded-lg flex items-start">
              <XCircle className="w-4 h-4 sm:w-5 sm:h-5 text-red-300 mr-2 sm:mr-3 mt-0.5 flex-shrink-0" />
              <p className="text-red-200 text-sm sm:text-base">{error}</p>
            </div>
          )}

          {success && (
            <div className="mb-4 sm:mb-6 p-3 sm:p-4 bg-green-500/20 border border-green-500 rounded-lg flex items-start">
              <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 text-green-300 mr-2 sm:mr-3 mt-0.5 flex-shrink-0" />
              <p className="text-green-200 text-sm sm:text-base">{success}</p>
            </div>
          )}

          {/* Step 1 */}
          {step === 1 && (
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#FFF8D4] mb-3 sm:mb-4 flex items-center">
                <Info className="w-5 h-5 sm:w-6 sm:h-6 mr-2 text-[#A3B087]" />
                Langkah 1: Masukkan Bilangan Prima
              </h2>
              <p className="text-[#FFF8D4]/80 mb-4 sm:mb-6 text-sm sm:text-base">
                Masukkan dua bilangan prima p dan q. Semakin besar nilai p dan
                q, semakin kuat enkripsinya.
              </p>

              <div className="space-y-3 sm:space-y-4">
                <div>
                  <label className="block text-[#FFF8D4] mb-2 font-semibold text-sm sm:text-base">
                    Bilangan Prima p:
                  </label>
                  <input
                    type="number"
                    value={p}
                    onChange={(e) => setP(e.target.value)}
                    className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-[#435663]/40 border border-[#A3B087]/40 rounded-lg text-[#FFF8D4] placeholder-[#FFF8D4]/40 focus:outline-none focus:ring-2 focus:ring-[#A3B087] text-sm sm:text-base"
                    placeholder="Contoh: 61"
                  />
                </div>

                <div>
                  <label className="block text-[#FFF8D4] mb-2 font-semibold text-sm sm:text-base">
                    Bilangan Prima q:
                  </label>
                  <input
                    type="number"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-[#435663]/40 border border-[#A3B087]/40 rounded-lg text-[#FFF8D4] placeholder-[#FFF8D4]/40 focus:outline-none focus:ring-2 focus:ring-[#A3B087] text-sm sm:text-base"
                    placeholder="Contoh: 53"
                  />
                </div>

                <button
                  onClick={handleStep1}
                  className="w-full bg-[#A3B087] hover:bg-[#939D77] text-[#313647] font-bold py-2.5 sm:py-3 px-4 sm:px-6 rounded-lg transition-all duration-200 flex items-center justify-center text-sm sm:text-base"
                >
                  Lanjut ke Step 2
                  <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 ml-2" />
                </button>
              </div>
            </div>
          )}

          {/* Step 2 */}
          {step === 2 && (
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#FFF8D4] mb-3 sm:mb-4 flex items-center">
                <Info className="w-5 h-5 sm:w-6 sm:h-6 mr-2 text-[#A3B087]" />
                <span className="text-sm sm:text-2xl">
                  Langkah 2: Masukkan Nilai e (Public Exponent)
                </span>
              </h2>
              <p className="text-[#FFF8D4]/80 mb-3 sm:mb-4 text-sm sm:text-base">
                Nilai e harus relatif prima dengan φ(n) = {phi}
              </p>

              <div className="bg-[#435663]/30 p-3 sm:p-4 rounded-lg mb-4 sm:mb-6">
                <p className="text-[#FFF8D4] text-sm sm:text-base break-words">
                  <strong>n =</strong> {n}
                </p>
                <p className="text-[#FFF8D4] text-sm sm:text-base break-words">
                  <strong>φ(n) =</strong> {phi}
                </p>
              </div>

              <div className="space-y-3 sm:space-y-4">
                <div>
                  <label className="block text-[#FFF8D4] mb-2 font-semibold text-sm sm:text-base">
                    Nilai e:
                  </label>
                  <input
                    type="number"
                    value={e}
                    onChange={(e) => setE(e.target.value)}
                    className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-[#435663]/40 border border-[#A3B087]/40 rounded-lg text-[#FFF8D4] placeholder-[#FFF8D4]/40 focus:outline-none focus:ring-2 focus:ring-[#A3B087] text-sm sm:text-base"
                    placeholder="Contoh: 17"
                  />
                </div>

                <button
                  onClick={handleStep2}
                  className="w-full bg-[#A3B087] hover:bg-[#939D77] text-[#313647] font-bold py-2.5 sm:py-3 px-4 sm:px-6 rounded-lg transition-all duration-200 flex items-center justify-center text-sm sm:text-base"
                >
                  Hitung Private Key
                  <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 ml-2" />
                </button>
              </div>
            </div>
          )}

          {/* Step 3 */}
          {step === 3 && (
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#FFF8D4] mb-3 sm:mb-4 flex items-center">
                <Info className="w-5 h-5 sm:w-6 sm:h-6 mr-2 text-[#A3B087]" />
                Langkah 3: Tentukan Ukuran Blok
              </h2>
              <p className="text-[#FFF8D4]/80 mb-3 sm:mb-4 text-sm sm:text-base">
                Ukuran blok menentukan berapa digit yang akan diproses
                sekaligus.
              </p>

              <div className="bg-[#435663]/30 p-3 sm:p-4 rounded-lg mb-4 sm:mb-6 space-y-2">
                <p className="text-[#FFF8D4] text-sm sm:text-base break-words">
                  <strong>Public Key (e, n):</strong> ({e}, {n})
                </p>
                <p className="text-[#FFF8D4] text-sm sm:text-base break-words">
                  <strong>Private Key (d, n):</strong> ({d}, {n})
                </p>
                <p className="text-[#FFF8D4]/90 text-sm sm:text-base">
                  <strong>Digit maksimal yang aman:</strong> {maxDigits} digit
                </p>
              </div>

              <div className="space-y-3 sm:space-y-4">
                <div>
                  <label className="block text-[#FFF8D4] mb-2 font-semibold text-sm sm:text-base">
                    Ukuran Blok (digit):
                  </label>
                  <input
                    type="number"
                    value={blockSize}
                    onChange={(e) => setBlockSize(e.target.value)}
                    className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-[#435663]/40 border border-[#A3B087]/40 rounded-lg text-[#FFF8D4] placeholder-[#FFF8D4]/40 focus:outline-none focus:ring-2 focus:ring-[#A3B087] text-sm sm:text-base"
                    placeholder={`Default: ${maxDigits}`}
                  />
                  <p className="text-[#FFF8D4]/60 text-xs sm:text-sm mt-2">
                    Kosongkan untuk menggunakan nilai default ({maxDigits}{' '}
                    digit)
                  </p>
                </div>

                <button
                  onClick={handleStep3}
                  className="w-full bg-[#A3B087] hover:bg-[#939D77] text-[#313647] font-bold py-2.5 sm:py-3 px-4 sm:px-6 rounded-lg transition-all duration-200 flex items-center justify-center text-sm sm:text-base"
                >
                  Lanjut ke Enkripsi
                  <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 ml-2" />
                </button>
              </div>
            </div>
          )}

          {/* Step 4 */}
          {step === 4 && (
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#FFF8D4] mb-3 sm:mb-4 flex items-center">
                <Lock className="w-5 h-5 sm:w-6 sm:h-6 mr-2 text-[#A3B087]" />
                Langkah 4: Enkripsi Pesan
              </h2>
              <p className="text-[#FFF8D4]/80 mb-4 sm:mb-6 text-sm sm:text-base">
                Masukkan pesan yang ingin Anda enkripsi.
              </p>

              <div className="space-y-3 sm:space-y-4">
                <div>
                  <label className="block text-[#FFF8D4] mb-2 font-semibold text-sm sm:text-base">
                    Pesan Plaintext:
                  </label>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-[#435663]/40 border border-[#A3B087]/40 rounded-lg text-[#FFF8D4] placeholder-[#FFF8D4]/40 focus:outline-none focus:ring-2 focus:ring-[#A3B087] h-32 resize-none text-sm sm:text-base"
                    placeholder="Masukkan pesan Anda di sini..."
                  />
                </div>

                <button
                  onClick={handleEncrypt}
                  className="w-full bg-[#A3B087] hover:bg-[#939D77] text-[#313647] font-bold py-2.5 sm:py-3 px-4 sm:px-6 rounded-lg transition-all duration-200 flex items-center justify-center text-sm sm:text-base"
                >
                  <Lock className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
                  Enkripsi Pesan
                </button>
              </div>
            </div>
          )}

          {/* Step 5 */}
          {step === 5 && (
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#FFF8D4] mb-3 sm:mb-4 flex items-center">
                <Unlock className="w-5 h-5 sm:w-6 sm:h-6 mr-2 text-[#A3B087]" />
                Hasil Enkripsi & Dekripsi
              </h2>

              <div className="space-y-4 sm:space-y-6">
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-[#FFF8D4] mb-3 sm:mb-4 flex items-center">
                    <FileText className="w-5 h-5 sm:w-6 sm:h-6 mr-2 text-[#A3B087]" />
                    Pesan Asli:
                  </h3>
                  <div className="bg-[#435663]/30 p-3 sm:p-4 rounded-lg">
                    <p className="text-[#FFF8D4] break-words text-sm sm:text-base">
                      {message}
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="text-base sm:text-lg font-bold text-[#FFF8D4] mb-3 sm:mb-4 flex items-center">
                    <Hash className="w-5 h-5 sm:w-6 sm:h-6 mr-2 text-[#A3B087]" />{' '}
                    Blok Plaintext:
                  </h3>
                  <div className="bg-[#435663]/30 p-3 sm:p-4 rounded-lg">
                    <p className="text-[#FFF8D4] break-words font-mono text-xs sm:text-sm">
                      {blocks.join(' ')}
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="text-base sm:text-lg font-bold text-[#FFF8D4] mb-3 sm:mb-4 flex items-center">
                    <Lock className="w-5 h-5 sm:w-6 sm:h-6 mr-2 text-[#A3B087]" />{' '}
                    Ciphertext (Terenkripsi):
                  </h3>
                  <div className="bg-[#435663]/30 p-3 sm:p-4 rounded-lg">
                    <p className="text-[#FFF8D4] break-words font-mono text-xs sm:text-sm">
                      {encrypted.join(' ')}
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="text-base sm:text-lg font-bold text-[#FFF8D4] mb-3 sm:mb-4 flex items-center">
                    <Unlock className="w-5 h-5 sm:w-6 sm:h-6 mr-2 text-[#A3B087]" />{' '}
                    Blok Hasil Dekripsi:
                  </h3>
                  <div className="bg-[#435663]/30 p-3 sm:p-4 rounded-lg">
                    <p className="text-[#FFF8D4] break-words font-mono text-xs sm:text-sm">
                      {decrypted.join(' ')}
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="text-base sm:text-lg font-bold text-[#FFF8D4] mb-3 sm:mb-4 flex items-center">
                    <Check className="w-5 h-5 sm:w-6 sm:h-6 mr-2 text-[#A3B087]" />{' '}
                    Plaintext Hasil Dekripsi:
                  </h3>
                  <div className="bg-[#435663]/30 p-3 sm:p-4 rounded-lg">
                    <p className="text-[#FFF8D4] break-words text-sm sm:text-base">
                      {plaintext}
                    </p>
                  </div>
                </div>

                <button
                  onClick={reset}
                  className="w-full bg-[#313647] hover:bg-[#262B39] text-[#FFF8D4] font-bold py-2.5 sm:py-3 px-4 sm:px-6 rounded-lg transition-all duration-200 text-sm sm:text-base"
                >
                  Enkripsi Pesan Baru
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Info Footer */}
        <div className="mt-6 sm:mt-8 text-center text-[#FFF8D4]/70 text-xs sm:text-sm px-2">
          <p className="flex items-center justify-center text-base sm:text-xl font-bold text-[#FFF8D4]">
            <Zap className="w-5 h-5 sm:w-6 sm:h-6 mr-2 text-[#A3B087]" />
            <span className="text-sm sm:text-xl">
              Tips: Gunakan bilangan prima yang lebih besar untuk keamanan yang
              lebih baik
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
