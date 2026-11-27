const API_BASE_URL = window.API_BASE_URL || 'http://localhost:3000';

const messageElement = document.querySelector('#message');

async function requisicaoAPI(caminho, options = {}) {
  const resposta = await fetch(`${API_BASE_URL}${caminho}`, options);
  const conteudo = await resposta.text();

  let dados = null;

  if (conteudo) {
    try {
      dados = JSON.parse(conteudo);
    } catch {
      dados = conteudo;
    }
  }

  if (!resposta.ok) {
    const detalheBruto = dados?.message;
    const detalhe = Array.isArray(detalheBruto)
      ? detalheBruto.join(', ')
      : detalheBruto || `Erro HTTP ${resposta.status} na comunicação com a API`;

    throw new Error(detalhe);
  }

  return dados;
}

function mostrarMensagem(texto, tipo = 'info') {
  if (!messageElement) return;

  messageElement.textContent = texto;
  messageElement.className = 'message';

  if (tipo === 'sucesso') {
    messageElement.classList.add('message-sucesso');
  } else if (tipo === 'erro') {
    messageElement.classList.add('message-erro');
  }
}

function criarBotao(texto, classe, acao, desabilitado = false) {
  const botao = document.createElement('button');

  botao.type = 'button';
  botao.textContent = texto;
  botao.className = classe;
  botao.disabled = desabilitado;

  botao.addEventListener('click', acao);

  return botao;
}
