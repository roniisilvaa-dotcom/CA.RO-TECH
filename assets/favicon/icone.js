// Favicon: CA.RO in one line. A light runs through it and each letter grows as it passes.
const LADO = 64;
const LARGURA = 58;
const QUADROS = 28;
const PASSO_MS = 95;
const PAUSA_MS = 1500;
const CLARO = [245, 245, 245];
const OURO = [240, 182, 58];

// x where each letter starts, its width, and its path in the brand drawing (y centre 183)
const letras = [
  { x: 32, largo: 261, traco: "M293 61A150 167 0 1 0 293 303" },
  { x: 342, largo: 276, traco: "M342 356 480 16 618 356" },
  { largo: 66 },
  { x: 798, largo: 236, traco: "M806 356V88M798 16h130a90 90 0 0 1 0 180l-78 2 164 158" },
  { x: 1077, largo: 336, traco: "M1245 15a168 167 0 1 1-.1 0Z" },
].map((letra) => ({ ...letra, forma: letra.traco && new Path2D(letra.traco) }));
const VAO = 88;

function pinta(pincel, avanco) {
  const foco = -1.4 + avanco * (letras.length + 1.8);
  const forcas = letras.map((_, i) => {
    const longe = Math.abs(i - foco) / 1.4;
    return longe < 1 ? Math.cos((longe * Math.PI) / 2) ** 2 : 0;
  });
  const tamanhos = forcas.map((forca) => 1 + forca * 1.1);
  const total = letras.reduce((soma, { largo }, i) => soma + largo * tamanhos[i], VAO * (letras.length - 1));
  const escala = LARGURA / total;
  pincel.clearRect(0, 0, LADO, LADO);
  pincel.fillStyle = "#0a0a0a";
  pincel.beginPath();
  pincel.roundRect(0, 0, LADO, LADO, 14);
  pincel.fill();
  pincel.lineJoin = "round";
  let x = (LADO - LARGURA) / 2;
  letras.forEach((letra, i) => {
    const forca = forcas[i];
    const tamanho = escala * tamanhos[i];
    if (letra.forma) {
      const altura = tamanho * 1.55;
      const forma = new Path2D();
      forma.addPath(letra.forma, { a: tamanho, b: 0, c: 0, d: altura, e: x - letra.x * tamanho, f: 32 - 186 * altura });
      pincel.lineWidth = 3.5 + forca * 1.6;
      pincel.strokeStyle = `rgb(${CLARO.map((cor, n) => Math.round(cor + (OURO[n] - cor) * forca))})`;
      pincel.stroke(forma);
    } else {
      pincel.fillStyle = `rgb(${OURO})`;
      pincel.beginPath();
      pincel.arc(x + (letra.largo * tamanho) / 2, 40.5 - forca * 13, 2.5 + forca * 1.6, 0, Math.PI * 2);
      pincel.fill();
    }
    x += letra.largo * tamanho + VAO * escala;
  });
}

function anima(icone) {
  const parado = icone.href;
  const tela = document.createElement("canvas");
  tela.width = LADO;
  tela.height = LADO;
  const pincel = tela.getContext("2d");
  const quadros = Array.from({ length: QUADROS }, (_, i) => {
    pinta(pincel, i / (QUADROS - 1));
    return tela.toDataURL("image/png");
  });
  let atual = 0;
  let relogio;
  const passa = () => {
    icone.href = quadros[atual];
    atual = (atual + 1) % QUADROS;
    relogio = setTimeout(passa, atual ? PASSO_MS : PAUSA_MS);
  };
  const decide = () => {
    clearTimeout(relogio);
    if (document.hidden) {
      atual = 0;
      icone.href = parado;
    } else passa();
  };
  document.addEventListener("visibilitychange", decide);
  decide();
}

const icone = document.querySelector('link[rel="icon"]');
if (icone && !matchMedia("(prefers-reduced-motion: reduce)").matches) addEventListener("load", () => anima(icone));
