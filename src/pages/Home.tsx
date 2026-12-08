import { useSeo } from '../lib/seo';
import { Hero } from '../sections/Hero';
import { About } from '../sections/About';
import { Experience } from '../sections/Experience';
import { Skills } from '../sections/Skills';
import { Work } from '../sections/Work';
import { Services } from '../sections/Services';
import { Process } from '../sections/Process';
import { Testimonials } from '../sections/Testimonials';
import { BlogTeaser } from '../sections/BlogTeaser';
import { Faq } from '../sections/Faq';
import { Contact } from '../sections/Contact';

export default function Home() {
  useSeo({ path: '/' });
  return (
    <>
      <Hero />
      <About />
      <Experience />
      <Skills />
      <Work />
      <Services />
      <Process />
      <Testimonials />
      <BlogTeaser />
      <Faq />
      <Contact />
    </>
  );
}
