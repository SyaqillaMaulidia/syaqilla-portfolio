import hero from "./hero.module.css";
import Navbar from "./Navbar";
import Hero from "./Hero";
import About from "./About";
import Experience from "./Experience";
import Skills from "@/components/Skills";
import Projects from "./Projects";
import Research from "./Research";
import Certifications from "./Certifications";
import Footer from "./Footer";
export const dynamic = "force-dynamic";
export const metadata = { title: "Syaqilla Maulidia | Portfolio" };

export default function Home() {
  return (
    <main className={hero.site} id="home">
      <Navbar />
      <Hero />
      <About />
      <Skills />
      <Experience />
      <Projects />
      <Research />
      <Certifications />
      <Footer />
    </main>
  );
}
