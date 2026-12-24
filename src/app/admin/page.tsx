import { MediaForm, Drop } from "./Media";
import ExperiencePanel from "./ExperiencePanel";
import { BriefcaseBusiness } from "lucide-react";
import SkillPanel from "./SkillPanel";
import { Blocks } from "lucide-react";
import {
  LayoutDashboard,
  UserRound,
  FolderKanban,
  BookOpen,
  Award,
  ArrowUpRight,
  Plus,
  Asterisk,
  LogOut,
} from "lucide-react";
import { auth } from "@/auth";
import { db } from "@/server/db";
import type { Entry } from "@prisma/client";
import { login, logout, saveEntry, saveProfile, remove } from "./actions";
import s from "./admin.module.css";

export const metadata = {
  title: "Studio | Syaqilla",
  robots: { index: false, follow: false },
};
const categories = {
  PROJECT: "Proyek",
  RESEARCH: "Riset",
  CERTIFICATE: "Sertifikat",
};
function Editor({
  item,
  category,
}: {
  item?: Entry;
  category: Entry["category"];
}) {
  const project = category === "PROJECT",
    cert = category === "CERTIFICATE",
    research = category === "RESEARCH";
  return (
    <MediaForm action={saveEntry}>
      {item && <input type="hidden" name="id" value={item.id} />}
      <input type="hidden" name="category" value={category} />
      {!research && (
        <Drop
          slot="imageUrl"
          title={cert ? "Foto sertifikat" : "Foto proyek"}
          value={item?.imageUrl}
          required={project}
        />
      )}
      <Drop
        slot="pdfUrl"
        title={
          cert
            ? "PDF sertifikat (foto atau PDF wajib)"
            : research
              ? "PDF paper (PDF atau link wajib)"
              : "PDF proyek (opsional)"
        }
        value={item?.pdfUrl}
      />
      {project && (
        <Drop
          slot="videoUrl"
          title="Video demo (opsional)"
          value={item?.videoUrl}
        />
      )}
      <label>
        {cert
          ? "Nama sertifikat (otomatis dari nama file)"
          : research
            ? "Judul riset"
            : "Judul proyek"}
        <input
          name="title"
          defaultValue={item?.title}
          required={!cert}
          maxLength={180}
        />
      </label>
      {project && (
        <label>
          Teknologi (opsional)
          <input
            name="label"
            maxLength={180}
            defaultValue={item?.label ?? ""}
          />
        </label>
      )}
      {!cert && (
        <label className={s.full}>
          Penjelasan
          <textarea
            name="description"
            required
            rows={4}
            maxLength={10000}
            defaultValue={item?.description}
          />
        </label>
      )}
      {!cert && (
        <label>
          {research
            ? "Link paper (opsional jika ada PDF)"
            : "Link proyek (opsional)"}
          <input
            type="url"
            pattern="https://.*"
            name="link"
            defaultValue={item?.link ?? ""}
            placeholder="https://…"
          />
        </label>
      )}
      {cert && <input type="hidden" name="link" value={item?.link ?? ""} />}
      {research && (
        <label>
          Peran dalam penelitian (opsional)
          <input
            name="label"
            list={"roles-" + (item?.id ?? "new")}
            maxLength={180}
            placeholder="Pilih atau ketik peranmu"
            defaultValue={item?.label ?? ""}
          />
          <datalist id={"roles-" + (item?.id ?? "new")}>
            {[
              "Peneliti Utama",
              "Peneliti Pendamping",
              "Anggota Tim Peneliti",
              "Asisten Peneliti",
              "Peneliti Mandiri",
            ].map((role) => (
              <option key={role} value={role} />
            ))}
          </datalist>
        </label>
      )}
      {cert && <input type="hidden" name="label" value={item?.label ?? ""} />}
      {cert && (
        <input
          type="hidden"
          name="description"
          value={item?.description ?? ""}
        />
      )}
      <label>
        Urutan
        <input
          type="number"
          min={0}
          max={99999}
          name="position"
          defaultValue={item?.position ?? 0}
          required
        />
      </label>
      <label className={s.check}>
        <input
          type="checkbox"
          name="published"
          defaultChecked={item?.published}
        />
        Tampilkan di portofolio
      </label>
      <button>Simpan konten</button>
    </MediaForm>
  );
}
export default async function Admin({
  searchParams,
}: {
  searchParams: Promise<{ msg?: string; tab?: string; add?: string }>;
}) {
  const { msg, tab, add } = await searchParams;
  const session = await auth();
  const email = session?.user?.email;
  if (!email)
    return (
      <main className={s.root}>
        <div className={s.login}>
          <strong>✳ Syaqilla.</strong>
          <h1>Masuk ke Studio</h1>
          {msg === "login" && (
            <p role="alert">
              Login gagal. Periksa email dan password. Setelah 10 percobaan,
              tunggu 10 menit.
            </p>
          )}
          <form action={login}>
            <label>
              Email admin
              <input
                type="email"
                name="email"
                required
                autoComplete="username"
              />
            </label>
            <label>
              Password
              <input
                type="password"
                name="password"
                required
                autoComplete="current-password"
              />
            </label>
            <button>Masuk →</button>
          </form>
        </div>
      </main>
    );
  const admin = await db.portfolioAdmin.findUnique({
    where: { id: 1 },
    select: { email: true },
  });
  if (admin?.email !== email)
    return (
      <main>
        <form action={logout}>
          <button>Keluar dari sesi lama</button>
        </form>
      </main>
    );
  const [profile, entries] = await Promise.all([
    db.profile.findUnique({ where: { id: 1 } }),
    db.entry.findMany({ orderBy: [{ position: "asc" }, { id: "desc" }] }),
  ]);

  const menus = [
    ["home", "Ringkasan", LayoutDashboard],
    ["profile", "Profil & CV", UserRound],
    ["skills", "Skills", Blocks],
    ["experience", "Pengalaman", BriefcaseBusiness],
    ["PROJECT", "Proyek", FolderKanban],
    ["RESEARCH", "Riset", BookOpen],
    ["CERTIFICATE", "Sertifikat", Award],
  ] as const;
  const [current, title] = menus.find(([key]) => key === tab) ?? menus[0];
  const filtered = entries.filter((e) => e.category === current);
  const published = entries.filter((e) => e.published).length;
  return (
    <div className={s.root} lang="id">
      <div className={s.shell}>
        <aside>
          <strong>
            <Asterisk size={32} strokeWidth={4} /> Syaqilla.
          </strong>
          <nav aria-label="Menu admin">
            {menus.map(([key, label, Icon]) => (
              <a
                key={key}
                href={"/admin?tab=" + key}
                aria-current={current === key ? "page" : undefined}
              >
                <Icon size={18} />
                {label}
              </a>
            ))}
          </nav>
          <div className={s.links}>
            <a href="/" target="_blank" rel="noreferrer">
              Lihat situs <ArrowUpRight size={17} />
            </a>
            <form action={logout}>
              <button>
                <LogOut size={17} /> Keluar
              </button>
            </form>
          </div>
        </aside>
        <main className={s.wrap}>
          <div className={s.top}>
            Studio portofolio <b> / </b> {title}
          </div>
          <h1>
            {title}
            <span>.</span>
          </h1>
          {process.env.PORTFOLIO_DB !== "true" && (
            <p role="alert">
              Aktifkan PORTFOLIO_DB=true untuk menampilkan perubahan di situs.
            </p>
          )}
          {msg === "cleanup" && (
            <p role="alert">
              Perubahan tersimpan. Sebagian file lama belum bisa dihapus.
              Periksa Media Library Cloudinary.
            </p>
          )}
          {msg === "stale" && (
            <p role="alert">
              File sudah berubah di sesi lain. Muat ulang halaman sebelum
              mengedit lagi.
            </p>
          )}
          {msg === "saved" && <p role="status">Perubahan tersimpan.</p>}
          {msg === "invalid" && (
            <p role="alert">
              Perubahan belum tersimpan. Periksa kolom wajib, email dan tautan
              HTTPS.
            </p>
          )}
          {current === "home" ? (
            <>
              <p>
                {published} terbit · {entries.length - published} draf
              </p>
              <div className={s.banner}>
                <div>
                  <h2>Profil & CV</h2>
                  <p>
                    {profile?.cvUrl
                      ? "Tautan CV tersimpan."
                      : "Tambahkan CV untuk menampilkan tombol View CV di About."}
                  </p>
                </div>
                <a href="/admin?tab=profile">
                  Edit profil <ArrowUpRight size={18} />
                </a>
              </div>
              <h2>Kelola konten</h2>
              <div className={s.tiles}>
                {menus.slice(4).map(([key, label, Icon]) => (
                  <div key={key}>
                    <Icon size={24} />
                    <h3>{label}</h3>
                    <a href={"/admin?tab=" + key}>
                      {entries.filter((e) => e.category === key).length} entri{" "}
                      <ArrowUpRight size={16} />
                    </a>
                    <a href={"/admin?tab=" + key + "&add=1"}>
                      <Plus size={16} />
                      Tambah {label.toLowerCase()}
                    </a>
                  </div>
                ))}
              </div>
            </>
          ) : current === "experience" ? (
            <ExperiencePanel />
          ) : current === "skills" ? (
            <SkillPanel message={msg} />
          ) : current === "profile" ? (
            <div className={s.panel}>
              <MediaForm
                key={JSON.stringify([profile?.photoUrl, profile?.cvUrl])}
                action={saveProfile}
              >
                {(
                  [
                    ["name", "Nama"],
                    ["role", "Peran"],
                    ["email", "Email publik"],

                    ["githubUrl", "GitHub"],
                    ["linkedinUrl", "LinkedIn"],
                  ] as const
                ).map(([key, label]) => (
                  <label key={key}>
                    {label}
                    <input
                      type={key === "email" ? "email" : "text"}
                      name={key}
                      defaultValue={profile?.[key] ?? ""}
                      required={key === "name" || key === "role"}
                      maxLength={key === "name" || key === "role" ? 180 : 2048}
                    />
                  </label>
                ))}
                <Drop
                  slot="photoUrl"
                  title="Foto profil (PNG transparan)"
                  value={profile?.photoUrl}
                />
                <Drop slot="cvUrl" title="CV (PDF)" value={profile?.cvUrl} />
                <label className={s.full}>
                  Bio
                  <textarea
                    name="bio"
                    rows={4}
                    defaultValue={profile?.bio}
                    required
                    maxLength={10000}
                  />
                </label>
                <button>Simpan profil</button>
              </MediaForm>
            </div>
          ) : (
            <>
              <p>
                Pilih judul untuk mengedit. Centang “Tampilkan di portofolio”
                agar konten terbit.
              </p>
              <details
                key={current + String(add)}
                className={s.new}
                open={add === "1"}
              >
                <summary>Tambah {title.toLowerCase()}</summary>
                <Editor category={current} />
              </details>
              <h2>
                Daftar {title.toLowerCase()} ({filtered.length})
              </h2>
              {!filtered.length && <p>Belum ada konten di kategori ini.</p>}
              {filtered.map((item) => (
                <details key={item.id}>
                  <summary>
                    <small>
                      {categories[item.category]} ·{" "}
                      {item.published ? "Terbit" : "Draf"}
                    </small>
                    {item.title}
                  </summary>
                  <Editor
                    key={JSON.stringify([
                      item.imageUrl,
                      item.videoUrl,
                      item.pdfUrl,
                    ])}
                    category={item.category}
                    item={item}
                  />
                  <form className={s.delete} action={remove}>
                    <input type="hidden" name="id" value={item.id} />
                    <label className={s.check}>
                      <input type="checkbox" name="confirm" required />
                      Saya yakin ingin menghapus permanen
                    </label>
                    <button>Hapus</button>
                  </form>
                </details>
              ))}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
