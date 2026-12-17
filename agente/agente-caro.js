/* Agente CA.RO: o robô entra sozinho, se mexe, conversa e entrega o pedido pelo WhatsApp.
   São respostas programadas com o conteúdo da CA.RO. O pedido vai para o painel antes de abrir o WhatsApp. */
(() => {
'use strict';
if (window.CaroAgente) return;
const eu = document.currentScript;
const BASE = (eu && eu.src ? eu.src.replace(/[^/]*$/, '') : '/agente/');
const ORIGEM = (eu && eu.dataset.origem) || 'Chat Bio';
const ENTRA_EM = +((eu && eu.dataset.entraEm) || 1800);
const PAINEL = 'https://caro-painel.vercel.app';
const ZAP = '5511942302344';
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const params = new URLSearchParams(location.search);
const emIngles = () => document.documentElement.classList.contains('lang-en');
const t = (pt, en) => (emIngles() ? en : pt);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const limpar = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const contar = (rotulo) => { if (window.caroTrack) window.caroTrack('click', rotulo); };
const producao = /(^|\.)caroimage\.com$/.test(location.hostname);

/* ============================ o robô ============================ */
const robos = [];
let seq = 0;
const OLHO_E = 'M424 418C412 394 411 366 424 346C436 328 452 318 469 318C494 318 515 338 524 365C529 380 531 392 531 401C500 399 460 406 424 418Z';
const OLHO_D = 'M661 376C650 354 649 328 660 308C670 288 684 276 700 276C723 276 740 296 747 322C751 338 753 354 753 365C724 362 690 366 661 376Z';
const SOBR_E = 'M392 305C410 276 440 262 462 264C478 265 492 272 499 280C482 276 462 276 446 280C426 284 408 293 392 305Z';
const SOBR_D = 'M644 254C656 232 678 220 696 221C712 222 724 231 733 241C719 236 704 235 690 237C672 239 658 245 644 254Z';
// boca: sorriso fechado e boca aberta, mesmos pontos para passar de um ao outro
const BOCA_0 = [539, 452, 560, 460, 580, 461, 604, 457, 630, 452, 650, 443, 666, 432, 655, 462, 630, 482, 600, 484, 572, 486, 550, 472, 539, 452];
const BOCA_1 = [548, 446, 566, 452, 584, 453, 604, 451, 626, 449, 644, 442, 658, 434, 660, 466, 636, 500, 603, 501, 574, 502, 550, 476, 548, 446];
function desenharBoca(a) {
  const p = BOCA_0.map((v, i) => (v + (BOCA_1[i] - v) * a).toFixed(1));
  return `M${p[0]} ${p[1]}C${p.slice(2, 8).join(' ')}C${p.slice(8, 14).join(' ')}C${p.slice(14, 20).join(' ')}C${p.slice(20, 26).join(' ')}Z`;
}
function olho(id, lado, forma, px, py, r, bx, by) {
  return `<g class="olho o${lado}"><clipPath id="${id}c${lado}"><path d="${forma}"/></clipPath>
    <path d="${forma}" fill="url(#${id}led)"/>
    <g clip-path="url(#${id}c${lado})"><g class="pupila"><circle cx="${px}" cy="${py}" r="${r}" fill="#120d0a"/><circle cx="${px}" cy="${py + r * .62}" r="${r * .72}" fill="url(#${id}pontos)" opacity=".75"/><circle cx="${bx}" cy="${by}" r="10.5" fill="#fff"/></g></g></g>`;
}
function criarRobo(el, vista, comCorpo) {
  const id = `r${++seq}`;
  el.innerHTML = `<svg viewBox="${vista.join(' ')}" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="${id}led" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset=".55" stop-color="#ffe9bd"/><stop offset="1" stop-color="#ffce78"/></linearGradient>
    <pattern id="${id}pontos" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="2" fill="#ffcf80"/></pattern>
    <radialGradient id="${id}luz"><stop offset="0" stop-color="#ffd98a" stop-opacity=".9"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>
    <filter id="${id}brilho" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="9" result="b"/><feColorMatrix in="b" values="1 0 0 0 0  0 .66 0 0 0  0 0 .22 0 0  0 0 0 .85 0" result="o"/><feMerge><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>
  <g class="tronco">
    ${comCorpo ? `<image href="${BASE}robo-corpo.webp" width="1254" height="1254"/>
    <g class="luzes" style="mix-blend-mode:screen"><ellipse cx="584" cy="656" rx="90" ry="30" fill="url(#${id}luz)"/><ellipse cx="440" cy="890" rx="60" ry="80" fill="url(#${id}luz)"/><ellipse cx="760" cy="900" rx="56" ry="80" fill="url(#${id}luz)"/><ellipse cx="652" cy="920" rx="80" ry="46" fill="url(#${id}luz)"/></g>
    <g class="mao"><image href="${BASE}robo-mao.webp" width="1254" height="1254"/></g>` : ''}
    <g class="cabeca">
      <image href="${BASE}robo-cabeca.webp" width="1254" height="1254"/>
      <g class="luzes" style="mix-blend-mode:screen"><ellipse cx="542" cy="116" rx="110" ry="34" fill="url(#${id}luz)"/><ellipse cx="196" cy="422" rx="74" ry="104" fill="url(#${id}luz)" opacity=".5"/></g>
      <g class="rosto" filter="url(#${id}brilho)">
        <g class="sobrancelhas" fill="url(#${id}led)"><path class="se" d="${SOBR_E}"/><path class="sd" d="${SOBR_D}"/></g>
        <g class="abertos">${olho(id, 'e', OLHO_E, 458, 381, 42, 439, 359)}${olho(id, 'd', OLHO_D, 690, 340, 39, 673, 319)}</g>
        <g class="felizes" fill="none" stroke="url(#${id}led)" stroke-width="20" stroke-linecap="round" opacity="0"><path d="M424 388Q464 330 524 372"/><path d="M660 346Q696 290 748 332"/></g>
        <path class="boca" d="${desenharBoca(0)}" fill="url(#${id}led)"/>
      </g>
    </g>
  </g>
</svg>`;
  const q = (s) => el.querySelector(s);
  const r = {
    el, svg: q('svg'), tronco: q('.tronco'), cabeca: q('.cabeca'), mao: q('.mao'), boca: q('.boca'), abertos: q('.abertos'), felizes: q('.felizes'),
    oe: q('.olho.oe'), od: q('.olho.od'), pupilas: [...el.querySelectorAll('.pupila')], se: q('.se'), sd: q('.sd'),
    luzes: [...el.querySelectorAll('.luzes')], vista: vista.slice(), alvoVista: vista.slice(), visivel: () => true,
  };
  robos.push(r);
  return r;
}

// estado de ânimo compartilhado pelos robôs na tela
const humor = { olharX: 0, olharY: 0, x: 0, y: 0, falaAte: 0, pensa: false, felizAte: 0, piscaEm: 0, piscadela: 0, acenaEm: -1, mexeuEm: 0, proximoOlhar: 0 };
const agora = () => performance.now();
const falar = (ms) => { humor.falaAte = agora() + ms; };
const alegrar = (ms = 900) => { humor.felizAte = agora() + ms; };
const acenar = () => { humor.acenaEm = agora(); };
const escala = (cx, cy, sy) => `translate(${cx} ${cy}) scale(1 ${sy.toFixed(3)}) translate(${-cx} ${-cy})`;

function quadro(ms) {
  const s = ms / 1000;
  if (!document.hidden) {
    if (ms - humor.mexeuEm > 2600 && ms > humor.proximoOlhar) {   // ninguém mexendo: ele olha em volta
      humor.olharX = (Math.random() - .5) * 1.5; humor.olharY = (Math.random() - .4); humor.proximoOlhar = ms + 1400 + Math.random() * 2200;
    }
    const ox = humor.pensa ? .65 : humor.olharX, oy = humor.pensa ? -.9 : humor.olharY;
    humor.x += (ox - humor.x) * .07; humor.y += (oy - humor.y) * .07;
    if (ms > humor.piscaEm + 160) humor.piscaEm = ms + 2200 + Math.random() * 3200;
    const dp = ms - humor.piscaEm, pisca = dp > 0 && dp < 160 ? 1 - Math.abs(dp - 80) / 80 : 0;
    const wink = ms < humor.piscadela ? 1 : 0;
    const falando = ms < humor.falaAte;
    const aberta = falando ? Math.max(0, Math.sin(s * 17) * .55 + Math.sin(s * 11.3) * .45) : 0;
    const feliz = ms < humor.felizAte;
    const da = humor.acenaEm < 0 ? 9 : (ms - humor.acenaEm) / 1000;
    const aceno = da < 1.8 ? Math.sin(da * 11) * 13 * Math.sin(Math.PI * da / 1.8) : 0;
    const mao = aceno + (falando ? Math.sin(s * 5.2) * 4.5 : Math.sin(s * 1.3) * 2);
    const respiro = calmo ? 0 : Math.sin(s * 1.7) * 5;
    for (const r of robos) {
      if (!r.visivel()) continue;
      r.vista.forEach((v, i) => { r.vista[i] = v + (r.alvoVista[i] - v) * .12; });
      r.svg.setAttribute('viewBox', r.vista.map((v) => v.toFixed(1)).join(' '));
      r.tronco.setAttribute('transform', `translate(0 ${respiro.toFixed(2)})`);
      r.cabeca.setAttribute('transform', calmo ? '' : `translate(${(humor.x * 9).toFixed(2)} ${(humor.y * 8 + Math.sin(s * 1.7 - .7) * 4).toFixed(2)}) rotate(${(humor.x * 4.5 + Math.sin(s * .6) * 1.2 + (humor.pensa ? 4 : 0)).toFixed(2)} 540 590)`);
      if (r.mao) r.mao.setAttribute('transform', calmo ? '' : `rotate(${mao.toFixed(2)} 1015 845)`);
      const p = `translate(${(humor.x * 15).toFixed(2)} ${(humor.y * 11).toFixed(2)})`;
      r.pupilas.forEach((x) => x.setAttribute('transform', p));
      r.oe.setAttribute('transform', escala(472, 372, Math.max(.07, 1 - pisca)));
      r.od.setAttribute('transform', escala(700, 332, Math.max(.07, 1 - Math.max(pisca, wink))));
      r.abertos.setAttribute('opacity', feliz ? 0 : 1);
      r.felizes.setAttribute('opacity', feliz ? 1 : 0);
      const sobe = (humor.pensa ? -13 : feliz ? -9 : falando ? -3 : 0) + humor.y * 4;
      r.se.setAttribute('transform', `translate(0 ${(humor.pensa ? sobe * .3 : sobe).toFixed(2)})`);
      r.sd.setAttribute('transform', `translate(0 ${sobe.toFixed(2)})`);
      r.boca.setAttribute('d', desenharBoca(humor.pensa ? .02 : aberta));
      const brilho = (.28 + .22 * Math.sin(s * (falando ? 9 : 2.2))).toFixed(3);
      r.luzes.forEach((l) => l.setAttribute('opacity', brilho));
    }
  }
  requestAnimationFrame(quadro);
}
function seguir(x, y) {
  const alvo = robos.find((r) => r.visivel()); if (!alvo) return;
  const c = alvo.el.getBoundingClientRect();
  humor.olharX = Math.max(-1, Math.min(1, (x - (c.left + c.width * .45)) / (innerWidth * .4)));
  humor.olharY = Math.max(-1, Math.min(1, (y - (c.top + c.height * .35)) / (innerHeight * .4)));
  humor.mexeuEm = agora();
}
addEventListener('pointermove', (e) => seguir(e.clientX, e.clientY), { passive: true });
addEventListener('pointerdown', (e) => seguir(e.clientX, e.clientY), { passive: true });
addEventListener('touchmove', (e) => seguir(e.touches[0].clientX, e.touches[0].clientY), { passive: true });

/* ============================ a tela ============================ */

const TEMA = eu && eu.dataset.tema;

const COMPACTO = `
.nome small{display:none}
.nome{top:16px}.nome b{font-size:11.5px;letter-spacing:.24em}
.chamar{right:max(12px,env(safe-area-inset-right))}
.chamar .rosto{width:50px;height:50px;animation:none}
.chamar .rosto svg{left:-3px;top:-4px;width:56px;height:56px}
.janela{height:78vh;height:78dvh;border-radius:22px 22px 0 0}
.palco{height:min(24vh,190px);height:min(24dvh,190px)}
.x{width:34px;height:34px;top:10px;right:10px;font-size:20px}
.conversa{gap:8px;padding:4px 14px 8px}
.fala{font-size:13.5px;padding:9px 13px;box-shadow:none}
.opcoes{gap:6px}.opcoes button,.opcoes a{min-height:36px;padding:6px 13px;font-size:12.5px;font-weight:500}
.escrever{padding:8px 14px calc(10px + env(safe-area-inset-bottom,0px))}
.escrever button{width:42px;height:42px;border-radius:12px}
.formulario input,.escrever input{padding:10px 13px;font-size:16px}
@media(min-width:760px){
  .chamar{right:20px;bottom:20px}
  .chamar .rosto{width:58px;height:58px}
  .chamar .rosto svg{left:-3px;top:-5px;width:64px;height:64px}
  .janela{width:360px;height:min(560px,calc(100vh - 40px));height:min(560px,calc(100dvh - 40px));border-radius:20px;right:20px;bottom:20px}
  .palco{height:min(24vh,170px)}
}

@media(min-height:541px),(orientation:portrait){
  .palco,.compacto .palco{height:84px!important}
  .palco::after{display:none}
  .robo,.compacto .robo{inset:auto!important;left:16px!important;top:10px!important;width:62px!important;height:62px!important;border-radius:50%;overflow:hidden;-webkit-mask:none!important;mask:none!important;background:radial-gradient(circle at 50% 40%,#2b272d,#0d0b0f);border:1.5px solid rgba(232,200,116,.6);box-shadow:0 8px 18px -10px #000}
  .nome,.compacto .nome{left:92px!important;top:30px!important}
}
`;

const CLARO = `
:focus-visible{outline-color:#b58d3d}
.fundo{background:rgba(11,31,53,.28)}
.chamar .rosto{background:radial-gradient(circle at 50% 35%,#ffffff,#e8eef6 78%);border:1.5px solid rgba(181,141,61,.55);box-shadow:0 14px 30px -12px rgba(11,31,53,.4),0 0 0 0 rgba(181,141,61,.4);animation:pulsoc 2.8s ease-out infinite}
@keyframes pulsoc{0%{box-shadow:0 14px 30px -12px rgba(11,31,53,.4),0 0 0 0 rgba(181,141,61,.4)}70%,100%{box-shadow:0 14px 30px -12px rgba(11,31,53,.4),0 0 0 16px rgba(181,141,61,0)}}
.balao{background:#fff;color:#0b1f35;box-shadow:0 14px 30px -14px rgba(11,31,53,.35);border:1px solid #e3e8ee}
.janela{background:#f6f8fb;color:#0b1f35;border:1px solid #e3e8ee;border-bottom:0;box-shadow:0 -24px 70px -24px rgba(11,31,53,.35)}
.palco{background:radial-gradient(75% 90% at 50% 45%,#ffffff 0%,#eef2f7 60%,#f6f8fb 100%)}
.palco::after{background:linear-gradient(transparent,#f6f8fb)}
.nome b{color:#b58d3d}.nome small{color:#6f849c}
.x{background:rgba(255,255,255,.85);border:1px solid #e3e8ee;color:#0b1f35}
.fala{background:#fff;border:1px solid #e3e8ee;color:#0b1f35;box-shadow:0 8px 20px -14px rgba(11,31,53,.25)}
.fala.eu{background:#0b1f35;color:#fff;border:0}
.digitando i{background:#b58d3d}
.opcoes button,.opcoes a{background:#fff;border:1px solid #d5dde8;color:#0b1f35}
.opcoes button:hover,.opcoes a:hover{background:#eef2f7}
.opcoes .forte{background:#0b1f35;color:#fff;border-color:#0b1f35}
.opcoes .zap{background:#1faa59;border-color:#1faa59;color:#fff}
.formulario input,.escrever input{background:#fff;border:1px solid #d5dde8;color:#0b1f35}
.formulario .erro{color:#c0392b}.formulario small{color:#6f849c}
.escrever{border-top:1px solid #e3e8ee}
.escrever button{background:#0b1f35;color:#fff}

${COMPACTO}
.chamar .rosto{box-shadow:0 10px 24px -12px rgba(11,31,53,.45)}
.robo,.compacto .robo{border-color:rgba(181,141,61,.6)!important;box-shadow:0 8px 18px -10px rgba(11,31,53,.5)!important}
@media(min-width:760px){.janela{border-bottom:1px solid #e3e8ee}}
`;

const CSS = `
:host{all:initial}
*{box-sizing:border-box;margin:0;padding:0;font-family:Montserrat,Inter,system-ui,-apple-system,sans-serif}
[hidden]{display:none!important}
button,input{font:inherit;color:inherit}
button{cursor:pointer;background:none;border:0}
a{color:inherit;text-decoration:none}
:focus-visible{outline:2px solid #e8c874;outline-offset:2px}
.fundo{position:fixed;inset:0;z-index:9000;background:rgba(4,3,5,.55);opacity:0;pointer-events:none;transition:opacity .45s}
.chamar{position:fixed;z-index:9001;right:max(10px,env(safe-area-inset-right));bottom:calc(var(--chamar-base,14px) + env(safe-area-inset-bottom,0px));display:flex;align-items:flex-end;gap:6px;transition:opacity .35s,transform .45s cubic-bezier(.2,.9,.3,1.2)}
.chamar .rosto{position:relative;width:66px;height:66px;border-radius:50%;background:radial-gradient(circle at 50% 38%,#3a343c,#0c0a0e 72%);border:1.5px solid rgba(232,200,116,.65);box-shadow:0 16px 38px -10px #000,0 0 0 0 rgba(232,200,116,.5);animation:pulso 2.8s ease-out infinite}
.chamar .rosto svg{position:absolute;left:-4px;top:-6px;width:73px;height:73px;overflow:visible}
.balao{max-width:min(210px,52vw);margin-bottom:30px;padding:11px 14px;border-radius:16px 16px 4px 16px;background:#f6f1e6;color:#17130c;font-size:13.5px;font-weight:600;line-height:1.35;text-align:left;box-shadow:0 14px 30px -12px #000;animation:surge .45s cubic-bezier(.2,.9,.3,1.3) both}
@keyframes pulso{0%{box-shadow:0 16px 38px -10px #000,0 0 0 0 rgba(232,200,116,.45)}70%,100%{box-shadow:0 16px 38px -10px #000,0 0 0 16px rgba(232,200,116,0)}}
@keyframes surge{from{opacity:0;transform:translateY(12px) scale(.9)}}
.janela{position:fixed;z-index:9002;left:0;right:0;bottom:0;height:90vh;height:90dvh;display:grid;grid-template-rows:auto minmax(0,1fr);grid-template-columns:minmax(0,1fr);overflow:hidden;color:#f5f1e8;background:#0d0b0f;border:1px solid rgba(232,200,116,.28);border-bottom:0;border-radius:26px 26px 0 0;box-shadow:0 -24px 70px -16px #000;transform:translateY(106%);visibility:hidden;transition:transform .6s cubic-bezier(.18,.9,.24,1),visibility 0s .6s}
.aberta .janela{transform:none;visibility:visible;transition:transform .6s cubic-bezier(.18,.9,.24,1)}
.aberta .fundo{opacity:1;pointer-events:auto}
.aberta .chamar{opacity:0;transform:scale(.5);pointer-events:none}
.palco{position:relative;height:min(37vh,330px);height:min(37dvh,330px);background:radial-gradient(75% 90% at 50% 45%,#2b272d 0%,#1a171c 55%,#0d0b0f 100%);transition:height .5s cubic-bezier(.4,0,.2,1)}
.palco::after{content:"";position:absolute;left:0;right:0;bottom:0;height:46px;background:linear-gradient(transparent,#0d0b0f)}
.robo{position:absolute;inset:6px 0 0;cursor:pointer;-webkit-tap-highlight-color:transparent}
.robo svg{width:100%;height:100%;display:block}
.nome{position:absolute;z-index:2;left:16px;top:14px;pointer-events:none}
.nome b{display:block;font-size:13px;letter-spacing:.2em;text-transform:uppercase;color:#e8c874}
.nome small{display:flex;align-items:center;gap:6px;font-size:11px;color:#a9a2ad;margin-top:3px}
.nome small i{width:7px;height:7px;border-radius:50%;background:#3ddc84;box-shadow:0 0 8px #3ddc84}
.x{position:absolute;z-index:3;top:10px;right:10px;width:44px;height:44px;border-radius:50%;background:rgba(10,8,12,.65);border:1px solid rgba(255,255,255,.14);font-size:26px;line-height:1}
.compacto .palco{height:104px}
.compacto .robo{inset:4px auto 0 8px;width:122px;-webkit-mask:radial-gradient(closest-side,#000 74%,transparent);mask:radial-gradient(closest-side,#000 74%,transparent)}
.compacto .nome{left:138px;top:32px}
.conversa-caixa{display:flex;flex-direction:column;min-height:0}
.conversa{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;display:flex;flex-direction:column;gap:10px;padding:6px 14px 10px;scrollbar-width:thin}
.fala{flex:none;align-self:flex-start;max-width:90%;padding:11px 14px;border-radius:18px 18px 18px 5px;background:#1d1a21;border:1px solid rgba(255,255,255,.07);font-size:14.5px;line-height:1.45;white-space:pre-line;animation:surge .4s cubic-bezier(.2,.9,.3,1.2) both}
.fala.eu{align-self:flex-end;background:linear-gradient(135deg,#f0d58f,#c9a24a);color:#17120a;border:0;font-weight:600;border-radius:18px 18px 5px 18px}
.digitando{display:flex;gap:5px;padding:15px 16px}
.digitando i{width:7px;height:7px;border-radius:50%;background:#e8c874;animation:ponto 1s infinite}
.digitando i:nth-child(2){animation-delay:.15s}.digitando i:nth-child(3){animation-delay:.3s}
@keyframes ponto{0%,60%,100%{opacity:.3;transform:none}30%{opacity:1;transform:translateY(-5px)}}
.opcoes{flex:none;display:flex;flex-wrap:wrap;gap:8px}
.opcoes button,.opcoes a{min-height:42px;display:inline-flex;align-items:center;padding:8px 15px;border-radius:99px;border:1px solid rgba(232,200,116,.42);font-size:13.5px;font-weight:600;line-height:1.2;animation:surge .4s cubic-bezier(.2,.9,.3,1.2) both;transition:background .2s,color .2s,transform .15s}
.opcoes button:hover,.opcoes a:hover{background:rgba(232,200,116,.16)}
.opcoes button:active,.opcoes a:active{transform:scale(.95)}
.opcoes .forte{background:#e8c874;color:#17120a;border-color:#e8c874}
.opcoes .zap{background:#1faa59;border-color:#1faa59;color:#fff}
.formulario{flex:none;display:flex;flex-direction:column;gap:8px;animation:surge .4s both}
.formulario input,.escrever input{width:100%;min-width:0;background:#17141b;border:1px solid rgba(255,255,255,.12);border-radius:13px;padding:12px 14px;font-size:16px;outline-offset:0}
.formulario .erro{color:#ffb4a8;font-size:13px}
.formulario .enviar{min-height:48px;border-radius:13px;background:#1faa59;color:#fff;font-weight:700;font-size:15px}
.formulario small{font-size:11.5px;color:#8f8993;text-align:center}
.escrever{display:flex;gap:8px;padding:10px 14px calc(12px + env(safe-area-inset-bottom,0px));border-top:1px solid rgba(255,255,255,.07)}
.escrever button{flex:none;width:48px;height:48px;border-radius:13px;background:#e8c874;color:#17120a;display:grid;place-items:center}
.escrever svg{width:22px;height:22px}
.mel{position:absolute!important;left:-9999px;width:1px!important;height:1px;opacity:0}
.teclado .janela{bottom:var(--teclado);height:calc(var(--visivel) - 10px)}
@media(min-width:760px){
  .fundo{display:none}
  .chamar{right:22px;bottom:22px}
  .chamar .rosto{width:84px;height:84px}
  .chamar .rosto svg{left:-5px;top:-7px;width:93px;height:93px}
  .balao{margin-bottom:42px;font-size:13px}
  .janela{left:auto;right:20px;bottom:20px;width:430px;height:min(780px,calc(100vh - 40px));height:min(780px,calc(100dvh - 40px));border-radius:26px;border-bottom:1px solid rgba(232,200,116,.28);transform:translateY(40px) scale(.94);opacity:0;transform-origin:100% 100%;transition:transform .5s cubic-bezier(.18,.9,.24,1),opacity .35s,visibility 0s .5s}
  .aberta .janela{transform:none;opacity:1;transition:transform .5s cubic-bezier(.18,.9,.24,1),opacity .35s}
  .palco{height:min(40vh,330px)}
}
@media(max-height:700px){.palco{height:30vh;height:30dvh}.janela:not(.compacto) .nome small{display:none}.janela:not(.compacto) .robo{inset:20px 0 0}}
@media(max-height:540px) and (orientation:landscape){
  .janela{grid-template-rows:minmax(0,1fr);grid-template-columns:minmax(200px,38%) minmax(0,1fr);height:calc(100dvh - 12px);width:auto;left:6px;right:6px;bottom:6px;border-radius:20px}
  .palco,.compacto .palco{height:100%}
  .compacto .robo{inset:6px 0 0;width:auto}
  .compacto .nome{left:16px;top:14px}
}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
`;

const host = document.createElement('div');
host.id = 'caro-agente';
const sombra = host.attachShadow({ mode: 'open' });
sombra.innerHTML = `<style>${CSS}${TEMA === 'claro' ? CLARO : TEMA === 'compacto' ? COMPACTO : ''}</style>
<div class="raiz">
  <div class="fundo"></div>
  <div class="chamar"><button type="button" class="balao" hidden></button><button type="button" class="rosto" aria-label="Abrir o agente CA.RO"></button></div>
  <section class="janela" role="dialog" aria-label="Agente CA.RO" tabindex="-1">
    <header class="palco">
      <div class="nome"><b>Agente CA.RO</b><small><i></i><span class="estado"></span></small></div>
      <div class="robo"></div>
      <button type="button" class="x" aria-label="Fechar">×</button>
    </header>
    <div class="conversa-caixa">
      <div class="conversa" aria-live="polite"></div>
      <form class="escrever"><input autocomplete="off" enterkeyhint="send" maxlength="200"><button type="submit" aria-label="Enviar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h15M13 6l6 6-6 6"/></svg></button></form>
    </div>
  </section>
</div>`;
const $ = (s) => sombra.querySelector(s);
const raiz = $('.raiz'), janela = $('.janela'), conversa = $('.conversa'), entrada = $('.escrever input'), balao = $('.balao');

const CLARA = TEMA === 'claro' || TEMA === 'compacto';
const BUSTO = CLARA ? [170, 0, 680, 680] : [120, 40, 780, 600];
const INTEIRO = CLARA ? BUSTO.slice() : [70, -95, 1190, 1050];
let roboPalco, roboChamar;
const aberta = () => raiz.classList.contains('aberta');
function compacto(sim) {
  janela.classList.toggle('compacto', sim);
  const deitado = matchMedia('(max-height:540px) and (orientation:landscape)').matches;
  if (roboPalco) roboPalco.alvoVista = (sim && !deitado ? BUSTO : INTEIRO).slice();
}

/* ============================ a conversa ============================ */
let pedido = {}, fila = Promise.resolve(), geracao = 0;
const esperar = (ms) => new Promise((ok) => setTimeout(ok, ms));
const descer = (alvo) => conversa.scrollTo({ top: alvo ? Math.min(alvo.offsetTop - conversa.offsetTop - 6, conversa.scrollHeight) : conversa.scrollHeight, behavior: calmo ? 'auto' : 'smooth' });
function por(el) { conversa.appendChild(el); return el; }
function cria(tag, classe, html) { const e = document.createElement(tag); e.className = classe; if (html != null) e.innerHTML = html; return e; }
function minha(texto) { const f = cria('div', 'fala eu'); f.textContent = texto; por(f); descer(); }
// tudo que o agente diz entra em fila, para não embaralhar quando a pessoa toca rápido
function dizer(texto, extra) {
  const g = geracao;
  fila = fila.then(async () => {
    if (g !== geracao) return;
    humor.pensa = true;
    const d = por(cria('div', 'fala digitando', '<i></i><i></i><i></i>')); descer();
    await esperar(calmo ? 0 : Math.min(900, 320 + texto.length * 4));
    d.remove(); humor.pensa = false;
    if (g !== geracao) return;
    const f = cria('div', 'fala'); f.textContent = texto; por(f);
    falar(Math.min(2600, 500 + texto.length * 26));
    if (extra) por(extra());
    descer(f);
  });
}
function opcoes(lista) {
  const w = cria('div', 'opcoes');
  lista.forEach((o, i) => {
    let b;
    if (o.href) { b = cria('a', o.classe || ''); b.href = o.href; b.target = '_blank'; b.rel = 'noopener'; b.addEventListener('click', () => contar(`Agente: ${o.t}`)); }
    else { b = cria('button', o.classe || ''); b.type = 'button'; b.addEventListener('click', () => { w.remove(); minha(o.t); alegrar(750); o.f(); }); }
    b.textContent = o.t; b.style.animationDelay = `${i * 45}ms`;
    w.appendChild(b);
  });
  return w;
}
const linkZap = (msg) => `https://wa.me/${ZAP}?text=${encodeURIComponent(msg)}`;
const falarZap = () => ({ t: t('Falar no WhatsApp', 'Talk on WhatsApp'), classe: 'zap', href: linkZap(t('Olá, CA.RO! Vim pelo site e quero conversar.', 'Hi CA.RO! I came from your website and would like to talk.')) });

const NECESSIDADES = [
  { id: 'site', pt: 'Site ou landing page', en: 'Website or landing page', dPt: 'Fazemos sites e landing pages pensados para captar contato. Já fizemos para Mundi TKR, EGM Energia Solar e Mona Modas.', dEn: 'We build websites and landing pages designed to capture leads. We did it for Mundi TKR, EGM Solar and Mona Modas.' },
  { id: 'bio', pt: 'Bio inteligente', en: 'Smart bio', dPt: 'A bio inteligente transforma o link do Instagram em atendimento: recebe quem chega, apresenta o que você vende e leva para o seu WhatsApp.', dEn: 'A smart bio turns your Instagram link into customer service: it welcomes visitors, shows what you sell and sends them to your WhatsApp.' },
  { id: 'crm', pt: 'Sistema / CRM', en: 'System / CRM', dPt: 'Criamos CRMs, painéis e sistemas sob medida. Um exemplo é a MZ Clinic: agenda, prontuário e atendimento com IA.', dEn: 'We build custom CRMs, dashboards and systems. MZ Clinic is one example: scheduling, records and AI support.' },
  { id: 'ia', pt: 'IA no WhatsApp', en: 'AI on WhatsApp', dPt: 'Automatizamos o atendimento com IA no WhatsApp. Temos o CaroZap, nosso CRM com IA para atender em escala.', dEn: 'We automate customer service with AI on WhatsApp. CaroZap is our own AI CRM for support at scale.' },
  { id: 'marca', pt: 'Identidade e posicionamento', en: 'Brand and positioning', dPt: 'Cuidamos de identidade, posicionamento e narrativa, para a sua marca ser percebida do jeito certo.', dEn: 'We handle identity, positioning and narrative, so your brand is perceived the right way.' },
  { id: 'nsei', pt: 'Ainda não sei', en: 'Not sure yet', dPt: 'Sem problema. A gente entende o seu negócio primeiro e indica o caminho.', dEn: 'No problem. We learn about your business first and recommend the way forward.' },
];
const nomeNec = (n) => (emIngles() ? n.en : n.pt);
function menu() {
  return opcoes([
    ...NECESSIDADES.map((n) => ({ t: nomeNec(n), f: () => explicar(n) })),
    { t: t('Ver trabalhos', 'See our work'), f: trabalhos },
  ]);
}
function explicar(n) {
  pedido.necessidade = n.pt;
  dizer(emIngles() ? n.dEn : n.dPt, () => opcoes([
    { t: t('Quero um orçamento', 'I want a quote'), classe: 'forte', f: () => perguntar(0) },
    { t: t('Ver trabalhos', 'See our work'), f: trabalhos },
    { t: t('Outra coisa', 'Something else'), f: () => dizer(t('Claro. O que você quer construir?', 'Sure. What would you like to build?'), menu) },
  ]));
}
function trabalhos() {
  dizer(t('Olha alguns que já entregamos:', 'Here are some projects we delivered:'), () => opcoes([
    { t: 'TodaVidaFutsal', href: 'https://todavidafutsal.com.br/bio' },
    { t: 'Mundi TKR', href: 'https://mundimercantil.com.br/' },
    { t: 'MZ Clinic', href: 'https://mariahzibetti.com.br/' },
    { t: 'EGM Energia Solar', href: 'https://www.egmenergiasolar.com.br/' },
    { t: 'Mona Modas', href: 'https://www.modasmona.com.br/' },
    { t: 'Camila Rocha', href: 'https://geracaodoestilo.eusoucamilarocha.com.br/links' },
    { t: t('Quero um assim', 'I want one like that'), classe: 'forte', f: () => perguntar(0) },
  ]));
}

const PASSOS = [
  { chave: 'perfil', pt: 'Qual é o seu segmento? Pode tocar ou escrever.', en: 'What is your industry? Tap or type.', op: [['Comércio e varejo', 'Retail'], ['Serviços', 'Services'], ['Saúde e estética', 'Health and beauty'], ['Esporte', 'Sports'], ['Indústria', 'Industry'], ['Educação', 'Education'], ['Marca pessoal', 'Personal brand'], ['Outro', 'Other']] },
  { chave: 'necessidade', pt: 'O que você precisa construir?', en: 'What do you need to build?', op: NECESSIDADES.map((n) => [n.pt, n.en]) },
  { chave: 'prazo', pt: 'E para quando?', en: 'And by when?', op: [['Urgente', 'Urgent'], ['Próximos 30 dias', 'Next 30 days'], ['Em 2 a 3 meses', 'In 2 to 3 months'], ['Só pesquisando', 'Just looking']] },
];
let passo = -1;   // pergunta do orçamento em aberto
function perguntar(i) {
  compacto(true);
  const p = PASSOS[i];
  if (!p) { passo = -1; return contato(); }
  if (pedido[p.chave]) return perguntar(i + 1);
  passo = i;
  dizer(emIngles() ? p.en : p.pt, () => opcoes(p.op.map(([pt, en]) => ({
    t: emIngles() ? en : pt,
    f: () => { if (pt === 'Outro') return dizer(t('Qual é o seu segmento? Escreva aqui embaixo.', 'What is your industry? Type it below.')); pedido[p.chave] = pt; perguntar(i + 1); },
  }))));
}
function enviarPainel(dados) {
  if (!producao) { console.info('[agente] teste: pedido não enviado ao painel', dados); return; }
  const corpo = JSON.stringify(dados);
  try { if (navigator.sendBeacon && navigator.sendBeacon(`${PAINEL}/api/leads`, new Blob([corpo], { type: 'text/plain' }))) return; } catch {}
  fetch(`${PAINEL}/api/leads`, { method: 'POST', body: corpo, mode: 'no-cors', keepalive: true }).catch(() => {});
}
function contato() {
  const cupom = (params.get('cupom') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 20);
  dizer(t('Perfeito! Deixa o seu contato que a gente segue pelo WhatsApp:', 'Great! Leave your contact and we will continue on WhatsApp:'), () => {
    const f = cria('form', 'formulario', `<input class="mel" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
      <input name="nome" placeholder="${t('Seu nome *', 'Your name *')}" autocomplete="name" maxlength="120">
      <input name="empresa" placeholder="${t('Empresa ou @ do Instagram', 'Company or Instagram handle')}" autocomplete="organization" maxlength="120">
      <input name="wa" type="tel" inputmode="tel" placeholder="${t('WhatsApp com DDD *', 'WhatsApp number *')}" autocomplete="tel" maxlength="30">
      <input name="email" type="email" placeholder="${t('E-mail (opcional)', 'E-mail (optional)')}" autocomplete="email" maxlength="160">
      <input name="cupom" placeholder="${t('Cupom (opcional)', 'Coupon (optional)')}" maxlength="20" value="${esc(cupom)}">
      <div class="erro" role="alert" hidden></div>
      <button class="enviar" type="submit">${t('Enviar e abrir o WhatsApp', 'Send and open WhatsApp')}</button>
      <small>${t('Seus dados vão só para o time da CA.RO te responder.', 'Your details go only to the CA.RO team so we can reply.')}</small>`);
    f.noValidate = true;
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = (n) => f.elements[n].value.trim();
      const nome = v('nome'), emp = v('empresa'), wa = v('wa'), mail = v('email'), cup = v('cupom').toUpperCase(), digitos = wa.replace(/\D/g, '');
      const msg = !nome ? t('Informe seu nome.', 'Please tell us your name.')
        : /@/.test(nome) ? t('Aqui vai só o seu nome. O e-mail pode ir no campo abaixo.', 'Name only here. The e-mail goes below.')
        : /^[\d\s().+-]+$/.test(nome) ? t('Aqui vai o seu nome, não o número.', 'Your name here, not the number.')
        : digitos.length < 10 || digitos.length > 15 ? t('Informe um WhatsApp válido, com DDD.', 'Please enter a valid WhatsApp number.')
        : mail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail) ? t('Esse e-mail parece incompleto. Confira ou deixe em branco.', 'That e-mail looks incomplete.') : '';
      const erro = f.querySelector('.erro');
      if (msg) { erro.textContent = msg; erro.hidden = false; return; }
      const linhas = [`Olá, CA.RO! Vim pel${ORIGEM === 'Chat Site' ? 'o site' : 'a bio'} e quero iniciar um projeto.`, `Nome: ${nome}`];
      if (emp) linhas.push(`Empresa: ${emp}`);
      linhas.push(`WhatsApp: ${wa}`);
      if (mail) linhas.push(`E-mail: ${mail}`);
      linhas.push(`Segmento: ${pedido.perfil || 'não informado'}`, `Preciso de: ${pedido.necessidade || 'não informado'}`, `Prazo: ${pedido.prazo || 'não informado'}`);
      if (pedido.recado) linhas.push(`Recado: ${pedido.recado}`);
      if (cup) linhas.push(`Cupom: ${cup}`);
      // o pedido é gravado no painel ANTES de abrir o WhatsApp: não se perde se a pessoa não mandar a mensagem
      enviarPainel({ origin: ORIGEM, name: nome, company: emp, contact: wa, email: mail, message: linhas.join('\n'), quiz: { profile: pedido.perfil || '', goal: pedido.necessidade || '', timeframe: pedido.prazo || '' }, website: v('website') });
      contar('Chat dados enviados'); contar('Chat concluído');
      f.remove();
      minha([nome, emp, wa, mail].filter(Boolean).join('\n'));
      const url = linkZap(linhas.join('\n'));
      alegrar(2600); acenar();
      dizer(t(`Prontinho, ${nome.split(' ')[0]}! Estou abrindo o WhatsApp. Se não abrir, toque abaixo.`, `All set, ${nome.split(' ')[0]}! Opening WhatsApp. If it does not open, tap below.`), () => opcoes([{ t: t('Abrir o WhatsApp', 'Open WhatsApp'), classe: 'zap', href: url }]));
      const win = window.open(url, '_blank'); if (win) win.opener = null;
    });
    return f;
  });
}

// o que a pessoa escreve
function entender(texto) {
  const q = limpar(texto);
  if (passo >= 0 && !/\?|preco|valor|quanto|prazo|demora|whats|quem|onde|trabalho|portfolio/.test(q) && texto.length <= 60) {
    const i = passo; pedido[PASSOS[i].chave] = texto; return perguntar(i + 1);
  }
  const volta = () => opcoes([{ t: t('Quero um orçamento', 'I want a quote'), classe: 'forte', f: () => perguntar(0) }, falarZap(), { t: t('Ver opções', 'See options'), f: () => dizer(t('O que você quer construir?', 'What would you like to build?'), menu) }]);
  const diz = (pt, en, extra = volta) => dizer(t(pt, en), extra);
  const nec = (id) => explicar(NECESSIDADES.find((n) => n.id === id));
  if (/^(oi+|ola|bom dia|boa tarde|boa noite|e ai|opa|hello|hi|hey)\b/.test(q) && q.length < 20) { acenar(); return diz('Oi! Que bom te ver. O que você quer construir?', 'Hi! Nice to see you. What would you like to build?', menu); }
  if (/obrigad|valeu|thank/.test(q)) { alegrar(1800); return diz('Eu que agradeço! Qualquer coisa é só chamar.', 'My pleasure! Call me anytime.', null); }
  if (/preco|valor|quanto|custa|orcamento|price|cost|quote/.test(q)) return diz('O valor depende do que você precisa. Respondendo três perguntas rápidas, o time já te passa a proposta pelo WhatsApp.', 'Pricing depends on what you need. Answer three quick questions and the team sends you a proposal on WhatsApp.');
  if (/prazo|demora|quanto tempo|how long/.test(q)) return diz('O prazo depende do projeto. Me conta o que é que o time confirma a data.', 'Timing depends on the project. Tell me about it and the team confirms the date.');
  if (/trabalho|portfolio|cases?\b|exemplo|clientes|work|example/.test(q)) return trabalhos();
  if (/whats|contato|telefone|humano|pessoa|atendente|falar com|contact|talk/.test(q)) return diz('Claro. Pode chamar o time direto:', 'Sure. You can reach the team directly:', () => opcoes([falarZap()]));
  if (/instagram/.test(q)) return diz('Nosso Instagram é o @carotechgroup.', 'Our Instagram is @carotechgroup.', () => opcoes([{ t: '@carotechgroup', href: 'https://www.instagram.com/carotechgroup/' }]));
  if (/cupom|desconto|coupon/.test(q)) return diz('Veio pela TodaVidaFutsal? Use o cupom CAROTF.', 'Came from TodaVidaFutsal? Use coupon CAROTF.');
  if (/carozap/.test(q)) return diz('CaroZap é o nosso CRM com IA para atendimento via WhatsApp em escala.', 'CaroZap is our AI CRM for WhatsApp support at scale.', () => opcoes([{ t: 'carozap.com.br', href: 'https://carozap.com.br/' }, { t: t('Quero conhecer', 'I want it'), classe: 'forte', f: () => { pedido.necessidade = 'CaroZap'; perguntar(0); } }]));
  if (/prontia|estilo/.test(q)) return diz('PRONTIA é a nossa consultoria de estilo por IA, direto no WhatsApp.', 'PRONTIA is our AI style consulting, right on WhatsApp.');
  if (/clinic|clinica|tricolog|estetica/.test(q)) return diz('Para clínicas temos o Caro Clinic OS: gestão inteligente para estética e tricologia.', 'For clinics we have Caro Clinic OS: smart management for aesthetics and trichology.', () => opcoes([{ t: t('Quero conhecer', 'I want it'), classe: 'forte', f: () => { pedido.necessidade = 'Caro Clinic OS'; pedido.perfil = 'Saúde e estética'; perguntar(0); } }, falarZap()]));
  if (/\bbio\b|link/.test(q)) return nec('bio');
  if (/\bsite|landing|pagina|loja virtual|website/.test(q)) return nec('site');
  if (/crm|sistema|painel|app|aplicativo|system/.test(q)) return nec('crm');
  if (/\bia\b|inteligencia|robo|agente|chat|automa|\bai\b|bot/.test(q)) return nec('ia');
  if (/marca|logo|identidade|posicion|brand/.test(q)) return nec('marca');
  if (/quem (e|sao)|caro|o que (voces )?fazem|servico|empresa|about|what do you/.test(q)) return diz('A CA.RO é um estúdio de tecnologia, posicionamento e inteligência digital, para empresas de todos os segmentos.', 'CA.RO is a technology, positioning and digital intelligence studio for businesses in any industry.', menu);
  if (/onde|cidade|endereco|where/.test(q)) return diz('Somos de Alphaville e atendemos online.', 'We are based in Alphaville and work online.');
  pedido.recado = texto.slice(0, 160);
  return diz('Essa eu passo para o time responder direitinho. Quer deixar seu contato ou chamar agora?', 'I will let the team answer that one properly. Leave your contact or reach us now?');
}

function comecar(necessidade) {
  geracao++; fila = Promise.resolve(); conversa.innerHTML = ''; pedido = {}; passo = -1; humor.pensa = false;
  compacto(false);
  if (necessidade) {
    pedido.necessidade = necessidade;
    if (/Clinic/.test(necessidade)) pedido.perfil = 'Saúde e estética';
    minha(t(`Tenho interesse em: ${necessidade}`, `I am interested in: ${necessidade}`));
    dizer(t('Ótima escolha! São três perguntas rápidas.', 'Great choice! Just three quick questions.'));
    return perguntar(0);
  }
  dizer(t('Oi! Eu sou o agente da CA.RO. 👋\nO que você quer construir?', 'Hi! I am the CA.RO agent. 👋\nWhat would you like to build?'), menu);
}

/* ============================ abrir e fechar ============================ */
let voltarPara = null, relogioBalao = 0;
const visto = () => { try { return sessionStorage.getItem('caro-agente'); } catch { return null; } };
const marcarVisto = () => { try { sessionStorage.setItem('caro-agente', '1'); } catch {} };
function textos() {
  $('.estado').textContent = t('online · respostas automáticas', 'online · automated replies');
  entrada.placeholder = t('Escreva sua pergunta', 'Type your question');
}
function abrir(necessidade, sozinho) {
  textos(); balao.hidden = true; clearTimeout(relogioBalao);
  voltarPara = document.activeElement;
  raiz.classList.add('aberta'); marcarVisto();
  if (necessidade || !conversa.children.length) comecar(necessidade);
  if (!sozinho) contar('Chat aberto');
  setTimeout(() => { acenar(); alegrar(700); }, 450);
}
function fechar() {
  raiz.classList.remove('aberta'); raiz.classList.remove('teclado'); entrada.blur(); marcarVisto();
  agendarBalao(9000);
  if (voltarPara && voltarPara.focus && voltarPara !== document.body) voltarPara.focus({ preventScroll: true });
}
const CHAMADAS = () => [t('Oi! Posso te ajudar? 👋', 'Hi! Can I help? 👋'), t('Quer um site que atende sozinho?', 'Want a website that replies by itself?'), t('Me conta sua ideia 😉', 'Tell me your idea 😉')];
let vez = 0;
function agendarBalao(ms) {
  clearTimeout(relogioBalao);
  relogioBalao = setTimeout(() => {
    if (aberta()) return;
    balao.textContent = CHAMADAS()[vez++ % 3]; balao.hidden = false; acenar(); falar(900);
    relogioBalao = setTimeout(() => { balao.hidden = true; if (vez < 3) agendarBalao(14000); }, 5500);
  }, ms);
}

function ligar() {
  document.body.appendChild(host);
  if (eu && eu.dataset.base) raiz.style.setProperty('--chamar-base', eu.dataset.base);
  roboChamar = criarRobo($('.chamar .rosto'), [70, -10, 880, 660], false);
  roboChamar.visivel = () => !aberta();
  roboPalco = criarRobo($('.robo'), INTEIRO.slice(), true);
  roboPalco.visivel = aberta;
  $('.chamar .rosto').addEventListener('click', () => abrir());
  balao.addEventListener('click', () => abrir());
  $('.x').addEventListener('click', fechar);
  $('.fundo').addEventListener('click', fechar);
  $('.robo').addEventListener('click', () => {
    if (janela.classList.contains('compacto')) return compacto(false);
    humor.piscadela = agora() + 380; acenar(); falar(600);
  });
  $('.escrever').addEventListener('submit', (e) => {
    e.preventDefault();
    const v = entrada.value.trim(); if (!v) return;
    entrada.value = ''; compacto(true); minha(v); entender(v);
  });
  entrada.addEventListener('input', () => { humor.olharX = Math.min(.7, entrada.value.length / 30 - .5); humor.olharY = 1; humor.mexeuEm = agora(); });
  entrada.addEventListener('focus', () => compacto(true));
  // quem sobe a conversa para ler recebe mais espaço
  conversa.addEventListener('scroll', () => { if (conversa.scrollHeight - conversa.clientHeight > 120) compacto(true); }, { passive: true });
  // a rolagem e o teclado de dentro do agente não mexem no site que está atrás
  ['wheel', 'touchmove'].forEach((n) => host.addEventListener(n, (e) => e.stopPropagation(), { passive: true }));
  host.addEventListener('keydown', (e) => { if (e.key === 'Escape') fechar(); e.stopPropagation(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && aberta()) fechar(); });
  if (window.visualViewport) {
    const ajustar = () => {
      const v = visualViewport, escondido = Math.max(0, innerHeight - v.height - v.offsetTop);
      raiz.classList.toggle('teclado', aberta() && escondido > 120);
      raiz.style.setProperty('--teclado', `${escondido}px`);
      raiz.style.setProperty('--visivel', `${v.height}px`);
    };
    visualViewport.addEventListener('resize', ajustar);
    visualViewport.addEventListener('scroll', ajustar);
  }
  textos();
  requestAnimationFrame(quadro);
  if (visto()) return agendarBalao(6000);
  const entrar = () => { if (!aberta() && !visto()) abrir(null, true); };
  setTimeout(() => {
    if (!document.hidden) return entrar();
    document.addEventListener('visibilitychange', function volta() { if (!document.hidden) { document.removeEventListener('visibilitychange', volta); setTimeout(entrar, 700); } });
  }, ENTRA_EM);
}

window.CaroAgente = { abrir, fechar };
if (document.body) ligar(); else addEventListener('DOMContentLoaded', ligar);
})();
