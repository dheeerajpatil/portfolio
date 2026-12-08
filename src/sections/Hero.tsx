import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { profile } from '../data/site';
import { projects } from '../data/projects';
import { experience } from '../data/site';
import { Icon } from '../components/Icon';
import { asset } from '../lib/utils';

function useIndiaTime() {
  const fmt = () => new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' });
  const [t, setT] = useState(fmt);
  useEffect(() => {
    const id = setInterval(() => setT(fmt()), 30_000);
    return () => clearInterval(id);
  }, []);
  return t;
}

export function Hero() {
  const time = useIndiaTime();
  const [role, setRole] = useState(0);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => setRole((r) => (r + 1) % profile.titles.length), 2600);
    return () => clearInterval(id);
  }, []);

  return (
    <section id="home" className="hero" aria-labelledby="hero-title">
      <div className="container">
        <div className="hero__top mono">
          <span><span className="dot" aria-hidden="true" /> {profile.availability}</span>
          <span className="hero__clock">Yamuna Nagar, IN · {time} IST</span>
        </div>

        <h1 id="hero-title" className="hero__title serif">
          <span className="hero__line">Websites that are</span>
          <span className="hero__line"><em>designed</em> with care</span>
          <span className="hero__line">&amp; <span className="hero__underline">built</span> to last.</span>
        </h1>

        <div className="hero__grid">
          <div className="hero__intro">
            <p className="hero__name">
              I’m <strong>{profile.name}</strong>, a{' '}
              <span className="hero__role" aria-live="polite">
                <span key={role} className="hero__role-word">{profile.titles[role]}</span>
              </span>
            </p>
            <p className="hero__lead">
              For over ten years I’ve been turning ideas and Figma files into responsive, fast and easy-to-manage
              websites with React, WordPress, Elementor and Webflow for businesses in India, the US and beyond.
            </p>
            <div className="hero__actions">
              <Link to="/#contact" className="btn btn--signal">Hire me <Icon name="arrow-up-right" size={16} /></Link>
              <Link to="/#work" className="btn btn--outline">View my work <Icon name="arrow-right" size={16} /></Link>
              {profile.resumePath && (
                <a href={asset(profile.resumePath)} className="btn btn--text" download>
                  <Icon name="download" size={16} /> Download résumé
                </a>
              )}
            </div>
          </div>

          <dl className="hero__facts">
            <div><dt className="mono">Experience</dt><dd className="serif">{profile.years}<small> yrs</small></dd></div>
            <div><dt className="mono">Selected projects</dt><dd className="serif">{String(projects.length).padStart(2, '0')}</dd></div>
            <div><dt className="mono">Companies &amp; agencies</dt><dd className="serif">{String(experience.length - 1).padStart(2, '0')}</dd></div>
          </dl>
        </div>
      </div>

      <div className="hero__ticker" aria-hidden="true">
        <div className="hero__ticker-track mono">
          {Array.from({ length: 2 }).map((_, k) => (
            <span key={k}>
              HTML5 ✦ CSS3 ✦ JavaScript ✦ React ✦ Tailwind CSS ✦ Bootstrap ✦ SCSS ✦ WordPress ✦ Elementor ✦ Webflow ✦ Squarespace ✦ Figma ✦ Photoshop ✦ Illustrator ✦&nbsp;
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
