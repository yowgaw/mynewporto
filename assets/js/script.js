/* ==========================================================
   Yoga Wardana — Portfolio behavior
   Runs as a classic IIFE (no build step / bundler needed) so it
   can be dropped straight onto GitHub Pages. Load with `defer`.
   ========================================================== */
(function () {
    "use strict";

            "use strict";

            window.scrollTo(0, 0);
            const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
            const isWideViewport = window.innerWidth > 992;

            const LINKS = {
                email: 'https://mail.google.com/mail/?view=cm&fs=1&to=s1yogaw@gmail.com',
                whatsapp: 'https://wa.me/6285155232145',
                github: 'https://github.com/yowgaw',
                cv: 'sc/cv_yoga.pdf'
            };

            function openLink(url) {
                window.open(url, '_blank', 'noopener,noreferrer');
            }

            function downloadCV() {
                const trigger = document.getElementById('cv-download-trigger');
                if (trigger) trigger.click();
            }

            window.handleImgError = function(imgEl, message) {
                if (!imgEl || imgEl.dataset.fallbackApplied) return;
                imgEl.dataset.fallbackApplied = 'true';
                console.warn(`[image] Failed to load: ${imgEl.getAttribute('src')}`);
                const fallback = document.createElement('div');
                fallback.className = `${imgEl.className} img-fallback`.trim();
                if (imgEl.id) fallback.id = imgEl.id;
                fallback.innerHTML = `<i class='bx bx-image-alt'></i><span>${message}</span>`;
                imgEl.replaceWith(fallback);
            };

            window.addEventListener('load', () => {
                const preloaderWait = prefersReducedMotion ? 300 : 2500;
                setTimeout(() => {
                    const preloader = document.getElementById('preloader');
                    if(preloader) {
                        preloader.style.opacity = '0';
                        setTimeout(() => {
                            preloader.style.display = 'none';
                            runDecrypt(); 
                        }, prefersReducedMotion ? 0 : 800);
                    }
                }, preloaderWait);
            });

            const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
            function runDecrypt() {
                document.querySelectorAll('.decrypt-text').forEach(el => {
                    const originalText = el.dataset.val;
                    if (prefersReducedMotion) {
                        el.innerText = originalText;
                        return;
                    }
                    let iterations = 0;
                    const interval = setInterval(() => {
                        el.innerText = originalText.split("").map((l, i) => {
                            if(l === " ") return " ";
                            if(i < iterations) return originalText[i];
                            return letters[Math.floor(Math.random() * letters.length)];
                        }).join("");
                        if(iterations >= originalText.length) clearInterval(interval);
                        iterations += 1/3;
                    }, 30);
                });
            }

            const cursorDot = document.getElementById('cursor-dot');
            const cursorRing = document.getElementById('cursor-ring');
            const cursorAura = document.getElementById('cursor-aura');
            const hero3D = document.getElementById('hero-3d');
            
            let mouseX = window.innerWidth / 2, mouseY = window.innerHeight / 2;
            let ringX = mouseX, ringY = mouseY;
            let auraX = mouseX, auraY = mouseY;

            if (isWideViewport && hasFinePointer && !prefersReducedMotion) {
                document.documentElement.classList.add('custom-cursor-active');
                
                window.addEventListener('mousemove', (e) => {
                    mouseX = e.clientX; mouseY = e.clientY;
                    
                    if (mouseX >= window.innerWidth - 15) {
                        cursorDot.style.opacity = '0';
                        cursorRing.style.opacity = '0';
                        cursorAura.style.opacity = '0';
                    } else {
                        cursorDot.style.opacity = '1';
                        cursorRing.style.opacity = '1';
                        cursorAura.style.opacity = '1';
                    }

                    cursorDot.style.left = `${mouseX}px`;
                    cursorDot.style.top = `${mouseY}px`;
                    
                    if(hero3D) {
                        let xAxis = (window.innerWidth / 2 - mouseX) / 25;
                        let yAxis = (window.innerHeight / 2 - mouseY) / 25;
                        hero3D.style.transform = `rotateY(${xAxis}deg) rotateX(${yAxis}deg)`;
                    }
                });

                function animateCursor() {
                    ringX += (mouseX - ringX) * 0.45;
                    ringY += (mouseY - ringY) * 0.45;
                    cursorRing.style.left = `${ringX}px`;
                    cursorRing.style.top = `${ringY}px`;

                    auraX += (mouseX - auraX) * 0.18;
                    auraY += (mouseY - auraY) * 0.18;
                    cursorAura.style.left = `${auraX}px`;
                    cursorAura.style.top = `${auraY}px`;
                    
                    requestAnimationFrame(animateCursor);
                }
                animateCursor();

                document.querySelectorAll('.interactable, a, button, .term-output a').forEach(el => {
                    el.addEventListener('mouseenter', () => document.body.classList.add('hovering'));
                    el.addEventListener('mouseleave', () => document.body.classList.remove('hovering'));
                });
            }

            const commands = [
                { title: 'Home', icon: 'bx-home', action: () => scrollToSec('home'), shortcut: 'Goto' },
                { title: 'Architecture / Skills', icon: 'bx-layer', action: () => scrollToSec('about'), shortcut: 'Goto' },
                { title: 'Deployed Systems', icon: 'bx-code-block', action: () => scrollToSec('systems'), shortcut: 'Goto' },
                { title: 'Terminal', icon: 'bx-terminal', action: () => { scrollToSec('terminal'); setTimeout(() => document.getElementById('term-in').focus(), 500); }, shortcut: 'Goto' },
                { title: 'Download CV', icon: 'bx-download', action: downloadCV, shortcut: 'Action' },
                { title: 'Email Me', icon: 'bx-envelope', action: () => openLink(LINKS.email), shortcut: 'Action' },
                { title: 'WhatsApp', icon: 'bxl-whatsapp', action: () => openLink(LINKS.whatsapp), shortcut: 'Action' },
                { title: 'GitHub', icon: 'bxl-github', action: () => openLink(LINKS.github), shortcut: 'Link' }
            ];

            const cmdOverlay = document.getElementById('cmd-overlay');
            const cmdPalette = document.getElementById('cmd-palette');
            const cmdInput = document.getElementById('cmd-input');
            const cmdResults = document.getElementById('cmd-results');
            const cmdForm = document.getElementById('cmd-form');
            let selectedCmdIndex = 0;

            // Single source of truth for "mark item N as selected + scroll it into
            // view". Used by mouse hover, keyboard arrows, and the initial render —
            // previously this same toggle/scrollIntoView logic was duplicated in all
            // three places (and one of those copies destroyed/rebuilt the whole list
            // on every hover, which is what broke tapping on mobile).
            function highlightSelectedItem(items) {
                items.forEach((item, idx) => {
                    item.classList.toggle('selected', idx === selectedCmdIndex);
                });
                const activeItem = items[selectedCmdIndex];
                if (activeItem) activeItem.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
            }

            function renderCommands(filter = '') {
                cmdResults.innerHTML = '';
                const filtered = commands.filter(c => c.title.toLowerCase().includes(filter.toLowerCase()) || c.shortcut.toLowerCase().includes(filter.toLowerCase()));
                
                if(filtered.length === 0) {
                    cmdResults.innerHTML = '<div style="padding:15px; color:#555;">No commands found.</div>';
                    return;
                }

                filtered.forEach((cmd, index) => {
                    const div = document.createElement('div');
                    div.className = 'cmd-item';
                    div.setAttribute('role', 'option');
                    div.innerHTML = `<i class='bx ${cmd.icon}'></i> <span>${cmd.title}</span> <span class="cmd-shortcut">${cmd.shortcut}</span>`;
                    
                    div.addEventListener('mouseenter', () => {
                        selectedCmdIndex = index;
                        highlightSelectedItem(cmdResults.querySelectorAll('.cmd-item'));
                    });
                    
                    div.addEventListener('click', () => {
                        closePalette();
                        cmd.action();
                    });
                    
                    cmdResults.appendChild(div);
                });

                highlightSelectedItem(cmdResults.querySelectorAll('.cmd-item'));
            }

            function openPalette() {
                cmdOverlay.classList.add('active');
                cmdPalette.classList.add('active');
                cmdInput.value = '';
                selectedCmdIndex = 0;
                renderCommands();
                setTimeout(() => cmdInput.focus(), 100);
            }
            
            window.openPalette = openPalette; 

            function closePalette() {
                cmdOverlay.classList.remove('active');
                cmdPalette.classList.remove('active');
                cmdInput.blur();
            }

            window.addEventListener('keydown', (e) => {
                if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                    e.preventDefault();
                    cmdPalette.classList.contains('active') ? closePalette() : openPalette();
                }
                if (e.key === 'Escape') closePalette();
            });

            cmdOverlay.addEventListener('click', closePalette);

            cmdInput.addEventListener('input', (e) => {
                selectedCmdIndex = 0;
                renderCommands(e.target.value);
            });

            cmdInput.addEventListener('keydown', (e) => {
                const currentItems = cmdResults.querySelectorAll('.cmd-item');
                if (currentItems.length === 0) return;

                if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    selectedCmdIndex = (selectedCmdIndex + 1) % currentItems.length;
                    highlightSelectedItem(currentItems);
                } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    selectedCmdIndex = (selectedCmdIndex - 1 + currentItems.length) % currentItems.length;
                    highlightSelectedItem(currentItems);
                }
            });

            cmdForm.addEventListener('submit', () => {
                const currentItems = cmdResults.querySelectorAll('.cmd-item');
                if(currentItems[selectedCmdIndex]) {
                    currentItems[selectedCmdIndex].click();
                }
            });

            document.querySelectorAll('.mag-btn').forEach(btn => {
                const span = btn.querySelector('span');
                if(!span) return;
                
                btn.addEventListener('mousemove', (e) => {
                    const rect = btn.getBoundingClientRect();
                    const x = e.clientX - rect.left - rect.width / 2;
                    const y = e.clientY - rect.top - rect.height / 2;
                    span.style.transform = `translate(${x * 0.4}px, ${y * 0.4}px)`;
                });
                btn.addEventListener('mouseleave', () => {
                    span.style.transform = `translate(0px, 0px)`;
                });
            });

            const canvas = document.getElementById('gl-canvas');
            if(isWideViewport && !prefersReducedMotion && canvas) {
                const ctx = canvas.getContext('2d');
                let particles = [];
                let canvasActive = false;
                let canvasAnimFrame;
                
                function initParticles() {
                    canvas.width = window.innerWidth; 
                    canvas.height = window.innerHeight;
                    particles = [];
                    for(let i=0; i<100; i++) {
                        particles.push({
                            x: Math.random() * canvas.width,
                            y: Math.random() * canvas.height,
                            size: Math.random() * 2,
                            vx: (Math.random() - 0.5) * 0.5,
                            vy: (Math.random() - 0.5) * 0.5
                        });
                    }
                }
                initParticles();

                let resizeTimeout;
                window.addEventListener('resize', () => {
                    clearTimeout(resizeTimeout);
                    resizeTimeout = setTimeout(() => {
                        if(window.innerWidth > 992) initParticles();
                    }, 250);
                });
                
                function animateCanvas() {
                    if (!canvasActive) return; 
                    ctx.clearRect(0, 0, canvas.width, canvas.height);
                    
                    for(let i=0; i<particles.length; i++) {
                        let p = particles[i];
                        p.x += p.vx; p.y += p.vy;
                        if(p.x < 0 || p.x > canvas.width) p.vx *= -1;
                        if(p.y < 0 || p.y > canvas.height) p.vy *= -1;
                        
                        ctx.fillStyle = 'rgba(0, 255, 204, 0.5)';
                        ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
                        
                        for(let j=i; j<particles.length; j++) {
                            let p2 = particles[j];
                            let dx = p.x - p2.x;
                            let dy = p.y - p2.y;
                            let dist = Math.sqrt(dx*dx + dy*dy);
                            if(dist < 100) {
                                ctx.beginPath();
                                ctx.strokeStyle = `rgba(0, 255, 204, ${1 - dist/100})`;
                                ctx.lineWidth = 0.5;
                                ctx.moveTo(p.x, p.y);
                                ctx.lineTo(p2.x, p2.y);
                                ctx.stroke();
                            }
                        }
                    }
                    canvasAnimFrame = requestAnimationFrame(animateCanvas);
                }

                const heroSection = document.getElementById('home');
                if(heroSection) {
                    const canvasVisibilityObserver = new IntersectionObserver((entries) => {
                        entries.forEach(entry => {
                            const wasActive = canvasActive;
                            canvasActive = entry.isIntersecting;
                            
                            if (canvasActive && !wasActive) {
                                if(canvasAnimFrame) cancelAnimationFrame(canvasAnimFrame);
                                animateCanvas();
                            }
                            if (!canvasActive) {
                                ctx.clearRect(0, 0, canvas.width, canvas.height);
                            }
                        });
                    }, { threshold: 0 });
                    canvasVisibilityObserver.observe(heroSection);
                }
            }

            document.querySelectorAll('.card-light').forEach(card => {
                let ticking = false;
                card.addEventListener('mousemove', e => {
                    if (ticking) return;
                    ticking = true;
                    requestAnimationFrame(() => {
                        const rect = card.getBoundingClientRect();
                        card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
                        card.style.setProperty('--my', `${e.clientY - rect.top}px`);
                        ticking = false;
                    });
                });
            });

            if(isWideViewport && !prefersReducedMotion) {
                document.querySelectorAll('.holo-tilt').forEach(card => {
                    card.addEventListener('mousemove', e => {
                        const rect = card.getBoundingClientRect();
                        const x = e.clientX - rect.left; const y = e.clientY - rect.top;
                        const rX = ((y - rect.height / 2) / (rect.height / 2)) * -15;
                        const rY = ((x - rect.width / 2) / (rect.width / 2)) * 15;
                        card.style.transform = `perspective(1000px) rotateX(${rX}deg) rotateY(${rY}deg) scale3d(1.05, 1.05, 1.05)`;
                        
                        const glare = card.querySelector('.cert-glare');
                        if(glare) glare.style.background = `linear-gradient(${105 + rX}deg, transparent 20%, rgba(255,255,255,0.4) 25%, transparent 30%)`;
                    });
                    card.addEventListener('mouseleave', () => {
                        card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)';
                    });
                });
            }

            const revealObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('active');
                        revealObserver.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.15, rootMargin: '0px 0px -10% 0px' });
            document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

            const stickyObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        document.querySelectorAll('.scroll-trigger').forEach(el => el.classList.remove('active'));
                        entry.target.classList.add('active');

                        const targetId = entry.target.getAttribute('data-target');
                        document.querySelectorAll('.project-img').forEach(img => {
                            img.classList.toggle('active', img.id === targetId);
                        });
                    }
                });
            }, { threshold: 0.4 }); 
            document.querySelectorAll('.scroll-trigger').forEach(el => stickyObserver.observe(el));

            function initStickyProjectViewport() {
                const container = document.querySelector('.sticky-container');
                const spacer = document.querySelector('.sticky-left'); 
                const box = document.querySelector('.img-viewport');   
                if (!container || !spacer || !box) return;

                const desiredTopRatio = 0.2; 
                let pinnedWidth = 0;
                let ticking = false;

                function clearInlinePosition() {
                    box.style.position = '';
                    box.style.top = '';
                    box.style.left = '';
                    box.style.width = '';
                }

                function measureWidth() {
                    pinnedWidth = spacer.getBoundingClientRect().width;
                }

                function update() {
                    ticking = false;

                    if (window.innerWidth <= 992) {
                        clearInlinePosition();
                        return;
                    }

                    const containerRect = container.getBoundingClientRect();
                    const spacerRect = spacer.getBoundingClientRect();
                    const desiredTop = window.innerHeight * desiredTopRatio;
                    const boxHeight = box.offsetHeight;

                    if (containerRect.top > desiredTop) {
                        box.style.position = 'absolute';
                        box.style.top = '0px';
                        box.style.left = '0px';
                        box.style.width = '100%';
                    } else if (containerRect.bottom - boxHeight < desiredTop) {
                        box.style.position = 'absolute';
                        box.style.top = `${spacer.offsetHeight - boxHeight}px`;
                        box.style.left = '0px';
                        box.style.width = '100%';
                    } else {
                        if (!pinnedWidth) measureWidth();
                        box.style.position = 'fixed';
                        box.style.top = `${desiredTop}px`;
                        box.style.left = `${spacerRect.left}px`; 
                        box.style.width = `${pinnedWidth}px`;
                    }
                }

                function onScrollOrResize() {
                    if (!ticking) {
                        ticking = true;
                        requestAnimationFrame(update);
                    }
                }

                measureWidth();
                update();
                window.addEventListener('scroll', onScrollOrResize, { passive: true });
                window.addEventListener('resize', () => { measureWidth(); onScrollOrResize(); });
            }
            initStickyProjectViewport();

            const progressBar = document.getElementById('scroll-progress');
            const backToTop = document.getElementById('back-to-top');
            let scrollTicking = false;
            
            function updateScrollUI() {
                const scrollTop = window.scrollY;
                const docHeight = document.documentElement.scrollHeight - window.innerHeight;
                const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
                
                if(progressBar) progressBar.style.width = `${progress}%`;
                
                const pastHero = scrollTop > window.innerHeight * 0.6;
                if(backToTop) backToTop.classList.toggle('visible', pastHero);
                
                scrollTicking = false;
            }
            
            window.addEventListener('scroll', () => {
                if (!scrollTicking) {
                    requestAnimationFrame(updateScrollUI);
                    scrollTicking = true;
                }
            }, { passive: true });
            
            if(backToTop) {
                backToTop.addEventListener('click', () => {
                    document.getElementById('home').scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
                });
            }

            window.scrollToSec = function(id) {
                const sec = document.getElementById(id);
                if(sec) sec.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
            };

            const termInput = document.getElementById('term-in');
            const termOut = document.getElementById('term-out');
            const termForm = document.getElementById('term-form');
            const terminalUi = document.querySelector('.terminal-ui');
            const commandHistory = [];
            let historyIndex = -1;

            if(terminalUi && termInput) {
                terminalUi.addEventListener('click', (e) => {
                    if(e.target.tagName !== 'A') {
                        termInput.focus();
                    }
                });

                function escapeHTML(str) {
                    return str.replace(/[&<>'"]/g, tag => ({
                        '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
                    }[tag] || tag));
                }

                termInput.addEventListener('keydown', function(e) {
                    if (e.key === 'ArrowUp') {
                        if (commandHistory.length === 0) return;
                        e.preventDefault();
                        historyIndex = Math.max(0, historyIndex - 1);
                        this.value = commandHistory[historyIndex] ?? '';
                        return;
                    }
                    if (e.key === 'ArrowDown') {
                        if (commandHistory.length === 0) return;
                        e.preventDefault();
                        historyIndex = Math.min(commandHistory.length, historyIndex + 1);
                        this.value = commandHistory[historyIndex] ?? '';
                        return;
                    }
                });

                termForm.addEventListener('submit', function() {
                    const rawCmd = termInput.value.trim();
                    const cmd = rawCmd.toLowerCase();
                    let response = '';

                    if (rawCmd !== '') {
                        commandHistory.push(rawCmd);
                        historyIndex = commandHistory.length;
                    }

                    switch(cmd) {
                        case 'help':
                            response = "Available commands:<br>- <span style='color:#00ffcc'>whoami</span> : Display basic info<br>- <span style='color:#00ffcc'>projects</span> : List deployed systems<br>- <span style='color:#00ffcc'>skills</span> : Core competencies<br>- <span style='color:#00ffcc'>contact</span> : Show contact links<br>- <span style='color:#00ffcc'>cv</span> : Download Curriculum Vitae<br>- <span style='color:#00ffcc'>clear</span> : Clear terminal";
                            break;
                        case 'whoami':
                            response = "Yoga Wardana. IT Student. System Logic Engineer. Graduating Feb 2027. BNSP Certified Analyst.";
                            break;
                        case 'projects':
                            response = `01. Abitea Custom Apparel — PHP / MySQL / Bootstrap operational platform for custom jersey production.<br>02. Source Control Archive — <a href="${LINKS.github}" target="_blank" rel="noopener noreferrer" style="color:#00ffcc">github.com/yowgaw</a>`;
                            break;
                        case 'skills':
                            response = "PHP Backend · MySQL Data Mapping · JS DOM Manipulation · UI/UX (Figma) · BNSP Certified Program Analyst";
                            break;
                        case 'contact':
                            response = `<a href="${LINKS.email}" target="_blank" rel="noopener noreferrer">[Email]</a> | <a href="${LINKS.whatsapp}" target="_blank" rel="noopener noreferrer">[WhatsApp]</a> | <a href="${LINKS.github}" target="_blank" rel="noopener noreferrer">[GitHub]</a>`;
                            break;
                        case 'cv':
                            response = `Downloading CV... <a href="${LINKS.cv}" download target="_blank" rel="noopener noreferrer" style="color:#00ffcc">Click here if download fails</a>.`;
                            downloadCV();
                            break;
                        case 'clear':
                            termOut.innerHTML = '';
                            termInput.value = '';
                            return;
                        case '': 
                            termInput.value = '';
                            return;
                        default:
                            response = `Command not found: ${escapeHTML(rawCmd)}. Type 'help' for available commands.`;
                    }
                    
                    termOut.innerHTML += `<br><br><span style="color:#00ffcc">guest@yoga-os:~$</span> ${escapeHTML(rawCmd)}<br>${response}`;
                    termInput.value = '';
                    termOut.scrollTop = termOut.scrollHeight;
                });
            }
})();