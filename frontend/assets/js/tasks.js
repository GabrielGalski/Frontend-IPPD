const TASKS_ENDPOINT = '/tasks';

const taskForm = document.querySelector('#task-form');
const taskList = document.querySelector('#task-list');
const taskSearchForm = document.querySelector('#task-search-form');
const taskSearchIdInput = document.querySelector('#task-search-id');
const taskClearSearchButton = document.querySelector('#task-clear-search');
const taskRefreshButton = document.querySelector('#task-refresh-button');

const editTaskModal = document.querySelector('#edit-task-modal');
const editTaskForm = document.querySelector('#edit-task-form');
const cancelEditTaskButton = document.querySelector('#cancel-edit-task');

function validarTarefa(descricao, inicio, fim) {
  if (!descricao.trim()) {
    mostrarMensagem('Informe a descrição da tarefa.', 'erro');
    return false;
  }

  if (descricao.length > 2000) {
    mostrarMensagem('A descrição deve ter no máximo 2000 caracteres.', 'erro');
    return false;
  }

  if (!Number.isInteger(inicio) || !Number.isInteger(fim)) {
    mostrarMensagem('Informe números inteiros válidos para o intervalo.', 'erro');
    return false;
  }

  if (inicio > fim) {
    mostrarMensagem('O início deve ser menor ou igual ao fim.', 'erro');
    return false;
  }

  return true;
}

function renderizarTarefas(tarefas) {
  taskList.innerHTML = '';

  if (!tarefas || tarefas.length === 0) {
    const vazio = document.createElement('p');
    vazio.textContent = 'Nenhuma tarefa cadastrada.';
    taskList.appendChild(vazio);
    return;
  }

  tarefas.forEach((tarefa) => {
    const card = document.createElement('div');
    card.className = 'item-card';

    const titulo = document.createElement('h3');
    titulo.textContent = `#${tarefa.id} — ${tarefa.descricao}`;

    const intervalo = document.createElement('p');
    intervalo.textContent = `Intervalo: ${tarefa.inicio} até ${tarefa.fim}`;

    const status = document.createElement('p');
    status.textContent = `Status: ${tarefa.status}`;

    const acoes = document.createElement('div');
    acoes.className = 'item-acoes';

    const botaoEditar = criarBotao('Editar', 'btn-editar', () => abrirEdicaoTarefa(tarefa));

    const botaoPendente = criarBotao(
      'Pendente',
      'btn-pendente',
      () => atualizarStatusTarefa(tarefa.id, 'PENDENTE'),
      tarefa.status === 'PENDENTE',
    );

    const botaoProcessando = criarBotao(
      'Processando',
      'btn-processando',
      () => atualizarStatusTarefa(tarefa.id, 'PROCESSANDO'),
      tarefa.status === 'PROCESSANDO',
    );

    const botaoConcluida = criarBotao(
      'Concluída',
      'btn-concluida',
      () => atualizarStatusTarefa(tarefa.id, 'CONCLUIDA'),
      tarefa.status === 'CONCLUIDA',
    );

    const botaoExcluir = criarBotao('Excluir', 'btn-excluir', () => excluirTarefa(tarefa.id));

    acoes.append(botaoEditar, botaoPendente, botaoProcessando, botaoConcluida, botaoExcluir);
    card.append(titulo, intervalo, status);

    if (Array.isArray(tarefa.resultado)) {
      const resultado = document.createElement('p');
      resultado.textContent = `Resultado: [${tarefa.resultado.join(', ')}]`;
      card.appendChild(resultado);
    }

    card.appendChild(acoes);
    taskList.appendChild(card);
  });
}

async function carregarTarefas() {
  try {
    const tarefas = await requisicaoAPI(TASKS_ENDPOINT);
    renderizarTarefas(tarefas);
  } catch (erro) {
    mostrarMensagem(erro.message || 'Não foi possível carregar as tarefas.', 'erro');
  }
}

async function buscarTarefaPorId(id) {
  try {
    const tarefa = await requisicaoAPI(`${TASKS_ENDPOINT}/${id}`);
    renderizarTarefas([tarefa]);
    mostrarMensagem(`Tarefa #${tarefa.id} encontrada.`, 'sucesso');
  } catch (erro) {
    renderizarTarefas([]);
    mostrarMensagem(erro.message || 'Tarefa não encontrada.', 'erro');
  }
}

async function atualizarStatusTarefa(id, status) {
  try {
    await requisicaoAPI(`${TASKS_ENDPOINT}/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });

    mostrarMensagem(`Status da tarefa #${id} atualizado para ${status}.`, 'sucesso');
    await carregarTarefas();
  } catch (erro) {
    mostrarMensagem(erro.message || 'Erro ao atualizar o status da tarefa.', 'erro');
  }
}

async function excluirTarefa(id) {
  if (!confirm(`Deseja realmente excluir a tarefa #${id}?`)) {
    return;
  }

  try {
    await requisicaoAPI(`${TASKS_ENDPOINT}/${id}`, {
      method: 'DELETE',
    });

    mostrarMensagem(`Tarefa #${id} excluída com sucesso!`, 'sucesso');
    await carregarTarefas();
  } catch (erro) {
    mostrarMensagem(erro.message || 'Não foi possível excluir a tarefa.', 'erro');
  }
}

function abrirEdicaoTarefa(tarefa) {
  document.querySelector('#edit-task-id').value = tarefa.id;
  document.querySelector('#edit-task-descricao').value = tarefa.descricao;
  document.querySelector('#edit-task-inicio').value = tarefa.inicio;
  document.querySelector('#edit-task-fim').value = tarefa.fim;

  editTaskModal.style.display = 'flex';
}

function fecharEdicaoTarefa() {
  editTaskModal.style.display = 'none';
  editTaskForm.reset();
}

taskForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const descricao = document.querySelector('#task-descricao').value.trim();
  const inicio = Number(document.querySelector('#task-inicio').value);
  const fim = Number(document.querySelector('#task-fim').value);

  if (!validarTarefa(descricao, inicio, fim)) {
    return;
  }

  try {
    await requisicaoAPI(TASKS_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ descricao, inicio, fim }),
    });

    mostrarMensagem('Tarefa cadastrada com sucesso!', 'sucesso');
    taskForm.reset();
    taskSearchIdInput.value = '';
    await carregarTarefas();
  } catch (erro) {
    mostrarMensagem(erro.message || 'Não foi possível cadastrar a tarefa.', 'erro');
  }
});

taskSearchForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const valor = taskSearchIdInput.value.trim();
  if (!valor) {
    mostrarMensagem('');
    await carregarTarefas();
    return;
  }

  const id = Number(valor);
  if (!Number.isInteger(id) || id < 1) {
    mostrarMensagem('Informe um ID inteiro válido para buscar a tarefa.', 'erro');
    return;
  }

  await buscarTarefaPorId(id);
});

taskClearSearchButton.addEventListener('click', async () => {
  taskSearchIdInput.value = '';
  mostrarMensagem('');
  await carregarTarefas();
});

taskRefreshButton.addEventListener('click', async () => {
  taskSearchIdInput.value = '';
  mostrarMensagem('');
  await carregarTarefas();
});

editTaskForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const id = document.querySelector('#edit-task-id').value;
  const descricao = document.querySelector('#edit-task-descricao').value.trim();
  const inicio = Number(document.querySelector('#edit-task-inicio').value);
  const fim = Number(document.querySelector('#edit-task-fim').value);

  if (!validarTarefa(descricao, inicio, fim)) {
    return;
  }

  try {
    await requisicaoAPI(`${TASKS_ENDPOINT}/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ descricao, inicio, fim }),
    });

    fecharEdicaoTarefa();
    mostrarMensagem(`Tarefa #${id} atualizada com sucesso!`, 'sucesso');
    await carregarTarefas();
  } catch (erro) {
    mostrarMensagem(erro.message || 'Não foi possível atualizar a tarefa.', 'erro');
  }
});

cancelEditTaskButton.addEventListener('click', fecharEdicaoTarefa);

editTaskModal.addEventListener('click', (event) => {
  if (event.target === editTaskModal) {
    fecharEdicaoTarefa();
  }
});
