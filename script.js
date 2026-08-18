// 1. GERENCIADOR DE CORES (PERSONALIZAÇÃO)
// Captura as alterações nos seletores de cor e aplica nas variáveis do CSS instantaneamente
document.getElementById('bgColor').addEventListener('input', (e) => {
    document.documentElement.style.setProperty('--bg-color', e.target.value);
});

document.getElementById('textColor').addEventListener('input', (e) => {
    document.documentElement.style.setProperty('--text-color', e.target.value);
});

document.getElementById('cardColor').addEventListener('input', (e) => {
    document.documentElement.style.setProperty('--card-color', e.target.value);
});


// 2. GERENCIADOR DA AGENDA (ENVIO PARA O BACK-END)
const activityForm = document.getElementById('activityForm');
const activityList = document.getElementById('activityList');

// Escuta o clique no botão "Salvar Atividade"
activityForm.addEventListener('submit', async (e) => {
    e.preventDefault(); // Evita que a página recarregue ao enviar o formulário

    // Pega as informações digitadas nos campos do formulário
    const nome = document.getElementById('name').value;
    const data = document.getElementById('date').value;
    const hora = document.getElementById('time').value;
    const extra = document.getElementById('extra').value;
    const telefone = document.getElementById('phone').value;

    // Organiza os dados em um objeto para enviar ao servidor
    const dadosAtividade = { nome, data, hora, extra, telefone };

    try {
        // Envia as informações para o seu servidor Node.js rodando localmente
        const response = await fetch('http://localhost:3000/api/atividades', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dadosAtividade)
        });

        if (response.ok) {
            // Se o servidor salvou com sucesso, cria o cartão visual na tela
            createCard(nome, data, hora, extra, telefone);
            activityForm.reset(); // Limpa o formulário para a próxima atividade
        } else {
            alert("O servidor respondeu, mas ocorreu um erro ao salvar a atividade.");
        }
    } catch (error) {
        console.error("Erro ao conectar com o servidor Node.js:", error);
        alert("Não foi possível salvar! Verifique se o seu servidor Node.js está ligado no terminal (node server.js).");
    }
});

// Função responsável por construir a estrutura do card visual na página
function createCard(name, date, time, extra, phone) {
    const card = document.createElement('div');
    card.classList.add('card');

    // Converte a data do formato do navegador (YYYY-MM-DD) para o padrão brasileiro (DD/MM/YYYY)
    const dataFormatada = date.split('-').reverse().join('/');

    card.innerHTML = `
        <h3>📌 ${name}</h3>
        <p><strong>📅 Data:</strong> ${dataFormatada} às <strong>⏰ Hora:</strong> ${time}</p>
        <p><strong>💬 Extra:</strong> ${extra ? extra : 'Nenhuma observação.'}</p>
        <p><small>📱 WhatsApp Cadastrado: ${phone}</small></p>
        <span style="color: #ffa500; font-weight: bold; font-size: 12px; display: block; margin-top: 8px;">⏳ Envio automático agendado via Z-API</span>
    `;

    // Adiciona o cartão na lista de atividades na interface do site
    activityList.appendChild(card);
}
