const express = require('express');
const cron = require('node-cron');
const cors = require('cors');
const wppconnect = require('@wppconnect-team/wppconnect');

const app = express();
app.use(express.json());
app.use(cors());

let agenda = []; 
let clientWPP = null; 

// Inicializa o WPPConnect (Ele cria o QR Code no terminal sozinho)
wppconnect.create({
    session: 'agenda-session',
    headless: true, // Roda em segundo plano
    devtools: false,
    useChrome: false,
    debug: false,
    logQR: true // Garante que o QR Code será desenhado no terminal
})
.then((client) => {
    clientWPP = client;
    console.log('✅ WhatsApp conectado com sucesso e pronto para uso!');
})
.catch((erro) => {
    console.error('❌ Erro ao inicializar o WhatsApp:', erro);
});

// Rota para receber dados do formulário
app.post('/api/atividades', async (req, res) => {
    const { nome, data, hora, extra, telefone } = req.body;
    const novaAtividade = { nome, data, hora, extra, telefone, enviado: false };
    agenda.push(novaAtividade);
    
    console.log(`📌 Nova atividade agendada: "${nome}"`);

    if (clientWPP) {
        await enviarMensagemWhatsApp(novaAtividade);
        res.status(201).json({ message: "Salvo e enviado!", atividade: novaAtividade });
    } else {
        res.status(201).json({ message: "Salvo, mas o WhatsApp está desconectado.", atividade: novaAtividade });
    }
});

// Cron Job: Checa todo dia às 08:00
cron.schedule('0 8 * * *', () => {
    const hoje = new Date();
    const amanha = new Date(hoje);
    amanha.setDate(hoje.getDate() + 1);
    const dataAmanhaStr = amanha.toISOString().split('T')[0];

    agenda.forEach(atividade => {
        if (atividade.data === dataAmanhaStr && !atividade.enviado && clientWPP) {
            enviarMensagemWhatsApp(atividade);
        }
    });
});

async function enviarMensagemWhatsApp(atividade) {
    const numeroLimpo = atividade.telefone.replace(/\D/g, '');
    const chatId = `${numeroLimpo}@c.us`;
    const textoMensagem = `Alerta de Agenda! 📅\nVocê tem a atividade: *${atividade.nome}*\n⏰ Horário: ${atividade.hora}\n💬 Obs: ${atividade.extra || 'Nenhuma.'}`;

    try {
        await clientWPP.sendText(chatId, textoMensagem);
        console.log(`✅ Mensagem enviada para ${atividade.telefone}!`);
        atividade.enviado = true;
    } catch (error) {
        console.error("❌ Erro ao enviar mensagem:", error);
    }
}

app.listen(3000, () => {
    console.log('🚀 Servidor rodando na porta 3000! Aguardando o QR Code...');
});
