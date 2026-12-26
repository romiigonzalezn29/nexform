import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, SplitText);

export function initKineticScrollEffects() {
  const splitInstances = [];

  const ctx = gsap.context(() => {
    // Scroll-pinned typography: the central word scales while the outer lines split apart.
    gsap.utils.toArray('[data-kinetic-scale]').forEach((section) => {
      const stage = section.querySelector('.kinetic-stage, .contact-kinetic-stage');
      const top = section.querySelector('[data-ks-top]');
      const middle = section.querySelector('[data-ks-middle]');
      const bottom = section.querySelector('[data-ks-bottom]');
      if (!stage || !middle) return;

      gsap.set([top, bottom].filter(Boolean), { willChange: 'transform' });
      gsap.set(middle, { scale: 0.72, transformOrigin: '50% 50%', willChange: 'transform' });

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: stage,
          start: 'top top',
          end: () => `+=${Math.max(window.innerHeight * 1.35, 900)}`,
          scrub: 0.8,
          invalidateOnRefresh: true,
        },
      });

      timeline
        .to(middle, { scale: 1.12, ease: 'none', duration: 1 }, 0)
        .to(top, { yPercent: -95, xPercent: -3, ease: 'none', duration: 1 }, 0)
        .to(bottom, { yPercent: 105, xPercent: 3, ease: 'none', duration: 1 }, 0);
    });

    // Word-by-word reveal controlled by scroll position.
    gsap.utils.toArray('[data-scrub-reveal]').forEach((element) => {
      const type = element.dataset.split === 'chars' ? 'chars' : 'words';
      const instance = SplitText.create(element, {
        type,
        wordsClass: 'kinetic-word',
        charsClass: 'kinetic-char',
        autoSplit: true,
        onSplit(self) {
          return gsap.from(self[type], {
            opacity: 0.12,
            yPercent: 85,
            rotateX: -35,
            transformOrigin: '50% 100%',
            stagger: type === 'chars' ? 0.012 : 0.075,
            ease: 'none',
            scrollTrigger: {
              trigger: element,
              start: 'top 82%',
              end: 'top 32%',
              scrub: 0.7,
              invalidateOnRefresh: true,
            },
          });
        },
      });
      splitInstances.push(instance);
    });

    // Alternating line drift for supporting copy.
    gsap.utils.toArray('[data-row-split]').forEach((container) => {
      const rows = container.querySelectorAll('[data-split-row]');
      if (!rows.length) return;
      gsap.fromTo(rows,
        { y: (index) => (index % 2 === 0 ? 22 : -22), opacity: 0.45 },
        {
          y: (index) => (index % 2 === 0 ? -18 : 18),
          opacity: 1,
          stagger: 0.08,
          ease: 'none',
          scrollTrigger: {
            trigger: container,
            start: 'top 88%',
            end: 'bottom 35%',
            scrub: 0.7,
            invalidateOnRefresh: true,
          },
        }
      );
    });
  });

  let disposed = false;
  const refresh = () => { if (!disposed) ScrollTrigger.refresh(); };
  if (document.fonts?.ready) document.fonts.ready.then(refresh);

  return () => {
    disposed = true;
    splitInstances.forEach((instance) => instance.revert());
    ctx.revert();
  };
}
