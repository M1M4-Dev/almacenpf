// base/navidad.js
(() => {
  const STORAGE_KEY = 'almacenpf_modo_navidad';
  const mesActual = new Date().getMonth(); // 10 = nov, 11 = dic
  const esTemporada = mesActual === 10 || mesActual === 11;

  let activo = localStorage.getItem(STORAGE_KEY)
    ? localStorage.getItem(STORAGE_KEY) === 'on'
    : esTemporada;

  let canvas, ctx, animId = null;
  let copos = [];

  function crearElementos() {
    if (!document.querySelector('.navidad-luces')) {
      const luces = document.createElement('div');
      luces.className = 'navidad-luces';
      luces.setAttribute('aria-hidden', 'true');
      const cantidad = Math.max(12, Math.floor(window.innerWidth / 45));
      for (let i = 0; i < cantidad; i++) {
        luces.appendChild(document.createElement('span'));
      }
      document.body.appendChild(luces);
    }

    if (!document.getElementById('navidad-snow')) {
      canvas = document.createElement('canvas');
      canvas.id = 'navidad-snow';
      canvas.setAttribute('aria-hidden', 'true');
      document.body.appendChild(canvas);
      ctx = canvas.getContext('2d');
      ajustarCanvas();
      window.addEventListener('resize', ajustarCanvas);
    }

    if (!document.getElementById('navidad-toggle')) {
      const btn = document.createElement('button');
      btn.id = 'navidad-toggle';
      btn.type = 'button';
      btn.addEventListener('click', alternar);
      document.body.appendChild(btn);
    }
  }

  function ajustarCanvas() {
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const total = Math.min(60, Math.floor(window.innerWidth / 24));
    copos = Array.from({ length: total }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 2.5 + 1.2,
      vy: Math.random() * 0.9 + 0.4,
      vx: (Math.random() - 0.5) * 0.4
    }));
  }

  function dibujarNieve() {
    if (!activo || document.hidden || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      animId = null;
      return;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.beginPath();

    for (const c of copos) {
      ctx.moveTo(c.x, c.y);
      ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
      c.y += c.vy;
      c.x += c.vx;
      if (c.y > canvas.height) {
        c.y = -5;
        c.x = Math.random() * canvas.width;
      }
      if (c.x > canvas.width) c.x = 0;
      if (c.x < 0) c.x = canvas.width;
    }

    ctx.fill();
    animId = requestAnimationFrame(dibujarNieve);
  }

  function actualizarUI() {
    document.body.classList.toggle('modo-navidad', activo);
    const btn = document.getElementById('navidad-toggle');
    if (btn) {
      const dias = diasParaNavidad();
      btn.textContent = activo
        ? `🎄 Navidad (${dias}d)`
        : '❄️ Activar Navidad';
      btn.title = activo
        ? 'Desactivar decoración navideña'
        : 'Activar decoración navideña';
    }

    if (activo && !animId) {
      animId = requestAnimationFrame(dibujarNieve);
    } else if (!activo && animId) {
      cancelAnimationFrame(animId);
      animId = null;
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  function alternar() {
    activo = !activo;
    localStorage.setItem(STORAGE_KEY, activo ? 'on' : 'off');
    actualizarUI();
  }

  function diasParaNavidad() {
    const hoy = new Date();
    const inicioHoy = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
    let navidad = new Date(hoy.getFullYear(), 11, 25);
    if (inicioHoy > navidad) {
      navidad = new Date(hoy.getFullYear() + 1, 11, 25);
    }
    return Math.ceil((navidad - inicioHoy) / 86400000);
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && activo && !animId) {
      animId = requestAnimationFrame(dibujarNieve);
    }
  });

  document.addEventListener('DOMContentLoaded', () => {
    crearElementos();
    actualizarUI();
  });

  window.NavidadApp = {
    activar: () => { activo = true; localStorage.setItem(STORAGE_KEY, 'on'); actualizarUI(); },
    desactivar: () => { activo = false; localStorage.setItem(STORAGE_KEY, 'off'); actualizarUI(); },
    alternar,
    diasParaNavidad
  };
})();
