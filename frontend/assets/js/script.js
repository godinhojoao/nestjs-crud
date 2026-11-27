const API_URL = 'http://localhost:3000/tasks';

const form = document.querySelector('#task-form');
const editForm = document.querySelector('#edit-form');
const editModal = document.querySelector('#edit-modal');
const taskList = document.querySelector('#task-list');
const message = document.querySelector('#message');
let idEditando;

async function api(url, method = 'GET', body) {
  const resposta = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!resposta.ok) throw new Error(resposta.statusText);
  const texto = await resposta.text();
  return texto && JSON.parse(texto);
}

async function executar(acao, sucesso) {
  try {
    await acao();
    message.textContent = sucesso;
  } catch {
    message.textContent = 'Algo deu errado, tente novamente.';
  }
  carregarTarefas();
}

function lerForm(f) {
  return {
    descricao: f.descricao.value,
    inicio: Number(f.inicio.value),
    fim: Number(f.fim.value),
  };
}

function botao(texto, cor, acao, desabilitado = false) {
  const b = document.createElement('button');
  b.textContent = texto;
  b.className = cor;
  b.disabled = desabilitado;
  b.onclick = acao;
  return b;
}

async function carregarTarefas() {
  try {
    const tarefas = await api(API_URL);
    taskList.innerHTML = tarefas.length ? '' : '<p>Nenhuma tarefa cadastrada.</p>';

    for (const tarefa of tarefas) {
      const titulo = document.createElement('h3');
      titulo.textContent = tarefa.descricao;

      const info = document.createElement('p');
      info.textContent = `Intervalo: ${tarefa.inicio} até ${tarefa.fim} | Status: ${tarefa.status}`;

      const div = document.createElement('div');
      div.className = 'task';
      div.append(
        titulo,
        info,
        botao('Editar', 'azul', () => abrirEdicao(tarefa)),
        botao('Processando', 'laranja', () => mudarStatus(tarefa.id, 'PROCESSANDO'), tarefa.status === 'PROCESSANDO'),
        botao('Concluída', 'verde', () => mudarStatus(tarefa.id, 'CONCLUIDA'), tarefa.status === 'CONCLUIDA'),
        botao('Excluir', 'vermelho', () => excluir(tarefa.id)),
      );
      taskList.appendChild(div);
    }
  } catch {
    message.textContent = 'Não foi possível carregar as tarefas.';
  }
}

function mudarStatus(id, status) {
  executar(() => api(`${API_URL}/${id}`, 'PATCH', { status }), `Status atualizado para ${status}.`);
}

function excluir(id) {
  if (confirm('Deseja realmente excluir esta tarefa?')) {
    executar(() => api(`${API_URL}/${id}`, 'DELETE'), 'Tarefa excluída.');
  }
}

function abrirEdicao(tarefa) {
  idEditando = tarefa.id;
  editForm.descricao.value = tarefa.descricao;
  editForm.inicio.value = tarefa.inicio;
  editForm.fim.value = tarefa.fim;
  editModal.showModal();
}

form.onsubmit = (event) => {
  event.preventDefault();
  const dados = lerForm(form);
  form.reset();
  executar(() => api(API_URL, 'POST', dados), 'Tarefa cadastrada!');
};

editForm.onsubmit = (event) => {
  event.preventDefault();
  editModal.close();
  executar(() => api(`${API_URL}/${idEditando}`, 'PATCH', lerForm(editForm)), 'Tarefa atualizada!');
};

document.querySelector('#cancel-edit').onclick = () => editModal.close();
document.querySelector('#refresh-button').onclick = carregarTarefas;

carregarTarefas();
