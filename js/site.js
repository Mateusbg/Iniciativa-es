(function () {
  var botao = document.querySelector(".nav-toggle");
  var menu = document.querySelector("#menu");

  if (botao && menu) {
    botao.addEventListener("click", function () {
      var aberto = menu.classList.toggle("is-open");
      botao.setAttribute("aria-expanded", aberto ? "true" : "false");
    });
  }

  var ano = document.querySelector("[data-ano]");
  if (ano) ano.textContent = String(new Date().getFullYear());

  iniciarFeedback();

  var form = document.querySelector("[data-filtros]");
  if (!form) return;

  var fichas = Array.prototype.slice.call(document.querySelectorAll(".ficha"));
  var busca = form.querySelector("[name=q]");
  var categoria = form.querySelector("[name=cat]");
  var cidade = form.querySelector("[name=cidade]");
  var vazio = document.querySelector("[data-vazio]");
  var contagem = document.querySelector("[data-contagem]");

  function normalizar(texto) {
    return (texto || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  function aplicar() {
    var termo = normalizar(busca.value.trim());
    var cat = categoria.value;
    var cid = cidade.value;
    var total = 0;

    fichas.forEach(function (ficha) {
      var texto = normalizar(ficha.dataset.texto);
      var cidades = (ficha.dataset.cidades || "").split("|");
      var okTexto = !termo || texto.indexOf(termo) !== -1;
      var okCat = !cat || ficha.dataset.categoria === cat;
      var okCidade = !cid || cidades.indexOf("*") !== -1 || cidades.indexOf(cid) !== -1;
      var mostra = okTexto && okCat && okCidade;
      ficha.hidden = !mostra;
      if (mostra) total += 1;
    });

    if (vazio) vazio.hidden = total !== 0;
    if (contagem) {
      contagem.textContent = total === 1 ? "1 iniciativa" : total + " iniciativas";
    }
  }

  form.addEventListener("submit", function (evento) {
    evento.preventDefault();
    aplicar();
  });

  [busca, categoria, cidade].forEach(function (campo) {
    campo.addEventListener("input", aplicar);
    campo.addEventListener("change", aplicar);
  });

  var params = new URLSearchParams(window.location.search);
  if (params.get("q")) busca.value = params.get("q");
  if (params.get("cat")) categoria.value = params.get("cat");
  if (params.get("cidade")) cidade.value = params.get("cidade");
  aplicar();

  function iniciarFeedback() {
    var formFeedback = document.querySelector("[data-feedback]");
    if (!formFeedback) return;

    var lista = document.querySelector("[data-lista-feedback]");
    var vazio = document.querySelector("[data-vazio-feedback]");
    var contagem = document.querySelector("[data-contagem-feedback]");
    var status = document.querySelector("[data-status-feedback]");
    var chave = "iniciativas-es-feedback";

    function ler() {
      try {
        var dados = JSON.parse(localStorage.getItem(chave) || "[]");
        return Array.isArray(dados) ? dados : [];
      } catch (erro) {
        return [];
      }
    }

    function formatarData(iso) {
      var data = new Date(iso);
      if (Number.isNaN(data.getTime())) return "";
      return data.toLocaleString("pt-BR", {
        dateStyle: "short",
        timeStyle: "short"
      });
    }

    function mostrarStatus(texto, erro) {
      if (!status) return;
      status.textContent = texto;
      status.classList.toggle("is-erro", Boolean(erro));
    }

    function render() {
      var itens = ler();
      lista.replaceChildren();

      itens.forEach(function (item) {
        var artigo = document.createElement("article");
        artigo.className = "feedback-item";

        var nome = document.createElement("h3");
        nome.textContent = item.nome;

        var meta = document.createElement("p");
        meta.className = "feedback-meta";
        var quando = formatarData(item.data);
        meta.textContent = quando ? item.endereco + " · " + quando : item.endereco;

        var texto = document.createElement("p");
        texto.className = "feedback-texto";
        texto.textContent = item.relato;

        artigo.append(nome, meta, texto);
        lista.appendChild(artigo);
      });

      if (vazio) vazio.hidden = itens.length !== 0;
      if (contagem) {
        if (itens.length === 0) contagem.textContent = "Nenhum relato ainda";
        else if (itens.length === 1) contagem.textContent = "1 pessoa registrou o uso do site";
        else contagem.textContent = itens.length + " pessoas registraram o uso do site";
      }
    }

    formFeedback.addEventListener("submit", function (evento) {
      evento.preventDefault();
      var nome = formFeedback.nome.value.trim();
      var endereco = formFeedback.endereco.value.trim();
      var relato = formFeedback.relato.value.trim();

      if (!nome || !endereco || !relato) {
        mostrarStatus("Preencha nome, endereço e como foi a experiência.", true);
        return;
      }

      var itens = ler();
      itens.unshift({
        nome: nome.slice(0, 80),
        endereco: endereco.slice(0, 160),
        relato: relato.slice(0, 800),
        data: new Date().toISOString()
      });

      try {
        localStorage.setItem(chave, JSON.stringify(itens));
      } catch (erro) {
        mostrarStatus("Não foi possível guardar o feedback neste navegador.", true);
        return;
      }

      formFeedback.reset();
      mostrarStatus("Feedback registrado. Seu nome já aparece na lista abaixo.", false);
      render();

      var primeiro = lista.querySelector(".feedback-item");
      if (primeiro) primeiro.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });

    render();
  }
})();
