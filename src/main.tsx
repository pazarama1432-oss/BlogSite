import { createRoot } from "react-dom/client";
import App from "./app/App.tsx";
import "./styles/index.css";
import "./styles/click-effect.css";

// Add click ripple effect to buttons and links
document.addEventListener('click', function(e) {
  const target = (e.target as HTMLElement).closest('button, a, input[type="button"], input[type="submit"], [role="button"]');
  if (target && target instanceof HTMLElement) {
    const rect = target.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    target.style.setProperty('--click-x', x + 'px');
    target.style.setProperty('--click-y', y + 'px');
    
    // Add ripple class
    target.classList.add('ripple');
    setTimeout(() => target.classList.remove('ripple'), 600);
  }
}, true);

// Global flashy click burst (particles) — eye-catching effect
function createClickBurst(x: number, y: number) {
  const colors = ['#ff4d4f', '#ffa940', '#ffd666', '#73d13d', '#40a9ff', '#9254de'];
  const count = 10;
  for (let i = 0; i < count; i++) {
    const el = document.createElement('span');
    el.className = 'click-particle';
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
    const dist = 60 + Math.random() * 40;
    const tx = Math.cos(angle) * dist;
    const ty = Math.sin(angle) * dist;
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    el.style.background = colors[Math.floor(Math.random() * colors.length)];
    el.style.setProperty('--tx', tx + 'px');
    el.style.setProperty('--ty', ty + 'px');
    document.body.appendChild(el);
    // trigger animation on next frame
    requestAnimationFrame(() => el.classList.add('animate'));
    setTimeout(() => el.remove(), 900);
  }
}

document.addEventListener('click', function (e) {
  createClickBurst(e.clientX, e.clientY);
});

createRoot(document.getElementById("root")!).render(<App />);