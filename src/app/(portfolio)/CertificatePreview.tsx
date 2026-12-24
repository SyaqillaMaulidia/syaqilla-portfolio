"use client";

import { useRef, useState } from "react";
import { Download, Eye, X } from "lucide-react";
import s from "./Certifications.module.css";

type Props = { title: string; url: string; label: string };

export default function CertificatePreview({ title, url, label }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState(false);
  const [failed, setFailed] = useState(false);
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const pdf = label === "View PDF";
  const convert =
    pdf &&
    /^https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/.+\.pdf$/i.test(
      url,
    );
  const src = convert
    ? url
        .replace("/image/upload/", "/image/upload/pg_1,c_limit,w_1800/")
        .replace(/\.pdf$/i, ".jpg")
    : url;

  async function download() {
    setBusy(true);
    setError(false);
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error();
      const blob = await response.blob();
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      const ext = pdf ? "pdf" : blob.type.split("/")[1] || "png";
      link.download =
        title.replace(/[^\p{L}\p{N} ._-]/gu, "").slice(0, 110) + "." + ext;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button
        className={s.view}
        type="button"
        aria-haspopup="dialog"
        aria-label={label + " — " + title}
        onClick={() => {
          setActive(true);
          setFailed(false);
          setError(false);
          dialog.current?.showModal();
        }}
      >
        {label}
        <Eye size={16} aria-hidden />
      </button>
      <dialog
        className={s.modal}
        ref={dialog}
        aria-label={title}
        onClose={() => setActive(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        <div className={s.panel}>
          <div className={s.toolbar}>
            <strong>{title}</strong>
            <button
              type="button"
              aria-label="Close preview"
              onClick={() => dialog.current?.close()}
            >
              <X size={20} />
            </button>
          </div>
          <div className={s.paper}>
            {active &&
              (pdf && (!convert || failed) ? (
                <iframe title={title} src={url} />
              ) : failed ? (
                <p role="alert">
                  Preview unavailable. Try downloading the certificate.
                </p>
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={src} alt={title} onError={() => setFailed(true)} />
              ))}
          </div>
          <div className={s.actions}>
            {error ? (
              <span role="alert">Download failed. Please try again.</span>
            ) : (
              convert && !failed && <span>Page 1</span>
            )}
            <button type="button" disabled={busy} onClick={download}>
              <Download size={16} />
              {busy ? "Downloading…" : pdf ? "Download PDF" : "Download"}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
