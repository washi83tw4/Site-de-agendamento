document.addEventListener('DOMContentLoaded', () => {

    // --- TELAS INICIAIS ---
    const welcomeScreen = document.getElementById('welcome-screen');
    const clientScreen = document.getElementById('client-screen');
    const loginScreen = document.getElementById('login-screen');
    const dashboardApp = document.getElementById('dashboard-app');

    document.getElementById('btn-sou-cliente')?.addEventListener('click', () => {
        welcomeScreen?.classList.add('hidden');
        clientScreen?.classList.remove('hidden');
    });

    document.getElementById('btn-sou-admin')?.addEventListener('click', () => {
        welcomeScreen?.classList.add('hidden');
        loginScreen?.classList.remove('hidden');
    });

    document.querySelectorAll('.btn-voltar').forEach(btn => {
        btn.addEventListener('click', () => {
            clientScreen?.classList.add('hidden');
            loginScreen?.classList.add('hidden');
            welcomeScreen?.classList.remove('hidden');
        });
    });

    document.getElementById('btn-sair')?.addEventListener('click', () => {
        dashboardApp?.classList.add('hidden');
        welcomeScreen?.classList.remove('hidden');
    });

    // --- MÁSCARA DE TELEFONE ---
    document.getElementById('cliente-contato')?.addEventListener('input', function (e) {
        let x = e.target.value.replace(/\D/g, '').match(/(\d{0,2})(\d{0,5})(\d{0,4})/);
        e.target.value = !x[2] ? x[1] : '(' + x[1] + ') ' + x[2] + (x[3] ? '-' + x[3] : '');
    });

    // --- FORMULÁRIO DO CLIENTE ---
    const formCliente = document.getElementById('form-cliente');
    formCliente?.addEventListener('submit', (e) => {
        e.preventDefault();

        const nome = document.getElementById('cliente-nome')?.value || '';
        const email = document.getElementById('cliente-email')?.value || '';
        const contato = document.getElementById('cliente-contato')?.value || '';
        const aparelho = document.getElementById('cliente-aparelho')?.value || '';

        const inputContato = document.getElementById('cliente-contato');
        const erroContato = document.getElementById('erro-contato');

        inputContato?.classList.remove('input-error');
        if (erroContato) erroContato.style.display = 'none';

        if (contato.length < 14) {
            inputContato?.classList.add('input-error');
            if (erroContato) erroContato.style.display = 'block';
            return; 
        }

        const idGerado = "#CLI-" + Math.floor(1000 + Math.random() * 9000);
        const dataHoje = new Date().toLocaleDateString('pt-BR');

        const novaLinha = document.createElement('tr');
        novaLinha.innerHTML = `
            <td>${idGerado}</td>
            <td>${nome} <br><small>${contato}</small><br><small style="color:var(--accent-blue)">${email}</small></td>
            <td>${aparelho}</td>
            <td><span class="badge warning">Triagem</span></td>
            <td>${dataHoje}</td>
        `;
        document.getElementById('tabela-corpo')?.prepend(novaLinha);

        const rmaCount = document.getElementById('count-rma');
        if (rmaCount) rmaCount.innerText = parseInt(rmaCount.innerText) + 1;

        const badgeNotificacao = document.getElementById('badge-notificacao');
        if (badgeNotificacao) {
            badgeNotificacao.innerText = (parseInt(badgeNotificacao.innerText) || 0) + 1;
            badgeNotificacao.style.display = 'block'; 
        }
        
        const novaNotificacao = document.createElement('li');
        novaNotificacao.innerHTML = `<span class="status-dot info"></span> <strong>Novo Chamado:</strong> ${nome} abriu o protocolo ${idGerado}.`;
        document.getElementById('lista-notificacoes')?.prepend(novaNotificacao);

        tocarSomNotificacao();
        mostrarToast("Chamado Aberto!", `Protocolo ${idGerado} gerado com sucesso.`);
        formCliente.reset();
        
        setTimeout(() => {
            clientScreen?.classList.add('hidden');
            welcomeScreen?.classList.remove('hidden');
        }, 2000); 
    });


    // --- LOGIN DO TÉCNICO ---
    document.getElementById('form-login')?.addEventListener('submit', (e) => {
        e.preventDefault(); 
        const btn = document.getElementById('btn-entrar');
        if (btn) {
            btn.innerText = 'Autenticando...';
            btn.style.backgroundColor = '#2563eb';
        }
        setTimeout(() => {
            loginScreen?.classList.add('hidden');
            dashboardApp?.classList.remove('hidden');
            renderizarGrafico();
            if (btn) btn.innerText = 'Entrar no Painel';
        }, 800);
    });

    // --- MENU LATERAL DO PAINEL ---
    document.querySelectorAll('.sidebar nav ul li a').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault(); 
            document.querySelectorAll('.sidebar nav ul li').forEach(li => li.classList.remove('active'));
            this.parentElement.classList.add('active');
            document.querySelectorAll('.content-section').forEach(section => section.classList.add('hidden'));
            
            const targetId = this.getAttribute('data-target');
            if(targetId) document.getElementById(targetId)?.classList.remove('hidden');
        });
    });

    // --- GRÁFICO ---
    let myChart = null;
    function renderizarGrafico() {
        const canvas = document.getElementById('rmaChart');
        if (!canvas) return;
        if (myChart) myChart.destroy();
        Chart.defaults.color = '#9e9e9e';
        Chart.defaults.borderColor = '#2c2c2c';
        myChart = new Chart(canvas.getContext('2d'), {
            type: 'bar', 
            data: {
                labels: ['Novembro', 'Dezembro', 'Janeiro', 'Fevereiro', 'Março', 'Abril'],
                datasets: [{ label: 'Chamados', data: [15, 22, 18, 12, 9, 3], backgroundColor: '#3b82f6', borderRadius: 6 }]
            },
            options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true }, x: { grid: { display: false } } } }
        });
    }

    // --- BUSCA NA TABELA ---
    document.getElementById('search-input')?.addEventListener('input', function(e) {
        const termo = e.target.value.toLowerCase();
        document.querySelectorAll('#tabela-corpo tr').forEach(row => {
            row.style.display = row.textContent.toLowerCase().includes(termo) ? '' : 'none';
        });
    });

    // --- MODAL CHAMADO INTERNO ---
    const modalRma = document.getElementById('modal-rma');
    document.getElementById('btn-novo-rma')?.addEventListener('click', () => modalRma?.classList.remove('hidden'));
    document.querySelector('.close-btn')?.addEventListener('click', () => modalRma?.classList.add('hidden'));
    window.addEventListener('click', (e) => { if(e.target === modalRma) modalRma?.classList.add('hidden'); });

    document.getElementById('form-novo-rma')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const id = document.getElementById('codigo-id')?.value || '';
        const cliente = document.getElementById('produto-cliente')?.value || '';
        const equipamento = document.getElementById('produto-nome')?.value || '';
        const status = document.getElementById('status-inicial')?.value || '';
        const dataHoje = new Date().toLocaleDateString('pt-BR');

        const novaLinha = document.createElement('tr');
        novaLinha.innerHTML = `<td>${id}</td><td>${cliente}</td><td>${equipamento}</td><td><span class="badge info">${status}</span></td><td>${dataHoje}</td>`;
        document.getElementById('tabela-corpo')?.prepend(novaLinha);
        
        const rmaCount = document.getElementById('count-rma');
        if (rmaCount) rmaCount.innerText = parseInt(rmaCount.innerText) + 1;

        const badgeNotificacao = document.getElementById('badge-notificacao');
        if (badgeNotificacao) {
            badgeNotificacao.innerText = (parseInt(badgeNotificacao.innerText) || 0) + 1;
            badgeNotificacao.style.display = 'block'; 
        }
        const novaNotificacao = document.createElement('li');
        novaNotificacao.innerHTML = `<span class="status-dot info"></span> <strong>Aviso Interno:</strong> Equipamento ${equipamento} adicionado.`;
        document.getElementById('lista-notificacoes')?.prepend(novaNotificacao);

        document.getElementById('form-novo-rma').reset();
        modalRma?.classList.add('hidden');
        novaLinha.style.backgroundColor = 'rgba(59, 130, 246, 0.2)';
        setTimeout(() => novaLinha.style.backgroundColor = 'transparent', 1500);
    });

    // --- SINO DE NOTIFICAÇÕES ---
    const dropdownNotificacao = document.getElementById('dropdown-notificacao');
    const badgeNotificacao = document.getElementById('badge-notificacao');
    const btnNotificacao = document.getElementById('btn-notificacao');

    btnNotificacao?.addEventListener('click', (e) => {
        e.stopPropagation(); 
        dropdownNotificacao?.classList.toggle('hidden');
        if (badgeNotificacao) {
            badgeNotificacao.style.display = 'none';
            badgeNotificacao.innerText = '0';
        }
    });
    
    window.addEventListener('click', (e) => {
        if (dropdownNotificacao && btnNotificacao && !dropdownNotificacao.contains(e.target) && !btnNotificacao.contains(e.target)) {
            dropdownNotificacao.classList.add('hidden');
        }
    });

    // --- EXPORTAR CSV ---
    document.getElementById('btn-exportar')?.addEventListener('click', () => {
        let csvContent = "";
        document.querySelectorAll('#tabela-dados tr').forEach(linha => {
            const dadosLinha = [];
            linha.querySelectorAll('th, td').forEach(col => {
                dadosLinha.push(`"${col.innerText.replace(/(\r\n|\n|\r)/gm, " ").replace(/"/g, '""')}"`);
            });
            csvContent += dadosLinha.join(",") + "\n";
        });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(new Blob([csvContent], { type: 'text/csv;charset=utf-8;' }));
        link.download = "base_clientes_logistech.csv";
        document.body.appendChild(link); link.click(); document.body.removeChild(link);
    });

    // --- ÁUDIO E TOAST ---
    function tocarSomNotificacao() {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return;
        const ctx = new AudioContext();
        const osc1 = ctx.createOscillator(), gain1 = ctx.createGain();
        osc1.type = 'sine'; osc1.frequency.setValueAtTime(800, ctx.currentTime);
        gain1.gain.setValueAtTime(0.5, ctx.currentTime); gain1.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
        osc1.connect(gain1); gain1.connect(ctx.destination); osc1.start(ctx.currentTime); osc1.stop(ctx.currentTime + 0.1);
        
        const osc2 = ctx.createOscillator(), gain2 = ctx.createGain();
        osc2.type = 'sine'; osc2.frequency.setValueAtTime(1200, ctx.currentTime + 0.15);
        gain2.gain.setValueAtTime(0.5, ctx.currentTime + 0.15); gain2.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
        osc2.connect(gain2); gain2.connect(ctx.destination); osc2.start(ctx.currentTime + 0.15); osc2.stop(ctx.currentTime + 0.4);
    }

    function mostrarToast(titulo, mensagem) {
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.innerHTML = `<div class="toast-icon">✅</div><div class="toast-content"><h4>${titulo}</h4><p>${mensagem}</p></div>`;
        document.getElementById('toast-container')?.appendChild(toast);
        setTimeout(() => toast.remove(), 4500);
    }

    document.getElementById('btn-simular-toast')?.addEventListener('click', () => {
        tocarSomNotificacao();
        mostrarToast("Reparo Finalizado!", "Aviso enviado para o cliente.");
    });

});