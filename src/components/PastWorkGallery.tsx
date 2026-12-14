import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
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

// Scatter-cluster reveal: cards start stacked in a tilted pile near the middle of the
// gallery, then spring out to their places when the gallery scrolls into view.
const CLUSTER_TILT = [-9, 7, -4, 10, -7, 5, -3, 8];
const SETTLED_TILT = [-0.6, 0.5, -0.35, 0.7, -0.5, 0.4, -0.3, 0.55];
// Where each job sits in the collage (by position in the list):
// tall folder frames left and right, a wide featured frame in the centre, three short frames below.
// Where each job sits in the collage (by position in the list). Desktop columns, left to right:
//   [a over b] [c tall] [hero + action row] [e tall] [f over g]
// a, c, e and f are folder-tab frames (tabs face outwards: left on a/c, right on e/f).
const COLLAGE_SLOTS = ["a", "hero", "b", "f", "e", "g", "c"];
const FOLDER_SLOTS: Record<string, "left" | "right"> = { a: "left", c: "left", e: "right", f: "right" };

/** Folder silhouette: rounded frame with a raised tab on the top edge. Sized in pixels for crisp curves. */
function folderPath(w: number, h: number, side: "left" | "right") {
  const r = Math.min(20, w / 6, h / 5);
  const drop = Math.max(9, Math.min(15, h / 16));
  const tab = w * 0.46;
  const s = Math.min(15, w / 12);
  if (side === "left") {
    return `path("M0 ${r} A${r} ${r} 0 0 1 ${r} 0 H${tab - s} C${tab} 0 ${tab} ${drop} ${tab + s} ${drop} H${w - r} A${r} ${r} 0 0 1 ${w} ${drop + r} V${h - r} A${r} ${r} 0 0 1 ${w - r} ${h} H${r} A${r} ${r} 0 0 1 0 ${h - r} Z")`;
  }
  const x = w - tab;
  return `path("M0 ${drop + r} A${r} ${r} 0 0 1 ${r} ${drop} H${x - s} C${x} ${drop} ${x} 0 ${x + s} 0 H${w - r} A${r} ${r} 0 0 1 ${w} ${r} V${h - r} A${r} ${r} 0 0 1 ${w - r} ${h} H${r} A${r} ${r} 0 0 1 0 ${h - r} Z")`;
}

function useFolderFrames(listRef: React.RefObject<HTMLUListElement | null>, count: number) {
  useEffect(() => {
    const list = listRef.current;
    if (!list || typeof ResizeObserver === "undefined") return;
    const frames = Array.from(list.querySelectorAll<HTMLElement>("[data-folder] > .masonry-open"));
    const apply = (el: HTMLElement) => {
      const side = (el.parentElement?.dataset.folder ?? "left") as "left" | "right";
      el.style.clipPath = folderPath(el.offsetWidth, el.offsetHeight, side);
    };
    const observer = new ResizeObserver((entries) => entries.forEach((entry) => apply(entry.target as HTMLElement)));
    frames.forEach((el) => { apply(el); observer.observe(el); });
    return () => observer.disconnect();
  }, [listRef, count]);
}

const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function useScatterCluster(count: number) {
  const listRef = useRef<HTMLUListElement>(null);
  const [phase, setPhase] = useState<"cluster" | "scatter">(() => (reducedMotion() ? "scatter" : "cluster"));
  const [instant, setInstant] = useState(true);
  const revealed = useRef(phase === "scatter");

  // Work out how far each card must move to sit in the pile. Uses layout offsets,
  // which ignore transforms, so it can run while cards are already moved.
  const measure = useCallback(() => {
    const list = listRef.current;
    if (!list) return;
    const items = Array.from(list.children) as HTMLElement[];
    const cx = list.clientWidth / 2;
    const cy = Math.min(list.clientHeight / 2, 240);
    items.forEach((item, i) => {
      const x = item.offsetLeft + item.offsetWidth / 2;
      const y = item.offsetTop + item.offsetHeight / 2;
      const jitterX = ((i % 3) - 1) * 22;
      const jitterY = (((i * 7) % 5) - 2) * 12;
      item.style.setProperty("--dx", `${Math.round(cx - x + jitterX)}px`);
      item.style.setProperty("--dy", `${Math.round(cy - y + jitterY)}px`);
      item.style.setProperty("--tilt", `${CLUSTER_TILT[i % CLUSTER_TILT.length]}deg`);
      item.style.setProperty("--settle", `${SETTLED_TILT[i % SETTLED_TILT.length]}deg`);
      item.style.setProperty("--delay", `${i * 75}ms`);
    });
  }, []);

  useLayoutEffect(() => {
    measure();
    const frame = requestAnimationFrame(() => setInstant(false));
    return () => cancelAnimationFrame(frame);
  }, [measure, count]);

  // Open the pile once a good part of the gallery is on screen.
  useEffect(() => {
    const list = listRef.current;
    if (!list || revealed.current) return;
    // On short screens the whole collage can be taller than the viewport, so a
    // ratio alone may never be reached: also open once it fills half the screen.
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      const rootH = entry.rootBounds?.height ?? window.innerHeight;
      const enough = entry.intersectionRatio >= 0.45 || entry.intersectionRect.height >= rootH * 0.5;
      if (!enough) return;
      revealed.current = true;
      setPhase("scatter");
      observer.disconnect();
    }, { threshold: Array.from({ length: 21 }, (_, i) => i / 20), rootMargin: "0px 0px -10% 0px" });
    observer.observe(list);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onResize = () => measure();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [measure]);

  const replay = () => {
    if (reducedMotion()) return;
    measure();
    setPhase("cluster");
    window.setTimeout(() => setPhase("scatter"), 650);
  };

  return { listRef, phase, instant, replay };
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
  const { listRef, phase, instant, replay } = useScatterCluster(items.length);
  useFolderFrames(listRef, items.length);

  return (
    <section className="section past-work-section" id="past-work">
      <div className="section-inner">
        <div className="pw-header">
          <SectionHeading
            centered
            kicker="Completed jobs"
            title={<>Completed Our <em>Previous Work</em></>}
            copy="A few recent jobs we designed, printed and installed for our clients."
          />
          <button type="button" className="scatter-replay" onClick={replay} disabled={phase === "cluster"} aria-label="Replay the gallery animation">
            <Icon name="spark" size={16} /> Replay
          </button>
        </div>
        {GALLERY_UPLOAD_ENABLED && <Uploader onFiles={addFiles} error={error} />}
        <ul ref={listRef} className={`masonry pw-collage scatter ${phase === "cluster" ? "is-clustered" : "is-scattered"} ${instant ? "is-instant" : ""}`}>
          {items.map((item, index) => (
            <li className={`masonry-item pw-slot-${COLLAGE_SLOTS[index] ?? "extra"}`} data-folder={FOLDER_SLOTS[COLLAGE_SLOTS[index]]} key={item.id}>
              <button className="masonry-open" tabIndex={phase === "cluster" ? -1 : undefined} onClick={() => setOpen(index)}>
                <span className="sr-only">Open {item.type === "video" ? "video" : "photo"}: </span>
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
              {COLLAGE_SLOTS[index] === "hero" && (
                <div className="pw-action">
                  <span><strong>{items.length}</strong> recent projects</span>
                  <a className="pw-action-link" href="#/contact">Start your project <Icon name="arrow" size={15} /></a>
                </div>
              )}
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
