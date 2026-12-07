import Experience from '@/components/Experience';
import Nav from '@/components/Nav';
import Hero from '@/components/sections/Hero';
import Method from '@/components/sections/Method';
import Stage from '@/components/sections/Stage';
import Contact from '@/components/sections/Contact';
import Footer from '@/components/sections/Footer';

export default function Page() {
  return (
    <>
      <Experience />
      <Nav />
      <main id="main">
        <Hero />
        {/* Faixa escura 1: o fundo é desenhado pelo WebGL a partir do retângulo deste wrapper */}
        <div className="band band--dark" id="band1">
          <Method />
        </div>
        <Stage />
        {/* Faixa escura 2 */}
        <div className="band band--dark" id="band2">
          <Contact />
          <Footer />
        </div>
      </main>
    </>
  );
}
