const API_URL = "http://localhost:3000/tarefas";

const el = (id) => document.getElementById(id);
const feedback = (msg) => { el('feedback').textContent = msg || ''; };

el('btn-criar').addEventListener('click', async () => {
  const titulo = el('titulo').value.trim();
  const descricao = el('descricao').value.trim();
  const encerramento = el('encerramento').value;

  if (!titulo) { feedback("Informe um título."); return; }

  try {
    feedback("Criando tarefa...");
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ titulo, descricao, encerramento, status: "pendente" })
    });
    if (!res.ok) throw new Error('Falha ao criar');
    // Limpa formulário
    el('titulo').value = "";
    el('descricao').value = "";
    el('encerramento').value = "";
    feedback("Tarefa criada!");
    await carregarTarefas();
  } catch (e) {
    feedback("Erro ao criar tarefa.");
    console.error(e);
  }
});

el('btn-buscar').addEventListener('click', async () => {
  const id = el('busca-id').value;
  const ul = el('busca-especifica');
  ul.innerHTML = "";
  if (!id) { ul.innerHTML = `<li>Informe um ID.</li>`; return; }

  try {
    const res = await fetch(`${API_URL}/${id}`);
    if (!res.ok) { ul.innerHTML = `<li>Não encontrado (ID ${id}).</li>`; return; }
    const t = await res.json();
    ul.innerHTML = `<li data-id="${t.id}">
      <div class="left">
        <span>#${t.id}</span>
        <strong>${t.titulo}</strong>
        <span class="badge ${t.status}">${t.status}</span>
      </div>
    </li>`;
  } catch (e) {
    ul.innerHTML = `<li>Erro na busca.</li>`;
  }
});

async function carregarTarefas() {
  try {
    const res = await fetch(API_URL);
    const tarefas = await res.json();
    const pendentes = el('tarefas-pendentes');
    const geral = el('tarefas-geral');
    pendentes.innerHTML = "";
    geral.innerHTML = "";

    tarefas.forEach(t => {
      // Geral
      const li = document.createElement('li');
      li.setAttribute('data-id', t.id);
      li.innerHTML = `
        <div class="left">
          <span>#${t.id}</span>
          <strong>${t.titulo}</strong>
          <span class="badge ${t.status}">${t.status}</span>
          <span class="desc">${t.descricao || ""}</span>
        </div>
        <div class="actions">
          <button data-testid="btn-concluir" onclick="alterarStatus(${t.id})">Concluir</button>
          <button data-testid="btn-excluir" onclick="excluirTarefa(${t.id})">Excluir</button>
        </div>
      `;
      geral.appendChild(li);

      // Pendentes
      if (t.status === "pendente") {
        const liPend = document.createElement('li');
        liPend.setAttribute('data-id', t.id);
        liPend.innerHTML = `
          <div class="left">
            <strong>${t.titulo}</strong>
            <span class="desc">${t.descricao || ""}</span>
          </div>
        `;
        pendentes.appendChild(liPend);
      }
    });
  } catch (e) {
    console.error(e);
  }
}

async function alterarStatus(id) {
  try {
    await fetch(`${API_URL}/${id}`, {
      method: "PUT", // se sua API aceitar PATCH, pode trocar para "PATCH"
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "concluída" })
    });
    await carregarTarefas();
  } catch (e) {
    console.error(e);
  }
}

async function excluirTarefa(id) {
  try {
    await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    await carregarTarefas();
  } catch (e) {
    console.error(e);
  }
}

carregarTarefas();

