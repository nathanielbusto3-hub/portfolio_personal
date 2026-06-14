const canvas = document.getElementById('matrix-canvas');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

let mouse = { x: undefined, y: undefined };

window.addEventListener('mousemove', (event) => {
    mouse.x = event.clientX;
    mouse.y = event.clientY;
});

window.addEventListener('mouseleave', () => {
    mouse.x = undefined;
    mouse.y = undefined;
});

let scrollVelocity = 0;
let lastScrollTop = 0;

window.addEventListener('scroll', () => {
    let st = window.pageYOffset || document.documentElement.scrollTop;
  
    scrollVelocity = Math.abs(st - lastScrollTop) * 0.2;
    lastScrollTop = st <= 0 ? 0 : st;
});

const pixelSize = 20; 
const columns = canvas.width / pixelSize;

const rainDrops = [];
for (let x = 0; x < columns; x++) {
    rainDrops[x] = 1;
}

const aboutSection = document.getElementById('about');
let colorLerp = 0; 

const render = () => {
   
    ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const isAboutActive = aboutSection && aboutSection.classList.contains('active');

    if (isAboutActive) {
        colorLerp = Math.min(1, colorLerp + 0.02); 
    } else {
        colorLerp = Math.max(0, colorLerp - 0.02);
    }

    for (let i = 0; i < rainDrops.length; i++) {
        let x = i * pixelSize;
        let y = rainDrops[i] * pixelSize;

        if (mouse.x !== undefined && mouse.y !== undefined) {
            const dx = mouse.x - x;
            const dy = mouse.y - y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            const avoidRadius = 150; 

            if (distance < avoidRadius) {
                const angle = Math.atan2(dy, dx);
                const pushForce = (avoidRadius - distance) * 0.6; 
                
                x -= Math.cos(angle) * pushForce;
                y -= Math.sin(angle) * pushForce;
            }
        }

        const opacity = Math.random() * 0.5 + 0.5;
        
        const r = Math.round(0 + (255 - 0) * colorLerp);
        const g = Math.round(255 + (0 - 255) * colorLerp);
        const b = Math.round(65 + (0 - 65) * colorLerp);
        
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${opacity})`;
        ctx.fillRect(x, y, pixelSize - 2, pixelSize - 2);

        if (rainDrops[i] * pixelSize > canvas.height && Math.random() > 0.975) {
            rainDrops[i] = 0;
        }
      
        rainDrops[i] += (1 + Math.min(scrollVelocity, 15));
    }
    
    scrollVelocity *= 0.9;
};
setInterval(render, 30);

const textToType = "Personal Portfolio";
const typingElement = document.getElementById('typing-text');
let charIndex = 0;

const typingSound = new Audio('https://www.soundjay.com/communication/typewriter-key-1.mp3');
typingSound.volume = 0.5;

function typeEffect() {
    if (charIndex < textToType.length) {
        typingElement.textContent += textToType.charAt(charIndex);
        
        typingSound.currentTime = 0;
        typingSound.play().catch(e => console.log("Sound blocked until user interacts."));

        charIndex++;
        setTimeout(typeEffect, Math.random() * 200 + 100); 
    }
}

const observerOptions = {
    threshold: 0.1
};

function animateCounters(section) {
    const counters = section.querySelectorAll('.counter');
    counters.forEach(counter => {
        const target = +counter.getAttribute('data-target');
        let current = 0;
        const duration = 1500; 
        const steps = 60;
        const increment = target / steps;
        const interval = duration / steps;

        const counterInterval = setInterval(() => {
            current += increment;
            if (current >= target) {
                counter.innerText = target;
                clearInterval(counterInterval);
            } else {
                counter.innerText = Math.floor(current);
            }
        }, interval);
    });
}

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            if (!entry.target.classList.contains('active')) {
                entry.target.classList.add('active');
                if (entry.target.id === 'skills') {
                    animateCounters(entry.target);
                }
            }
        } else {
            entry.target.classList.remove('active');
            if (entry.target.id === 'skills') {
                entry.target.querySelectorAll('.counter').forEach(c => c.innerText = '0');
            }
        }
    });
}, observerOptions);

function initSkillInteractions() {
    const skillItems = document.querySelectorAll('.skill-item');
    
    skillItems.forEach(item => {
        item.addEventListener('click', () => {
            const descElement = item.querySelector('.skill-desc-text');
            const fullText = item.getAttribute('data-desc');
            
            if (descElement.classList.contains('hidden')) {
                descElement.classList.remove('hidden');
                descElement.textContent = '';
                let i = 0;
                function typeDesc() {
                    if (i < fullText.length) {
                        descElement.textContent += fullText.charAt(i);
                        i++;
                        setTimeout(typeDesc, 30);
                    }
                }
                typeDesc();
            } else {
                descElement.classList.add('hidden');
            }
        });
    });
}

window.onload = () => { 
    typeEffect();
    initSkillInteractions();
    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
};