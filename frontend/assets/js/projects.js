const PROJECTS_ENDPOINT = '/projects';

const projectForm = document.querySelector('#project-form');
const projectList = document.querySelector('#project-list');
const projectSearchForm = document.querySelector('#project-search-form');
const projectSearchIdInput = document.querySelector('#project-search-id');
const projectClearSearchButton = document.querySelector('#project-clear-search');
const projectRefreshButton = document.querySelector('#project-refresh-button');

const editProjectModal = document.querySelector('#edit-project-modal');
const editProjectForm = document.querySelector('#edit-project-form');
const cancelEditProjectButton = document.querySelector('#cancel-edit-project');

function validarProjeto(nome, descricao) {
  if (!nome.trim()) {
    mostrarMensagem('Informe o nome do projeto.', 'erro');
    return false;
  }

  if (nome.length > 120) {
    mostrarMensagem('O nome do projeto deve ter no máximo 120 caracteres.', 'erro');
    return false;
  }

  if (descricao.length > 2000) {
    mostrarMensagem('A descrição do projeto deve ter no máximo 2000 caracteres.', 'erro');
    return false;
  }

  return true;
}

function renderizarProjetos(projetos) {
  projectList.innerHTML = '';

  if (!projetos || projetos.length === 0) {
    const vazio = document.createElement('p');
    vazio.textContent = 'Nenhum projeto cadastrado.';
    projectList.appendChild(vazio);
    return;
  }

  projetos.forEach((projeto) => {
    const card = document.createElement('div');
    card.className = 'item-card';

    const titulo = document.createElement('h3');
    titulo.textContent = `#${projeto.id} — ${projeto.nome}`;

    const descricao = document.createElement('p');
    descricao.textContent = `Descrição: ${projeto.descricao || 'Sem descrição'}`;

    const situacao = document.createElement('p');
    situacao.textContent = `Situação: ${projeto.ativo ? 'Ativo' : 'Inativo'}`;

    const acoes = document.createElement('div');
    acoes.className = 'item-acoes';

    const botaoEditar = criarBotao('Editar', 'btn-editar', () => abrirEdicaoProjeto(projeto));

    const botaoAlternarAtivo = criarBotao(
      projeto.ativo ? 'Desativar' : 'Ativar',
      projeto.ativo ? 'btn-processando' : 'btn-concluida',
      () => alternarAtivoProjeto(projeto),
    );

    const botaoExcluir = criarBotao('Excluir', 'btn-excluir', () => excluirProjeto(projeto.id));

    acoes.append(botaoEditar, botaoAlternarAtivo, botaoExcluir);
    card.append(titulo, descricao, situacao, acoes);
    projectList.appendChild(card);
  });
}

async function carregarProjetos() {
  try {
    const projetos = await requisicaoAPI(PROJECTS_ENDPOINT);
    renderizarProjetos(projetos);
  } catch (erro) {
    mostrarMensagem(erro.message || 'Não foi possível carregar os projetos.', 'erro');
  }
}

async function buscarProjetoPorId(id) {
  try {
    const projeto = await requisicaoAPI(`${PROJECTS_ENDPOINT}/${id}`);
    renderizarProjetos([projeto]);
    mostrarMensagem(`Projeto #${projeto.id} encontrado.`, 'sucesso');
  } catch (erro) {
    renderizarProjetos([]);
    mostrarMensagem(erro.message || 'Projeto não encontrado.', 'erro');
  }
}

async function alternarAtivoProjeto(projeto) {
  const novoStatus = !projeto.ativo;

  try {
    await requisicaoAPI(`${PROJECTS_ENDPOINT}/${projeto.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ativo: novoStatus }),
    });

    mostrarMensagem(
      `Projeto #${projeto.id} ${novoStatus ? 'ativado' : 'desativado'} com sucesso.`,
      'sucesso',
    );
    await carregarProjetos();
  } catch (erro) {
    mostrarMensagem(erro.message || 'Erro ao atualizar a situação do projeto.', 'erro');
  }
}

async function excluirProjeto(id) {
  if (!confirm(`Deseja realmente excluir o projeto #${id}?`)) {
    return;
  }

  try {
    await requisicaoAPI(`${PROJECTS_ENDPOINT}/${id}`, {
      method: 'DELETE',
    });

    mostrarMensagem(`Projeto #${id} excluído com sucesso!`, 'sucesso');
    await carregarProjetos();
  } catch (erro) {
    mostrarMensagem(erro.message || 'Não foi possível excluir o projeto.', 'erro');
  }
}

function abrirEdicaoProjeto(projeto) {
  document.querySelector('#edit-project-id').value = projeto.id;
  document.querySelector('#edit-project-nome').value = projeto.nome;
  document.querySelector('#edit-project-descricao').value = projeto.descricao;
  document.querySelector('#edit-project-ativo').checked = Boolean(projeto.ativo);

  editProjectModal.style.display = 'flex';
}

function fecharEdicaoProjeto() {
  editProjectModal.style.display = 'none';
  editProjectForm.reset();
}

projectForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const nome = document.querySelector('#project-nome').value.trim();
  const descricao = document.querySelector('#project-descricao').value.trim();
  const ativo = document.querySelector('#project-ativo').checked;

  if (!validarProjeto(nome, descricao)) {
    return;
  }

  try {
    await requisicaoAPI(PROJECTS_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nome, descricao, ativo }),
    });

    mostrarMensagem('Projeto cadastrado com sucesso!', 'sucesso');
    projectForm.reset();
    document.querySelector('#project-ativo').checked = true;
    projectSearchIdInput.value = '';
    await carregarProjetos();
  } catch (erro) {
    mostrarMensagem(erro.message || 'Não foi possível cadastrar o projeto.', 'erro');
  }
});

projectSearchForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const valor = projectSearchIdInput.value.trim();
  if (!valor) {
    mostrarMensagem('');
    await carregarProjetos();
    return;
  }

  const id = Number(valor);
  if (!Number.isInteger(id) || id < 1) {
    mostrarMensagem('Informe um ID inteiro válido para buscar o projeto.', 'erro');
    return;
  }

  await buscarProjetoPorId(id);
});

projectClearSearchButton.addEventListener('click', async () => {
  projectSearchIdInput.value = '';
  mostrarMensagem('');
  await carregarProjetos();
});

projectRefreshButton.addEventListener('click', async () => {
  projectSearchIdInput.value = '';
  mostrarMensagem('');
  await carregarProjetos();
});

editProjectForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const id = document.querySelector('#edit-project-id').value;
  const nome = document.querySelector('#edit-project-nome').value.trim();
  const descricao = document.querySelector('#edit-project-descricao').value.trim();
  const ativo = document.querySelector('#edit-project-ativo').checked;

  if (!validarProjeto(nome, descricao)) {
    return;
  }

  try {
    await requisicaoAPI(`${PROJECTS_ENDPOINT}/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nome, descricao, ativo }),
    });

    fecharEdicaoProjeto();
    mostrarMensagem(`Projeto #${id} atualizado com sucesso!`, 'sucesso');
    await carregarProjetos();
  } catch (erro) {
    mostrarMensagem(erro.message || 'Não foi possível atualizar o projeto.', 'erro');
  }
});

cancelEditProjectButton.addEventListener('click', fecharEdicaoProjeto);

editProjectModal.addEventListener('click', (event) => {
  if (event.target === editProjectModal) {
    fecharEdicaoProjeto();
  }
});
