import { useEffect, useRef, useState } from "react";
import { coverFields, coverLink, isHttps, maxMediaBytes, mediaTypes } from "./cover.js";

export function CoverEditor({ cover, setCover }) {
  const [kind, setKind] = useState(cover.media.kind);
  const [address, setAddress] = useState(isHttps(cover.media.src) ? cover.media.src : "");
  const [notice, setNotice] = useState("");
  const loading = useRef(null);

  useEffect(() => () => loading.current?.abort(), []);

  function update(key, value) {
    setCover((current) => ({ ...current, [key]: value }));
  }

  function useAddress() {
    const src = address.trim();
    if (!isHttps(src) || src.length > 2048) {
      setNotice("Use o endereço HTTPS direto de uma imagem ou vídeo.");
      return;
    }
    loading.current?.abort();
    update("media", { kind, src });
    setNotice("Mídia por link aplicada à capa.");
  }

  function readFile(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!mediaTypes[kind].includes(file.type)) {
      setNotice(kind === "video" ? "Escolha um vídeo MP4 ou WebM." : "Escolha uma imagem JPEG, PNG, WebP, AVIF ou GIF.");
      return;
    }
    if (file.size > maxMediaBytes || file.size === 0) {
      setNotice("Escolha um arquivo de até 12 MB ou use um link direto.");
      return;
    }
    loading.current?.abort();
    const reader = new FileReader();
    loading.current = reader;
    reader.onload = () => {
      loading.current = null;
      update("media", { kind, src: reader.result });
      setAddress("");
      setNotice(`${file.name} aplicada à capa.`);
    };
    reader.onerror = () => {
      loading.current = null;
      setNotice("Não foi possível ler o arquivo.");
    };
    reader.readAsDataURL(file);
  }

  return (
    <section className="cover-editor" id="editar-capa" aria-labelledby="cover-editor-heading">
      <h3 id="cover-editor-heading">Editar capa</h3>
      <label className="field">Tipo de mídia
        <select value={kind} onChange={(event) => { loading.current?.abort(); setKind(event.target.value); setNotice(""); }}>
          <option value="image">Foto</option>
          <option value="video">Vídeo</option>
        </select>
      </label>
      <label className="field">Arquivo da capa <input type="file" accept={mediaTypes[kind].join(",")} onChange={readFile} /></label>
      <p className="cover-editor__hint">Até 12 MB. Para arquivos maiores, use o link direto.</p>
      <label className="field">Link direto da mídia
        <input type="url" inputMode="url" maxLength={2048} value={address} onChange={(event) => setAddress(event.target.value)} />
      </label>
      <div className="cover-editor__actions">
        <button type="button" onClick={useAddress}>Usar link</button>
        {cover.media.src && <button type="button" onClick={() => {
          loading.current?.abort();
          update("media", { kind: "image", src: "" });
          setAddress("");
          setKind("image");
          setNotice("Foto original restaurada.");
        }}>Voltar à foto original</button>}
      </div>
      {notice && <p className="cover-editor__hint" role="status">{notice}</p>}
      {coverFields.map(([key, label, max]) => (
        <label className="field" key={key}>{label}
          {key === "title" ? <textarea rows={2} aria-label={label} maxLength={max} value={cover[key]} onChange={(event) => update(key, event.target.value)} />
            : <input type="text" aria-label={label} maxLength={max} value={cover[key]} onChange={(event) => update(key, event.target.value)} />}
        </label>
      ))}
      <p className="cover-editor__hint">{cover.buttonHref.trim() && !coverLink(cover.buttonHref)
        ? "Use um link HTTPS ou um destino do demo, como #/estadias."
        : "Use um destino do demo, como #/estadias, ou um link HTTPS."}</p>
    </section>
  );
}
