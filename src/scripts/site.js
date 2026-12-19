/* Vistnex interaction engine: particle network, scroll reveal, counters, tilt, cursor glow, nav */
/* ==========================================
   VISTNEX INTERACTION ENGINE
========================================== */

      const introScreen = document.getElementById("introScreen");

      if (introScreen) {
        window.setTimeout(() => {
          introScreen.remove();
        }, 3700);
      }

      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      /* ==========================================
   AI PARTICLE NETWORK + DATA PULSES
========================================== */

      (() => {
        const canvas = document.getElementById("aiParticleNetwork");

        if (!canvas) return;

        const hero = canvas.closest(".hero");
        const ctx = canvas.getContext("2d");

        if (!ctx || reducedMotion) return;

        let width = 0;
        let height = 0;
        let particles = [];
        let pulses = [];
        let animationFrame;
        let lastFrame = 0;

        const mouse = { x: null, y: null, radius: 160 };

        const settings = {
          desktop: 85,
          mobile: 38,
          connectionDistance: 135,
          speed: 0.35,
          particleSize: 1.7,
        };

        function resizeCanvas() {
          const rect = hero.getBoundingClientRect();
          const dpr = Math.min(window.devicePixelRatio || 1, 2);

          width = rect.width;
          height = rect.height;

          canvas.width = Math.round(width * dpr);
          canvas.height = Math.round(height * dpr);

          canvas.style.width = width + "px";
          canvas.style.height = height + "px";

          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

          createParticles();
        }

        function createParticles() {
          const count = width < 600 ? settings.mobile : settings.desktop;

          particles = [];
          pulses = [];

          for (let i = 0; i < count; i++) {
            particles.push({
              x: Math.random() * width,
              y: Math.random() * height,
              vx: (Math.random() - 0.5) * settings.speed,
              vy: (Math.random() - 0.5) * settings.speed,
              size: Math.random() * settings.particleSize + 0.6,
              alpha: Math.random() * 0.5 + 0.25,
              pulse: Math.random() * Math.PI * 2,
            });
          }
        }

        /* Light signals travelling between nearby nodes */
        function spawnPulses() {
          if (pulses.length > 6 || Math.random() > 0.05) return;

          const a = particles[(Math.random() * particles.length) | 0];
          const b = particles[(Math.random() * particles.length) | 0];

          if (!a || !b || a === b) return;

          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < settings.connectionDistance && dist > 20) {
            pulses.push({ a, b, t: 0, speed: 0.02 + Math.random() * 0.02 });
          }
        }

        function drawPulses() {
          pulses = pulses.filter((pulse) => {
            pulse.t += pulse.speed;

            if (pulse.t >= 1) return false;

            const x =
              pulse.a.x + (pulse.b.x - pulse.a.x) * pulse.t;
            const y =
              pulse.a.y + (pulse.b.y - pulse.a.y) * pulse.t;

            ctx.beginPath();
            ctx.arc(x, y, 1.8, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(120, 240, 255, 0.9)";
            ctx.shadowBlur = 12;
            ctx.shadowColor = "#42e4f2";
            ctx.fill();
            ctx.shadowBlur = 0;

            return true;
          });
        }

        function drawParticle(particle, time) {
          const glow = 0.7 + Math.sin(time * 0.0015 + particle.pulse) * 0.3;

          ctx.beginPath();
          ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(66, 228, 242, ${particle.alpha * glow})`;
          ctx.shadowBlur = 10;
          ctx.shadowColor = "#42e4f2";
          ctx.fill();
          ctx.shadowBlur = 0;
        }

        function drawConnections() {
          const distance = settings.connectionDistance;

          for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
              const a = particles[i];
              const b = particles[j];
              const dx = a.x - b.x;
              const dy = a.y - b.y;
              const dist = Math.sqrt(dx * dx + dy * dy);

              if (dist < distance) {
                const opacity = (1 - dist / distance) * 0.3;

                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);
                ctx.strokeStyle = `rgba(55, 174, 232, ${opacity})`;
                ctx.lineWidth = 0.7;
                ctx.stroke();
              }
            }
          }
        }

        function updateParticles() {
          particles.forEach((particle) => {
            particle.x += particle.vx;
            particle.y += particle.vy;

            if (particle.x < 0 || particle.x > width) particle.vx *= -1;
            if (particle.y < 0 || particle.y > height) particle.vy *= -1;

            if (mouse.x !== null && mouse.y !== null) {
              const dx = particle.x - mouse.x;
              const dy = particle.y - mouse.y;
              const dist = Math.sqrt(dx * dx + dy * dy);

              if (dist < mouse.radius && dist > 0) {
                const force = (mouse.radius - dist) / mouse.radius;

                particle.x += (dx / dist) * force * 0.7;
                particle.y += (dy / dist) * force * 0.7;
              }
            }
          });
        }

        function animate(time = 0) {
          animationFrame = requestAnimationFrame(animate);

          if (time - lastFrame < 33) return;

          lastFrame = time;

          ctx.clearRect(0, 0, width, height);

          updateParticles();
          spawnPulses();
          drawConnections();
          drawPulses();

          particles.forEach((particle) => {
            drawParticle(particle, time);
          });
        }

        hero.addEventListener("pointermove", (event) => {
          const rect = canvas.getBoundingClientRect();

          mouse.x = event.clientX - rect.left;
          mouse.y = event.clientY - rect.top;
        });

        hero.addEventListener("pointerleave", () => {
          mouse.x = null;
          mouse.y = null;
        });

        document.addEventListener("visibilitychange", () => {
          if (document.hidden) {
            cancelAnimationFrame(animationFrame);
          } else {
            lastFrame = 0;
            animationFrame = requestAnimationFrame(animate);
          }
        });

        const resizeObserver = new ResizeObserver(resizeCanvas);

        resizeObserver.observe(hero);

        resizeCanvas();
        animationFrame = requestAnimationFrame(animate);
      })();

      /* ==========================================
   SCROLL REVEAL
========================================== */

      (() => {
        const items = document.querySelectorAll(".reveal");

        if (reducedMotion) {
          items.forEach((item) => item.classList.add("visible"));

          return;
        }

        const observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                observer.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.12 },
        );

        items.forEach((item, index) => {
          item.style.transitionDelay = `${(index % 6) * 0.07}s`;
          observer.observe(item);
        });
      })();

      /* ==========================================
   ANIMATED STAT COUNTERS
========================================== */

      (() => {
        const counters = document.querySelectorAll(".counter");

        if (!counters.length) return;

        const observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (!entry.isIntersecting) return;

              const element = entry.target;
              const target = +element.dataset.target;
              const duration = 1600;
              const start = performance.now();

              observer.unobserve(element);

              if (reducedMotion) {
                element.textContent = target;

                return;
              }

              const tick = (now) => {
                const progress = Math.min((now - start) / duration, 1);
                const eased = 1 - Math.pow(1 - progress, 3);

                element.textContent = Math.round(target * eased);

                if (progress < 1) requestAnimationFrame(tick);
              };

              requestAnimationFrame(tick);
            });
          },
          { threshold: 0.4 },
        );

        counters.forEach((counter) => observer.observe(counter));
      })();

      /* ==========================================
   3D TILT CARDS
========================================== */

      (() => {
        if (reducedMotion) return;

        document.querySelectorAll(".tilt-card").forEach((card) => {
          card.addEventListener("pointermove", (event) => {
            const rect = card.getBoundingClientRect();
            const x = event.clientX - rect.left;
            const y = event.clientY - rect.top;
            const rotateY = (x / rect.width - 0.5) * 8;
            const rotateX = (0.5 - y / rect.height) * 8;

            card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-5px)`;
          });

          card.addEventListener("pointerleave", () => {
            card.style.transform = "";
          });
        });
      })();

      /* ==========================================
   CURSOR GLOW
========================================== */

      (() => {
        if (reducedMotion || window.matchMedia("(pointer: coarse)").matches)
          return;

        const glow = document.getElementById("cursorGlow");

        if (!glow) return;

        window.addEventListener("pointermove", (event) => {
          glow.style.transform = `translate(${event.clientX - 190}px, ${event.clientY - 190}px)`;
          glow.style.opacity = "1";
        });
      })();

      /* ==========================================
   HEADER STATE + ACTIVE NAV LINK
========================================== */

      (() => {
        const header = document.getElementById("siteHeader");
        const links = document.querySelectorAll(".nav a");
        const sections = document.querySelectorAll("main section[id]");

        window.addEventListener("scroll", () => {
          header.classList.toggle("scrolled", window.scrollY > 40);

          let current = "home";

          sections.forEach((section) => {
            if (window.scrollY >= section.offsetTop - 140) {
              current = section.id;
            }
          });

          links.forEach((link) => {
            link.classList.toggle(
              "active",
              link.getAttribute("href") === `#${current}`,
            );
          });
        });
      })();

      /* ==========================================
   MOBILE MENU
========================================== */

      (() => {
        const toggle = document.getElementById("mobileToggle");
        const nav = document.getElementById("mainNav");

        if (!toggle || !nav) return;

        toggle.addEventListener("click", () => {
          const open = nav.classList.toggle("open");

          toggle.classList.toggle("active", open);
        });

        nav.querySelectorAll("a").forEach((link) => {
          link.addEventListener("click", () => {
            nav.classList.remove("open");
            toggle.classList.remove("active");
          });
        });
      })();
