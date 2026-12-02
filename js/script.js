// Pegando o botão do menu hamburguer pelo ID
const btnMenu = document.getElementById("btn-menu");

// Pegando o elemento do menu de navegação pelo ID
const navMenu = document.getElementById("nav-menu");

// Adicionando um evento de clique no botão do menu
btnMenu.addEventListener("click", () => {
  // Alterna a classe "active" no menu — se não tem, adiciona; se tem, remove
  // O toggle() retorna true se adicionou, false se removeu
  const isOpen = navMenu.classList.toggle("active");

  // Atualiza o atributo aria-expanded com true ou false
  // Isso informa leitores de tela se o menu está aberto ou fechado
  btnMenu.setAttribute("aria-expanded", isOpen);

  // O nome do botão acompanha a ação que ele vai fazer
  btnMenu.setAttribute("aria-label", isOpen ? "Fechar menu" : "Abrir menu");

  // Troca o ícone dependendo do estado do menu:
  // Se abriu (isOpen = true) → mostra o X (fa-xmark)
  // Se fechou (isOpen = false) → mostra o hamburguer (fa-bars)
  btnMenu.querySelector("i").className = isOpen
    ? "fa-solid fa-xmark"
    : "fa-solid fa-bars";
});

// Pegando todos os links dentro do menu de navegação
// querySelectorAll retorna uma lista com todos os elementos encontrados
document.querySelectorAll("#nav-menu a").forEach((link) => {
  // Para cada link, adiciona um evento de clique
  link.addEventListener("click", () => {
    // Remove a classe "active" do menu, fechando ele
    navMenu.classList.remove("active");

    // Atualiza o aria-expanded para false, pois o menu foi fechado
    btnMenu.setAttribute("aria-expanded", false);
    btnMenu.setAttribute("aria-label", "Abrir menu");

    // Volta o ícone para o hamburguer ao fechar o menu pelo link
    btnMenu.querySelector("i").className = "fa-solid fa-bars";
  });
});

// Função usada pelos observadores: adiciona ou remove a classe "show"
// entries é a lista de elementos observados que mudaram de estado
function alternarShow(entries) {
  entries.forEach((entry) => {
    // Se o elemento está visível na tela...
    if (entry.isIntersecting) {
      // Adiciona a classe "show", que aplica a animação de entrada
      entry.target.classList.add("show");
    } else {
      // Se saiu da tela, remove a classe "show"
      // Isso faz o efeito de saída e a animação acontece de novo ao voltar
      // (o movimento fica no filho da seção, ver .secao > * no style.css)
      entry.target.classList.remove("show");
    }
  });
}

// Criando um observador de interseção
// Ele "observa" elementos e detecta quando eles entram ou saem da tela
// threshold define o quanto do elemento precisa estar visível para
// disparar a animação (20% nesse caso)
const myObserver = new IntersectionObserver(alternarShow, { threshold: 0.2 });

// Observador das seções de habilidades, experiência, certificados e projetos, para a animação começar
// mais tarde.
// rootMargin encolhe a "tela" que o observer considera: com -15% embaixo,
// a seção só conta como visível quando o topo dela passa de 85% da altura
// da tela (antes era -30%, mas o conteúdo demorava a aparecer). Usei rootMargin em vez de um threshold maior porque no celular
// a seção é mais alta que a tela e nunca chegaria a 50% visível.
const observerTardio = new IntersectionObserver(alternarShow, {
  rootMargin: "0px 0px -15% 0px",
});


// Pegando todos os elementos com a classe "secao"
const secao = document.querySelectorAll(".secao");

// Mandando o observador certo monitorar cada seção
// (o "Sobre mim" não tem a classe "secao" e é observado à parte; usa o
// observador tardio para a entrada acontecer mais perto do meio da tela)
observerTardio.observe(document.getElementById("sobre"));

secao.forEach((element) => {
  if (
    element.id === "habilidades" ||
    element.id === "experiencia" ||
    element.id === "certificados" ||
    element.id === "container-projetos"
  ) {
    observerTardio.observe(element);
  } else {
    myObserver.observe(element);
  }
});

// ============================================================
// LINKS DO MENU (#sobre, #container-projetos...)
// Em vez do pulo padrão do navegador, calculamos a posição da seção
// descontando o header fixo (senão o título ficaria escondido atrás dele)
// e mostramos a seção já pronta, sem a animação de entrada.
// ============================================================

// Soma o offsetTop de cada elemento pai até chegar no topo da página
function posicaoNaPagina(elemento) {
  let topo = 0;
  let atual = elemento;

  while (atual) {
    topo += atual.offsetTop;
    atual = atual.offsetParent;
  }

  return topo;
}

// Espaço que o header fixo ocupa no topo da tela (mais uma folga de 16px).
// Os pulos do menu param abaixo dele, senão o título da seção ficaria
// escondido atrás do header.
function espacoDoHeader() {
  const header = document.querySelector(".site-header");
  return header ? header.getBoundingClientRect().bottom + 16 : 0;
}

// Esmaecimento no topo (body::before no CSS): informa onde o header termina
// e liga a camada só depois que a página rola um pouco
function atualizarEsmaecimento() {
  const header = document.querySelector(".site-header");
  if (!header) return;
  const raiz = document.documentElement;
  raiz.style.setProperty("--header-fim", `${header.getBoundingClientRect().bottom}px`);
  raiz.classList.toggle("pagina-rolada", window.scrollY > 10);
}

window.addEventListener("scroll", atualizarEsmaecimento, { passive: true });
window.addEventListener("resize", atualizarEsmaecimento);
atualizarEsmaecimento();

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (evento) => {
    const alvo = document.querySelector(link.getAttribute("href"));
    if (!alvo) return;

    evento.preventDefault();

    let topo;

    if (alvo.id === "container-apresentacao") {
      // logo / Início: volta para o topo da página
      topo = 0;
    } else {
      const margem = parseFloat(getComputedStyle(alvo).scrollMarginTop) || 0;
      topo = posicaoNaPagina(alvo) - margem - espacoDoHeader();
    }

    // "instant" pula direto para a seção. Com "smooth" a página rolava
    // passando por todas as seções do meio, e cada uma fazia a animação de
    // entrada no caminho até o destino.
    // (o html tem scroll-behavior: smooth no CSS; "instant" ignora isso)
    // Mostra a seção de destino já pronta, sem a animação de entrada.
    // Sem isso, depois do pulo ela ainda vinha deslizando da lateral e
    // desfocada, e parecia fora do lugar (principalmente no celular).
    // A classe "sem-transicao" desliga as transições por um instante.
    document.documentElement.classList.add("sem-transicao");
    [alvo, ...alvo.querySelectorAll(".secao, #sobre")]
      .filter((el) => el.matches(".secao, #sobre"))
      .forEach((el) => el.classList.add("show"));

    window.scrollTo({ top: topo, behavior: "instant" });

    // dois quadros depois as transições voltam ao normal
    requestAnimationFrame(() =>
      requestAnimationFrame(() =>
        document.documentElement.classList.remove("sem-transicao"),
      ),
    );

    // Acessibilidade: leva também o foco do teclado para a seção (ela tem
    // tabindex="-1" no HTML). Sem isso, quem navega com Tab ou leitor de
    // tela continuaria no menu. preventScroll evita uma segunda rolagem.
    alvo.focus({ preventScroll: true });

    // Atualiza o endereço (#sobre...) sem pular a página
    history.replaceState(null, "", link.getAttribute("href"));
  });
});

// ============================================================
// CARROSSEL DE CERTIFICADOS
// A lista rola sozinha na horizontal (overflow + scroll-snap no CSS),
// então no celular já dá para arrastar com o dedo. Aqui o JS só:
//   - faz as setas rolarem um card para o lado;
//   - cria os indicadores (bolinhas), um por posição possível;
//   - atualiza o contador e desliga a seta no começo e no fim.
// ============================================================
const listaCertificados = document.getElementById("certificados-lista");

if (listaCertificados) {
  const btnAnterior = document.getElementById("certificados-anterior");
  const btnProximo = document.getElementById("certificados-proximo");
  const contador = document.getElementById("certificados-contador");
  const areaIndicadores = document.getElementById("certificados-indicadores");
  const totalCertificados = listaCertificados.children.length;

  // Distância de um card para o próximo (largura do card + espaço entre eles)
  function passoCarrossel() {
    const card = listaCertificados.children[0];
    const gap = parseFloat(getComputedStyle(listaCertificados).columnGap) || 0;
    return card.offsetWidth + gap;
  }

  // Quantos cards cabem inteiros na tela (1, 2 ou 3, conforme o CSS)
  function cardsPorVez() {
    return Math.max(
      1,
      Math.round(listaCertificados.clientWidth / passoCarrossel()),
    );
  }

  // Quantas posições existem (com 3 por vez e 7 cards: 5 posições)
  function totalPosicoes() {
    return totalCertificados - cardsPorVez() + 1;
  }

  // Posição atual, calculada pela rolagem da lista. No fim da lista a
  // rolagem não chega a um passo inteiro, então tratamos o fim à parte.
  function posicaoAtual() {
    const fimDaRolagem =
      listaCertificados.scrollWidth - listaCertificados.clientWidth;
    if (listaCertificados.scrollLeft >= fimDaRolagem - 2) {
      return totalPosicoes() - 1;
    }
    return Math.round(listaCertificados.scrollLeft / passoCarrossel());
  }

  function irParaPosicao(posicao) {
    const limite = totalPosicoes() - 1;
    const destino = Math.min(Math.max(posicao, 0), limite);
    listaCertificados.scrollTo({ left: destino * passoCarrossel() });
  }

  // Recria as bolinhas só quando o número de posições muda (ex.: girar
  // o celular ou redimensionar a janela)
  function criarIndicadores() {
    const quantidade = totalPosicoes();
    if (areaIndicadores.children.length === quantidade) return;

    areaIndicadores.innerHTML = "";
    for (let i = 0; i < quantidade; i++) {
      const bolinha = document.createElement("button");
      bolinha.type = "button";
      bolinha.className = "indicador";
      bolinha.setAttribute("aria-label", `Ir para a posição ${i + 1}`);
      bolinha.addEventListener("click", () => irParaPosicao(i));
      areaIndicadores.appendChild(bolinha);
    }
  }

  function atualizarCarrossel() {
    criarIndicadores();

    const atual = posicaoAtual();
    const porVez = cardsPorVez();
    const ultima = totalPosicoes() - 1;

    [...areaIndicadores.children].forEach((bolinha, i) => {
      bolinha.setAttribute("aria-current", i === atual ? "true" : "false");
    });

    btnAnterior.disabled = atual === 0;
    btnProximo.disabled = atual === ultima;

    const primeiro = atual + 1;
    const ultimoVisivel = Math.min(atual + porVez, totalCertificados);
    contador.textContent =
      porVez === 1
        ? `${primeiro} de ${totalCertificados}`
        : `Mostrando ${primeiro}–${ultimoVisivel} de ${totalCertificados}`;
  }

  btnAnterior.addEventListener("click", () => irParaPosicao(posicaoAtual() - 1));
  btnProximo.addEventListener("click", () => irParaPosicao(posicaoAtual() + 1));

  // Atualiza no máximo uma vez por quadro durante a rolagem
  let quadroCarrossel = false;
  listaCertificados.addEventListener(
    "scroll",
    () => {
      if (quadroCarrossel) return;
      quadroCarrossel = true;
      requestAnimationFrame(() => {
        atualizarCarrossel();
        quadroCarrossel = false;
      });
    },
    { passive: true },
  );

  window.addEventListener("resize", atualizarCarrossel);
  atualizarCarrossel();
}
