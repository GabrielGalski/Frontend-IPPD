const tabTasks = document.querySelector('#tab-tasks');
const tabProjects = document.querySelector('#tab-projects');
const panelTasks = document.querySelector('#panel-tasks');
const panelProjects = document.querySelector('#panel-projects');

function selecionarAba(aba) {
  const exibirTarefas = aba === 'tasks';

  tabTasks.classList.toggle('active', exibirTarefas);
  tabTasks.setAttribute('aria-selected', String(exibirTarefas));
  panelTasks.hidden = !exibirTarefas;

  tabProjects.classList.toggle('active', !exibirTarefas);
  tabProjects.setAttribute('aria-selected', String(!exibirTarefas));
  panelProjects.hidden = exibirTarefas;

  mostrarMensagem('');

  if (exibirTarefas) {
    carregarTarefas();
  } else {
    carregarProjetos();
  }
}

tabTasks.addEventListener('click', () => selecionarAba('tasks'));
tabProjects.addEventListener('click', () => selecionarAba('projects'));

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;

  if (editTaskModal.style.display === 'flex') {
    fecharEdicaoTarefa();
  }

  if (editProjectModal.style.display === 'flex') {
    fecharEdicaoProjeto();
  }
});

// Inicialização
carregarTarefas();
carregarProjetos();
