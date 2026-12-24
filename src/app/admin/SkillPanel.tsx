import { db } from "@/server/db";
import { skillIcons } from "@/server/skillIcons";
import type { Skill } from "@prisma/client";
import { CodeXml } from "lucide-react";
import { saveSkill, deleteSkill } from "./actions";
import s from "./admin.module.css";

function SkillForm({ skill }: { skill?: Skill }) {
  return (
    <form action={saveSkill}>
      {skill && <input type="hidden" name="id" value={skill.id} />}
      <label>
        Nama skill
        <input
          name="name"
          required
          maxLength={60}
          defaultValue={skill?.name}
          placeholder="Contoh: Flutter"
        />
      </label>
      <label>
        Ikon
        <input
          name="icon"
          list="skill-icons"
          required
          autoComplete="off"
          defaultValue={skill?.icon}
          placeholder="Ketik flutter, dart, nextdotjs…"
        />
      </label>
      <label>
        Urutan
        <input
          name="position"
          required
          type="number"
          min={0}
          max={99999}
          defaultValue={skill?.position ?? 0}
        />
      </label>
      <label className={s.check}>
        <input
          name="published"
          type="checkbox"
          defaultChecked={skill?.published ?? true}
        />
        Tampilkan di portofolio
      </label>
      <button>{skill ? "Simpan perubahan" : "Simpan skill"}</button>
    </form>
  );
}
export default async function SkillPanel({ message }: { message?: string }) {
  const skills = await db.skill.findMany({
    orderBy: [{ position: "asc" }, { id: "asc" }],
  });
  return (
    <>
      <p>
        {skills.filter((item) => item.published).length} tampil dari{" "}
        {skills.length} skill. Angka terkecil tampil lebih dulu. Klik nama skill
        untuk mengedit.
      </p>
      {message === "skillError" && (
        <p role="alert">
          Pilih ikon yang tersedia dari daftar dan periksa nama serta urutan.
        </p>
      )}
      {message === "duplicate" && (
        <p role="alert">Nama skill sudah ada. Edit entri yang tersedia.</p>
      )}
      <datalist id="skill-icons">
        {Array.from(skillIcons.keys())
          .sort()
          .map((key) => (
            <option key={key} value={key} />
          ))}
      </datalist>
      <details className={s.new}>
        <summary>Tambah skill</summary>
        <SkillForm />
      </details>
      {skills.map((skill) => {
        const Icon = skillIcons.get(skill.icon) ?? CodeXml;
        return (
          <details key={skill.id}>
            <summary>
              <Icon size={23} aria-hidden="true" /> {skill.name}{" "}
              <small>
                {skill.position} ·{" "}
                {skill.published ? "Tampil" : "Disembunyikan"}
              </small>
            </summary>
            <SkillForm skill={skill} />
            <form className={s.delete} action={deleteSkill}>
              <input name="id" type="hidden" value={skill.id} />
              <label className={s.check}>
                <input type="checkbox" required name="confirm" />
                Hapus permanen
              </label>
              <button>Hapus skill</button>
            </form>
          </details>
        );
      })}
    </>
  );
}
