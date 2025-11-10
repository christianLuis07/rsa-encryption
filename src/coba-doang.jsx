{
  /* Step 4 */
}
{
  step === 4 && (
    <div>
      <h2 className="text-2xl font-bold text-white mb-4 flex items-center">
        <Lock className="w-6 h-6 mr-2 text-[#BBC863]" />
        Langkah 4: Enkripsi Pesan
      </h2>
      <p className="text-[#E8F2C3] mb-6">
        Masukkan pesan yang ingin Anda enkripsi.
      </p>

      <div className="space-y-4">
        <div>
          <label className="block text-white mb-2 font-semibold">
            Pesan Plaintext:
          </label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full px-4 py-3 bg-white/20 border border-white/30 rounded-lg text-white placeholder-[#CDE1A2] focus:outline-none focus:ring-2 focus:ring-[#BBC863] h-32 resize-none"
            placeholder="Masukkan pesan Anda di sini..."
          />
        </div>

        <button
          onClick={handleEncrypt}
          className="w-full bg-[#BBC863] hover:bg-[#A9B75A] text-[#31694E] font-bold py-3 px-6 rounded-lg transition-all duration-200 flex items-center justify-center"
        >
          <Lock className="w-5 h-5 mr-2" />
          Enkripsi Pesan
        </button>
      </div>
    </div>
  );
}

{
  /* Step 5 */
}
{
  step === 5 && (
    <div>
      <h2 className="text-2xl font-bold text-white mb-4 flex items-center">
        <Unlock className="w-6 h-6 mr-2 text-[#BBC863]" />
        Hasil Enkripsi & Dekripsi
      </h2>

      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold text-[#F0E491] mb-2">
            📝 Pesan Asli:
          </h3>
          <div className="bg-white/5 p-4 rounded-lg">
            <p className="text-white break-words">{message}</p>
          </div>
        </div>

        <div>
          <h3 className="text-lg font-semibold text-[#F0E491] mb-2">
            🔢 Blok Plaintext:
          </h3>
          <div className="bg-white/5 p-4 rounded-lg">
            <p className="text-white break-words font-mono text-sm">
              {blocks.join(' ')}
            </p>
          </div>
        </div>

        <div>
          <h3 className="text-lg font-semibold text-[#F0E491] mb-2">
            🔒 Ciphertext (Terenkripsi):
          </h3>
          <div className="bg-white/5 p-4 rounded-lg">
            <p className="text-white break-words font-mono text-sm">
              {encrypted.join(' ')}
            </p>
          </div>
        </div>

        <div>
          <h3 className="text-lg font-semibold text-[#F0E491] mb-2">
            🔓 Blok Hasil Dekripsi:
          </h3>
          <div className="bg-white/5 p-4 rounded-lg">
            <p className="text-white break-words font-mono text-sm">
              {decrypted.join(' ')}
            </p>
          </div>
        </div>

        <div>
          <h3 className="text-lg font-semibold text-[#F0E491] mb-2">
            ✅ Plaintext Hasil Dekripsi:
          </h3>
          <div className="bg-white/5 p-4 rounded-lg">
            <p className="text-white break-words">{plaintext}</p>
          </div>
        </div>

        <button
          onClick={reset}
          className="w-full bg-[#31694E] hover:bg-[#24523C] text-white font-bold py-3 px-6 rounded-lg transition-all duration-200"
        >
          Enkripsi Pesan Baru
        </button>
      </div>
    </div>
  );
}
