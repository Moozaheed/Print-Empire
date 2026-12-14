import { useCallback, useEffect, useRef, useState } from "react";
import { GALLERY_UPLOAD_ENABLED } from "../config";
import { pastWork, type GalleryItem } from "../data/gallery";
import { deleteUpload, loadUploads, saveUpload } from "../lib/galleryStore";
import { Icon } from "./Icon";
import { Photo } from "./Photo";
import { SectionHeading } from "./SectionHeading";

const MAX_FILE_MB = 60;

function titleFromFile(name: string) {
  return name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim() || "New job";
}

function Lightbox({ items, index, onClose, onMove }: { items: GalleryItem[]; index: number; onClose: () => void; onMove: (step: number) => void }) {
  const item = items[index];
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight") onMove(1);
      if (event.key === "ArrowLeft") onMove(-1);
    };
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [onClose, onMove]);

  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={item.title} onClick={onClose}>
      <figure className="lightbox-media" onClick={(event) => event.stopPropagation()}>
        {item.type === "video" ? (
          <video key={item.id} src={item.src} poster={item.poster} controls autoPlay playsInline />
        ) : (
          item.uploaded ? <img src={item.src} alt={item.title} /> : <Photo src={item.src} alt={item.title} sizes="90vw" fallbackPosition={item.position} />
        )}
        <figcaption>{item.tag && <span>{item.tag}</span>}{item.title}</figcaption>
      </figure>
      <button ref={closeRef} className="lightbox-btn lightbox-close" onClick={onClose} aria-label="Close"><Icon name="close" size={22} /></button>
      {items.length > 1 && (
        <>
          <button className="lightbox-btn lightbox-prev" onClick={(event) => { event.stopPropagation(); onMove(-1); }} aria-label="Previous item"><Icon name="chevronLeft" size={24} /></button>
          <button className="lightbox-btn lightbox-next" onClick={(event) => { event.stopPropagation(); onMove(1); }} aria-label="Next item"><Icon name="chevronRight" size={24} /></button>
        </>
      )}
    </div>
  );
}

function Uploader({ onFiles, error }: { onFiles: (files: FileList) => void; error: string }) {
  const [dragging, setDragging] = useState(false);
  return (
    <div className="uploader-wrap">
      <label
        className={`uploader ${dragging ? "is-dragging" : ""}`}
        onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          if (event.dataTransfer.files.length) onFiles(event.dataTransfer.files);
        }}
      >
        <input type="file" accept="image/*,video/*" multiple onChange={(event) => { if (event.target.files?.length) onFiles(event.target.files); event.target.value = ""; }} />
        <span className="uploader-icon"><Icon name="upload" size={22} /></span>
        <span className="uploader-text"><strong>Upload photos or videos</strong><small>Drag and drop, or tap to choose files (max {MAX_FILE_MB} MB each)</small></span>
      </label>
      {error && <p className="uploader-error" role="alert">{error}</p>}
    </div>
  );
}

export function PastWorkGallery() {
  const [uploads, setUploads] = useState<GalleryItem[]>([]);
  const [open, setOpen] = useState<number | null>(null);
  const [error, setError] = useState("");
  const urls = useRef<string[]>([]);

  useEffect(() => {
    loadUploads().then((stored) => {
      const items = stored.map((item) => {
        const src = URL.createObjectURL(item.blob);
        urls.current.push(src);
        return { id: item.id, type: item.type, src, title: item.title, tag: "New", uploaded: true } satisfies GalleryItem;
      });
      setUploads(items);
    });
    return () => urls.current.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  const items = [...uploads, ...pastWork];

  const addFiles = async (files: FileList) => {
    setError("");
    const added: GalleryItem[] = [];
    for (const file of Array.from(files)) {
      const type = file.type.startsWith("video/") ? "video" : file.type.startsWith("image/") ? "image" : null;
      if (!type) { setError(`${file.name} isn't a photo or video.`); continue; }
      if (file.size > MAX_FILE_MB * 1024 * 1024) { setError(`${file.name} is larger than ${MAX_FILE_MB} MB.`); continue; }
      const id = `up-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const title = titleFromFile(file.name);
      try { await saveUpload({ id, type, title, blob: file, createdAt: Date.now() }); } catch { /* still show it for this visit */ }
      const src = URL.createObjectURL(file);
      urls.current.push(src);
      added.push({ id, type, src, title, tag: "New", uploaded: true });
    }
    setUploads((current) => [...added.reverse(), ...current]);
  };

  const remove = async (item: GalleryItem) => {
    await deleteUpload(item.id).catch(() => undefined);
    URL.revokeObjectURL(item.src);
    setUploads((current) => current.filter((entry) => entry.id !== item.id));
  };

  const move = useCallback((step: number) => setOpen((current) => (current === null ? current : (current + step + items.length) % items.length)), [items.length]);
  const close = useCallback(() => setOpen(null), []);

  return (
    <section className="section past-work-section" id="past-work">
      <div className="section-inner">
        <div className="heading-row">
          <SectionHeading kicker="Completed jobs" title={<>Our <em>past work.</em></>} />
        </div>
        {GALLERY_UPLOAD_ENABLED && <Uploader onFiles={addFiles} error={error} />}
        <ul className="masonry">
          {items.map((item, index) => (
            <li className="masonry-item" key={item.id}>
              <button className="masonry-open" onClick={() => setOpen(index)} aria-label={`Open ${item.type === "video" ? "video" : "photo"}: ${item.title}`}>
                {item.type === "video" ? (
                  item.uploaded
                    ? <video src={item.src} muted playsInline preload="metadata" />
                    : <Photo src={item.poster ?? ""} loading="lazy" fallbackPosition={item.position} style={{ aspectRatio: item.aspect }} />
                ) : (
                  item.uploaded ? <img src={item.src} alt="" loading="lazy" /> : <Photo src={item.src} loading="lazy" fallbackPosition={item.position} style={{ aspectRatio: item.aspect }} />
                )}
                {item.type === "video" && <span className="play-badge" aria-hidden="true"><Icon name="play" size={26} /></span>}
                <span className="masonry-caption">{item.tag && <small>{item.tag}</small>}{item.title}</span>
              </button>
              {item.uploaded && (
                <button className="masonry-delete" onClick={() => remove(item)} aria-label={`Delete ${item.title}`}><Icon name="trash" size={18} /></button>
              )}
            </li>
          ))}
        </ul>
      </div>
      {open !== null && items[open] && <Lightbox items={items} index={open} onClose={close} onMove={move} />}
    </section>
  );
}
