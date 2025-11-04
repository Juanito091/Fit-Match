import React, { useState, useRef } from "react";
import remera1 from "./assets/remera1.png";
import remera2 from "./assets/remera2.png";
import remera3 from "./assets/remera3.png";

export default function App() {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedSize, setSelectedSize] = useState(null);
  const [confidence, setConfidence] = useState(null);
  const [loading, setLoading] = useState(false);
  const [previewSrc, setPreviewSrc] = useState(null);
  const imageRef = useRef(null);

  // --- Función ficticia que llama a una API simulada ---
  async function predictSizeFromImage(file) {
    try {
      const formData = new FormData();
      formData.append("image", file);

      const response = await fetch("https://api.mitienda.com/predict-size", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        console.warn("API ficticia no disponible, simulando respuesta...");
        await new Promise((res) => setTimeout(res, 1500));
        const talles = ["XS", "S", "M", "L", "XL"];
        const randomSize = talles[Math.floor(Math.random() * talles.length)];
        const randomConfidence = Math.floor(Math.random() * 30) + 70;
        return { size: randomSize, confidence: randomConfidence };
      }

      const data = await response.json();
      return data; // Espera que la API devuelva { size: 'M', confidence: 87 }
    } catch (error) {
      console.error("Error al comunicarse con la IA:", error);
      const talles = ["S", "M", "L"];
      const randomSize = talles[Math.floor(Math.random() * talles.length)];
      const randomConfidence = Math.floor(Math.random() * 40) + 60;
      return { size: randomSize, confidence: randomConfidence };
    }
  }

  // --- Carga y previsualización de la imagen ---
  async function handleFileChange(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewSrc(reader.result);
    };
    reader.readAsDataURL(file);
    imageRef.current = file;
  }

  async function handleAnalyze() {
    if (!imageRef.current) {
      alert("Por favor, subí una foto primero.");
      return;
    }
    setLoading(true);
    try {
      const result = await predictSizeFromImage(imageRef.current);
      setSelectedSize(result.size);
      setConfidence(result.confidence);
    } catch (err) {
      console.error(err);
      alert("Error al analizar la imagen.");
    } finally {
      setLoading(false);
    }
  }

  function resetFinder() {
    setPreviewSrc(null);
    imageRef.current = null;
    setSelectedSize(null);
    setConfidence(null);
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6 font-sans">
      <header className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between py-4">
          <div className="text-2xl font-bold">Fit-Match</div>
          <div className="text-sm">Envíos | Contacto | Mi cuenta</div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Product images */}
        <section className="md:col-span-2 bg-white p-6 rounded shadow">
          <div className="flex gap-4">
            <div className="w-24 flex flex-col gap-4">
              <img src={remera1} alt="thumb1" className="rounded shadow" />
              <img src={remera2} alt="thumb2" className="rounded shadow" />
              <img src={remera3} alt="thumb3" className="rounded shadow" />
            </div>

            <div className="flex-1 flex items-center justify-center">
              <div className="w-full max-w-md">
                <img
                  src={previewSrc || remera1}
                  alt="product"
                  className="w-full rounded shadow-md"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Product info */}
        <aside className="bg-white p-6 rounded shadow">
          <h1 className="text-2xl font-bold mb-2">REMERA VELVET ANGEL</h1>
          <p className="text-xl font-semibold text-gray-800 mb-4">$49.900</p>

          <div className="mb-4">
            <div className="flex items-center gap-2">
              <span className="font-medium">Talle:</span>
              <div className="flex gap-2">
                {["XS", "S", "M", "L", "XL"].map((s) => (
                  <button
                    key={s}
                    className="px-3 py-1 border rounded text-sm hover:bg-gray-100"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            onClick={() => setModalOpen(true)}
            className="w-full bg-black text-white py-3 rounded font-semibold mb-3"
          >
            Encontrá tu talle
          </button>

          <button className="w-full border border-black py-3 rounded font-semibold mb-6">
            Agregar al carrito
          </button>

          <div>
            <h3 className="font-semibold">Descripción</h3>
            <p className="text-sm text-gray-700">
              Remera oversize de algodón con estampado en frente y espalda,
              diseño exclusivo “Savage Hills Angels”.
            </p>
          </div>
        </aside>
      </main>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white w-full max-w-3xl rounded shadow-lg p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold">Encontrá tu talle</h2>
              <button
                onClick={() => {
                  resetFinder();
                  setModalOpen(false);
                }}
                className="text-sm text-gray-600"
              >
                Cerrar
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Subí una foto de una remera que te quede bien o de referencia
                </label>
                <input type="file" accept="image/*" onChange={handleFileChange} />

                {previewSrc && (
                  <div className="mt-4">
                    <img
                      src={previewSrc}
                      alt="preview"
                      className="w-full max-w-xs rounded shadow"
                    />
                  </div>
                )}

                <p className="mt-3 text-xs text-gray-500">
                  La imagen se analiza para estimar tus medidas y recomendarte
                  un talle. No se guarda ni envía a terceros.
                </p>
              </div>

              <div>
                <div className="mt-2 text-sm text-gray-700">
                  Este prototipo utiliza una IA simulada que analiza la imagen
                  para estimar proporciones corporales y recomendar el talle
                  ideal.
                </div>

                <div className="mt-6 flex gap-3">
                  <button
                    onClick={handleAnalyze}
                    disabled={loading}
                    className="bg-green-600 text-white px-4 py-2 rounded"
                  >
                    {loading ? "Analizando..." : "Analizar"}
                  </button>
                  <button
                    onClick={resetFinder}
                    className="px-4 py-2 border rounded"
                  >
                    Limpiar
                  </button>
                </div>

                {selectedSize && (
                  <div className="mt-5 p-4 border rounded bg-green-50">
                    <div className="text-sm">Talle recomendado:</div>
                    <div className="text-2xl font-bold">{selectedSize}</div>
                    <div className="text-xs text-gray-600">
                      Confianza: {confidence}%
                    </div>
                    <div className="mt-2 text-xs text-gray-700">
                      Recomendación generada por IA simulada. Resultados pueden
                      variar según la calidad de la imagen.
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-6 text-right">
              <button
                onClick={() => {
                  setModalOpen(false);
                }}
                className="px-4 py-2"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      <footer className="max-w-6xl mx-auto text-center text-xs text-gray-500 mt-12 pb-6">
        Prototipo — IA “Encontrá tu talle” (API simulada)
      </footer>
    </div>
  );
}
