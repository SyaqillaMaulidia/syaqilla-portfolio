import { getPortfolio, sections, safeUrl } from "./data";
import Slider from "./Slider";

export default async function Showcase({
  type,
}: {
  type: "PROJECT" | "RESEARCH";
}) {
  const { entries } = await getPortfolio();
  const items = entries
    .filter((e) => e.category === type)
    .map((e) => ({
      id: e.id,
      title: e.title,
      description: e.description,
      label: e.label,
      image: type === "PROJECT" ? safeUrl(e.imageUrl) : undefined,
      video: type === "PROJECT" ? safeUrl(e.videoUrl) : undefined,
      link: safeUrl(e.link),
      pdf: safeUrl(e.pdfUrl),
    }));
  if (!items.length) return null;
  return (
    <Slider {...sections[type]} research={type === "RESEARCH"} items={items} />
  );
}
