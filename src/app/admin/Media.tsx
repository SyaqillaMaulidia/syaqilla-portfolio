"use client";
import { useRef, useState, type ReactNode, type FormEvent } from "react";
import { UploadCloud } from "lucide-react";
import { signMedia } from "./actions";
import m from "./Media.module.css";

type Slot = "photoUrl" | "imageUrl" | "videoUrl" | "cvUrl" | "pdfUrl";
const formats = {
  photoUrl: ["image/png"],
  imageUrl: ["image/jpeg", "image/png", "image/webp"],
  videoUrl: ["video/mp4", "video/webm"],
  cvUrl: ["application/pdf"],
  pdfUrl: ["application/pdf"],
};
export function Drop({
  slot,
  title,
  value,
  required = false,
}: {
  slot: Slot;
  title: string;
  value?: string | null;
  required?: boolean;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [removed, setRemoved] = useState(false);
  const limit = slot === "videoUrl" ? 50 : 10;
  function pick(file?: File) {
    const input = ref.current;
    if (!input || !file) return;
    const valid =
      formats[slot].includes(file.type) &&
      file.size > 0 &&
      file.size <= limit * 1024 * 1024;
    setError(valid ? "" : "Format atau ukuran tidak sesuai. Pilih ulang file.");
    input.setCustomValidity(valid ? "" : "Pilih ulang file.");
    input.removeAttribute("data-uploaded");
    if (!valid) {
      input.value = "";
      setName("");
      return;
    }
    const dt = new DataTransfer();
    dt.items.add(file);
    input.files = dt.files;
    setName(file.name);
    setRemoved(false);
  }
  return (
    <div className={m.box}>
      <label
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          if (!ref.current?.closest("form")?.hasAttribute("aria-busy"))
            pick(e.dataTransfer.files[0]);
        }}
      >
        <UploadCloud size={24} />
        <b>{title}</b>
        <span>{name || "Seret file ke sini atau klik untuk memilih"}</span>
        <small>
          {formats[slot].map((f) => f.split("/")[1].toUpperCase()).join(", ")} ·
          maks. {limit} MB
        </small>
        <input
          ref={ref}
          type="file"
          data-slot={slot}
          accept={formats[slot].join(",")}
          required={required && (!value || removed)}
          onChange={(e) => pick(e.target.files?.[0])}
        />
      </label>
      <input type="hidden" name={"original_" + slot} value={value ?? ""} />
      <input type="hidden" name={slot} defaultValue={value ?? ""} />
      {value && (name || removed) && (
        <small>
          File lama akan dihapus dari Cloudinary setelah perubahan tersimpan
          jika tidak dipakai lagi.
        </small>
      )}
      {error && <span role="alert">{error}</span>}
      {value && !removed && (
        <a href={value} target="_blank" rel="noreferrer">
          Lihat file tersimpan ↗
        </a>
      )}
      {(name || error || (!required && value)) && (
        <button
          type="button"
          onClick={() => {
            const input = ref.current!;
            if (name || error) {
              input.value = "";
              input.setCustomValidity("");
              delete input.dataset.uploaded;
              (input.form!.elements.namedItem(slot) as HTMLInputElement).value =
                value ?? "";
              setName("");
              setError("");
            } else {
              const hidden = input.form!.elements.namedItem(
                slot,
              ) as HTMLInputElement;
              hidden.value = removed ? (value ?? "") : "";
              setRemoved(!removed);
            }
          }}
        >
          {name || error
            ? "Batalkan pilihan"
            : removed
              ? "Urungkan"
              : "Lepas file"}
        </button>
      )}
    </div>
  );
}
export function MediaForm({
  action,
  children,
}: {
  action: (data: FormData) => Promise<void>;
  children: ReactNode;
}) {
  const ready = useRef(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    const form = event.currentTarget;
    if (ready.current) {
      ready.current = false;
      return;
    }
    const files = Array.from(
      form.querySelectorAll<HTMLInputElement>("input[data-slot]"),
    );
    const has = (key: string) =>
      Boolean(
        files.find((input) => input.dataset.slot === key)?.files?.length ||
        (form.elements.namedItem(key) as HTMLInputElement | null)?.value.trim(),
      );
    const category = (
      form.elements.namedItem("category") as HTMLInputElement | null
    )?.value;
    if (
      !has("pdfUrl") &&
      ((category === "RESEARCH" && !has("link")) ||
        (category === "CERTIFICATE" && !has("imageUrl")))
    ) {
      event.preventDefault();
      setStatus(
        category === "RESEARCH"
          ? "Masukkan link paper atau pilih PDF."
          : "Pilih foto atau PDF sertifikat.",
      );
      return;
    }
    if (!files.some((input) => input.files?.length)) return;
    event.preventDefault();

    if (busy) return;
    setBusy(true);
    form.inert = true;
    await new Promise((resolve) => setTimeout(resolve, 0));
    let stage = "membaca file";
    try {
      for (const input of files) {
        const file = input.files?.[0];
        if (!file) continue;
        const slot = input.dataset.slot as Slot;
        const hidden = form.elements.namedItem(slot) as HTMLInputElement;
        if (!input.dataset.uploaded) {
          if (
            file.type === "application/pdf" &&
            (await file.slice(0, 5).text()) !== "%PDF-"
          ) {
            setStatus("File PDF tidak valid. Silakan pilih ulang.");
            return;
          }
          setStatus("Mengunggah " + file.name + "…");
          stage =
            "meminta izin upload dari server admin. Cek sesi login dan terminal Next.js";
          const ticket = await signMedia(slot, file.size, file.type);
          if ("error" in ticket) {
            setStatus(ticket.error || "Gagal menyiapkan unggahan.");
            return;
          }
          const data = new FormData();
          for (const [key, val] of Object.entries(ticket.fields))
            data.append(key, val);
          data.append("file", file);
          const cloud = new URL(ticket.endpoint).pathname.split("/")[2];
          stage =
            "menghubungi Cloudinary (" +
            cloud +
            "). Cek koneksi dan tab Network";
          const response = await fetch(ticket.endpoint, {
            method: "POST",
            body: data,
            signal: AbortSignal.timeout(180000),
          });
          const asset = await response.json().catch(() => null);
          if (!response.ok || asset?.error) {
            const reason = String(asset?.error?.message || "");
            const hint = /signature/i.test(reason)
              ? "Signature ditolak. Cocokkan API Secret dengan API Key dari environment yang sama."
              : /api.key|cloud.name|unknown cloud/i.test(reason)
                ? "Cek pasangan Cloud Name dan API Key di konfigurasi Next.js."
                : /stale|timestamp/i.test(reason)
                  ? "Cek jam sistem dan zona waktu server."
                  : /too large|file size|exceeds/i.test(reason)
                    ? "Ukuran melebihi batas Cloudinary."
                    : /password|encrypted/i.test(reason)
                      ? "PDF terkunci atau terenkripsi."
                      : /invalid image|invalid pdf|unsupported|format/i.test(
                            reason,
                          )
                        ? "Format file ditolak. Coba ekspor ulang PDF atau gambar."
                        : /disabled|restricted|not allowed/i.test(reason)
                          ? "Akun, izin upload, atau jenis file dibatasi."
                          : "Lihat Network → upload → Response untuk detail.";
            setStatus(
              "Cloudinary (" +
                cloud +
                ") HTTP " +
                response.status +
                " — " +
                hint,
            );
            return;
          }
          if (!asset) {
            setStatus(
              "Respons Cloudinary tidak terbaca. Cek Media Library sebelum mencoba lagi.",
            );
            return;
          }
          if (
            asset.public_id !== ticket.fields.public_id ||
            typeof asset.secure_url !== "string" ||
            !asset.secure_url.startsWith("https://res.cloudinary.com/")
          ) {
            setStatus(
              "ID atau URL hasil upload tidak cocok. Cek Media Library sebelum mencoba lagi.",
            );
            return;
          }
          input.dataset.uploaded = asset.secure_url;
        }
        hidden.value = input.dataset.uploaded!;
        const title = form.elements.namedItem(
          "title",
        ) as HTMLInputElement | null;
        if (
          (slot === "imageUrl" || slot === "pdfUrl") &&
          title &&
          !title.value.trim()
        )
          title.value = file.name.replace(/\.[^.]+$/, "").slice(0, 180);
      }
      setStatus("");
      ready.current = true;
      form.inert = false;
      stage = "mengirim formulir";
      form.requestSubmit();
    } catch (error) {
      ready.current = false;
      setStatus(
        error instanceof Error && error.name === "TimeoutError"
          ? "Upload melewati 3 menit. Periksa Media Library."
          : "Gagal saat " + stage + ".",
      );
    } finally {
      form.inert = false;
      setBusy(false);
    }
  }
  return (
    <form action={action} onSubmit={submit} aria-busy={busy || undefined}>
      {children}
      {status && (
        <div className={m.status} role="status">
          {status}
        </div>
      )}
    </form>
  );
}
