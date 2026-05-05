const URL = "http://localhost:3000";

//tela de login
if (document.getElementById('formLogin')) {
    const formLogin = document.getElementById('formLogin');
    
    formLogin.addEventListener('submit', function(event) {
        event.preventDefault();
        window.location.href = 'cadastro.html';
    });
}

//tela de cadastro
if (document.getElementById('formCadastro')) {
    const formCadastro = document.getElementById('formCadastro');
    
    formCadastro.addEventListener('submit', async function(event) {
        event.preventDefault();
        
        const nome = document.getElementById('nick').value;
        const jogo = document.getElementById('jogo').value;
        const plataforma = document.getElementById('plataforma').value;
        const idade = document.getElementById('idade').value;
        
        const novoJogador = {
            id: Date.now(),
            nome: nome,
            idade: parseInt(idade),
            jogo: jogo,
            plataforma: plataforma
        };
        
        let jogadoresLocal = JSON.parse(localStorage.getItem('jogadores') || '[]');
        jogadoresLocal.push(novoJogador);
        localStorage.setItem('jogadores', JSON.stringify(jogadoresLocal));
        
        try {
            await fetch(`${URL}/jogadores`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    nome: nome,
                    idade: parseInt(idade),
                    jogo: jogo,
                    plataforma: plataforma
                })
            });
            console.log("✅ Salvou no backend também!");
        } catch (error) {
            console.log("⚠️ Backend não disponível, mas salvou no frontend");
        }
        
        alert("Jogador cadastrado com sucesso!");
        formCadastro.reset();
    });
}

//tela de jog. cadastrados
if (document.getElementById('listaJogadores')) {
    const listaJogadores = document.getElementById('listaJogadores');
    const botaoLimpar = document.getElementById('limpar');
    
    async function carregarJogadores() {
        let todosJogadores = [];
        
        try {
            const resposta = await fetch(`${URL}/jogadores`);
            if (resposta.ok) {
                const jogadoresBackend = await resposta.json();
                todosJogadores = jogadoresBackend;
                
                localStorage.setItem('jogadores', JSON.stringify(jogadoresBackend));
                console.log("✅ Buscou do backend e atualizou local");
            }
        } catch (error) {
            todosJogadores = JSON.parse(localStorage.getItem('jogadores') || '[]');
            console.log("⚠️ Buscou do localStorage");
        }
        
        listaJogadores.innerHTML = '';
        
        if (todosJogadores.length === 0) {
            listaJogadores.innerHTML = '<li style="text-align: center;">📭 Nenhum jogador cadastrado ainda.</li>';
            return;
        }
        
        todosJogadores.forEach(jogador => {
            const li = document.createElement('li');
            li.innerHTML = `🎮 ${jogador.nome} | Jogo: ${jogador.jogo} | Plataforma: ${jogador.plataforma} | Idade: ${jogador.idade} anos`;
            listaJogadores.appendChild(li);
        });
    }
    
    async function excluirTodosJogadores() {
        const confirmar = confirm('⚠️ ATENÇÃO: Isso vai excluir TODOS os jogadores cadastrados! Tem certeza?');
        
        if (confirmar) {
            try {
                const resposta = await fetch(`${URL}/jogadores`);
                const jogadores = await resposta.json();
                
                for (const jogador of jogadores) {
                    await fetch(`${URL}/jogadores/${jogador.id}`, {
                        method: 'DELETE'
                    });
                }
                console.log("✅ Excluiu do backend");
            } catch (error) {
                console.log("⚠️ Backend não disponível");
            }
            
            localStorage.removeItem('jogadores');
            
            alert("✅ Todos os jogadores foram excluídos!");
            carregarJogadores();
        }
    }
    
    carregarJogadores();
    if (botaoLimpar) {
        botaoLimpar.addEventListener('click', excluirTodosJogadores);
    }
}