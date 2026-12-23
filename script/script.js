
document.addEventListener("DOMContentLoaded", () => {

  // CONFIGURAÇÕES
  const WHATSAPP = "5575992696445";

  const PRECO_PIX = 15.90;
  const PRECO_CARTAO = 16.73;

  // ELEMENTOS
  const menuToggle = document.getElementById("menuToggle");
  const mainNav = document.getElementById("mainNav");

  const backdrop = document.getElementById("cartBackdrop");
  const closeCart = document.getElementById("closeCart");

  const checkoutForm = document.getElementById("checkoutForm");

  const cartCount = document.getElementById("cartCount");
  const checkoutTotal = document.getElementById("checkoutTotal");

  const toast = document.getElementById("toast");

  // ANO DO RODAPÉ
  document.getElementById("year").textContent =
    new Date().getFullYear();

  // MENU MOBILE
  menuToggle.addEventListener("click", () => {
    const opened = mainNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", opened);
  });

  document.querySelectorAll(".main-nav a").forEach(link => {
    link.addEventListener("click", () => {
      mainNav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });

  
// ANIMAÇÃO AO DESCER A PÁGINA
const revealElements = document.querySelectorAll(".reveal");

if (
  "IntersectionObserver" in window &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches
) {
  const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12
  });

  revealElements.forEach(element => {
    element.classList.add("reveal-ready");
    observer.observe(element);
  });
} else {
  revealElements.forEach(element => {
    element.classList.add("visible");
  });
}


  // CARRINHO: UM ÚNICO E-BOOK
  let quantidade = 0;

  function atualizarCarrinho() {
    cartCount.textContent = quantidade;
    cartCount.style.display = quantidade > 0 ? "grid" : "none";
  }

  atualizarCarrinho();

  // ABRIR CARRINHO
  function abrirCarrinho() {
    quantidade = 1;
    atualizarCarrinho();

    backdrop.classList.add("active");
    backdrop.setAttribute("aria-hidden", "false");

    document.body.classList.add("cart-open");
  }

  // FECHAR CARRINHO
  function fecharCarrinho() {
    backdrop.classList.remove("active");
    backdrop.setAttribute("aria-hidden", "true");

    document.body.classList.remove("cart-open");
  }

  document.querySelectorAll("[data-open-cart]").forEach(button => {
    button.addEventListener("click", abrirCarrinho);
  });

  closeCart.addEventListener("click", fecharCarrinho);

  backdrop.addEventListener("click", event => {
    if (event.target === backdrop) {
      fecharCarrinho();
    }
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      fecharCarrinho();
    }
  });

  // ATUALIZAR VALOR CONFORME PAGAMENTO
  const paymentOptions = document.querySelectorAll(
    'input[name="payment"]'
  );

  paymentOptions.forEach(option => {
    option.addEventListener("change", () => {
      const preco = option.value === "pix"
        ? PRECO_PIX
        : PRECO_CARTAO;

      checkoutTotal.textContent = preco.toLocaleString(
        "pt-BR",
        {
          style: "currency",
          currency: "BRL"
        }
      );
    });
  });

  // MÁSCARA TELEFONE
  const phoneInput = document.getElementById("customerPhone");

  phoneInput.addEventListener("input", () => {
    let value = phoneInput.value.replace(/\D/g, "").slice(0, 11);

    if (value.length > 10) {
      value = value.replace(
        /^(\d{2})(\d{5})(\d{4})$/,
        "($1) $2-$3"
      );
    } else if (value.length > 6) {
      value = value.replace(
        /^(\d{2})(\d{4})(\d{0,4})$/,
        "($1) $2-$3"
      );
    } else if (value.length > 2) {
      value = value.replace(
        /^(\d{2})(\d{0,5})$/,
        "($1) $2"
      );
    }

    phoneInput.value = value;
  });

  // NOTIFICAÇÃO
  function mostrarMensagem(mensagem) {
    toast.textContent = mensagem;
    toast.classList.add("show");

    setTimeout(() => {
      toast.classList.remove("show");
    }, 3000);
  }

  // FINALIZAR PEDIDO
  checkoutForm.addEventListener("submit", event => {
    event.preventDefault();

    const nome = document.getElementById("customerName").value.trim();

    const telefone = phoneInput.value.trim();

    const email = document.getElementById("customerEmail").value.trim();

    const pagamentoSelecionado = document.querySelector(
      'input[name="payment"]:checked'
    );

    // VALIDAR PAGAMENTO
    if (!pagamentoSelecionado) {
      mostrarMensagem("Selecione uma forma de pagamento.");
      return;
    }

    const pagamento = pagamentoSelecionado.value;

    // VALIDAR TELEFONE
    const numeroTelefone = telefone.replace(/\D/g, "");

    if (numeroTelefone.length < 10) {
      mostrarMensagem("Informe um telefone válido.");
      phoneInput.focus();
      return;
    }

    // PAGAMENTO
    const formaPagamento = pagamento === "pix"
      ? "PIX à vista"
      : "Cartão de crédito";

    const valor = pagamento === "pix"
      ? PRECO_PIX
      : PRECO_CARTAO;

    const valorFormatado = valor.toLocaleString(
      "pt-BR",
      {
        style: "currency",
        currency: "BRL"
      }
    );

    // MENSAGEM DO PEDIDO
    const mensagem = `
Olá! Gostaria de finalizar meu pedido do e-book.

*PRODUTO:*
Método Rotina Organizada
Quantidade: 1 e-book digital

*DADOS DO CLIENTE:*
Nome: ${nome}
Telefone: ${telefone}
E-mail: ${email}

*PAGAMENTO:*
Forma escolhida: ${formaPagamento}
Valor total: ${valorFormatado}

Produto digital, sem frete.
Aguardo as orientações para pagamento e recebimento do material.
    `.trim();

    const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensagem)}`;

    // ABRIR WHATSAPP
    const novaAba = window.open(url, "_blank");

    if (!novaAba) {
      window.location.href = url;
    }

  });

});
