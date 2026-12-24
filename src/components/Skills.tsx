import { db } from "@/server/db";
import { skillIcons, categories } from "@/server/skillIcons";
import { CodeXml } from "lucide-react";
import styles from "./Skills.module.css";
export default async function Skills() {
  const skills = await db.skill.findMany({
    where: { published: true },
    orderBy: [{ position: "asc" }, { id: "asc" }],
  });
  if (!skills.length) return null;
  return (
    <section
      id="skills"
      className={styles.skills}
      aria-labelledby="skills-title"
    >
      <small>Tools I work with</small>
      <h2 id="skills-title">
        Skills &amp; Technologies<span>.</span>
      </h2>
      {Object.entries(categories).map(([key, label]) => {
        const group = skills.filter((skill) => skill.category === key);
        if (!group.length) return null;
        return (
          <div key={key} className={styles.group}>
            <h3>{label}</h3>
            <ul role="list">
              {group.map((skill) => {
                const Icon = skillIcons.get(skill.icon) ?? CodeXml;
                return (
                  <li key={skill.id}>
                    <Icon size={17} aria-hidden="true" />
                    {skill.name}
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </section>
  );
}
