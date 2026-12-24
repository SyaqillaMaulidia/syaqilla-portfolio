import type { Experience } from "@prisma/client";
import { db } from "@/server/db";
import { saveExperience, removeExperience } from "./experienceActions";
import s from "./admin.module.css";
function Editor({ item }: { item?: Experience }) {
  return (
    <form action={saveExperience}>
      {item && <input type="hidden" name="id" value={item.id} />}
      <label>
        Posisi atau jabatan
        <input
          name="role"
          required
          maxLength={160}
          defaultValue={item?.role}
          placeholder="Frontend Developer"
        />
      </label>
      <label>
        Perusahaan atau organisasi
        <input
          name="organization"
          required
          maxLength={160}
          defaultValue={item?.organization}
        />
      </label>
      <label className={s.full}>
        Jenis pengalaman
        <input
          name="kind"
          list="experience-kinds"
          required
          maxLength={160}
          defaultValue={item?.kind}
          placeholder="Pilih atau ketik sendiri"
        />
      </label>
      <label>
        Mulai
        <input name="start" type="month" required defaultValue={item?.start} />
      </label>
      <label>
        Selesai (kosongkan jika masih aktif)
        <input name="end" type="month" defaultValue={item?.end ?? ""} />
      </label>
      <label className={s.full}>
        Kontribusi (opsional)
        <textarea
          rows={4}
          maxLength={5000}
          name="description"
          defaultValue={item?.description}
          placeholder="Ceritakan tugasmu dan hasilnya."
        />
      </label>
      <label className={s.check}>
        <input
          type="checkbox"
          name="published"
          defaultChecked={item?.published ?? false}
        />
        Tampilkan di portofolio
      </label>
      <button>Simpan pengalaman</button>
    </form>
  );
}
export default async function ExperiencePanel() {
  const items = await db.experience.findMany({
    orderBy: [{ start: "desc" }, { id: "desc" }],
  });
  return (
    <>
      <p>
        Urutan mengikuti bulan mulai terbaru. Bulan selesai harus sama atau
        sesudah bulan mulai.
      </p>
      <datalist id="experience-kinds">
        {[
          "Magang",
          "Organisasi",
          "Kepanitiaan",
          "Relawan",
          "Freelance",
          "Paruh waktu",
          "Penuh waktu",
        ].map((k) => (
          <option key={k} value={k} />
        ))}
      </datalist>
      <details className={s.new}>
        <summary>Tambah pengalaman</summary>
        <Editor />
      </details>
      {items.map((item) => (
        <details key={item.id}>
          <summary>
            {item.role} · {item.organization}{" "}
            <small>{item.published ? "Tampil" : "Draf"}</small>
          </summary>
          <Editor item={item} />
          <form className={s.delete} action={removeExperience}>
            <input type="hidden" name="id" value={item.id} />
            <label className={s.check}>
              <input type="checkbox" name="confirm" required />
              Hapus permanen
            </label>
            <button>Hapus pengalaman</button>
          </form>
        </details>
      ))}
    </>
  );
}
