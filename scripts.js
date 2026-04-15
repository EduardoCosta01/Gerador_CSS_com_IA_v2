const botao = document.querySelector('.botao-gerar');
const url = '/api/generate';

async function gerarCodigo() {
    const solicitacao = document.querySelector('.solicitacao').value.trim();
    const blocoCodigo = document.querySelector('.codigo');
    const respostaFrame = document.querySelector('.resposta');

    if (!solicitacao) {
        blocoCodigo.textContent = 'Por favor, descreva sua solicitação antes de gerar o código.';
        respostaFrame.srcdoc = '';
        return;
    }

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ prompt: solicitacao })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || `Erro na requisição: ${response.status}`);
        }

        const data = await response.json();
        const respostaTexto = data?.content;

        if (!respostaTexto) {
            throw new Error('A API não retornou conteúdo válido.');
        }

        blocoCodigo.textContent = respostaTexto;
        respostaFrame.srcdoc = respostaTexto;
    } catch (error) {
        console.error(error);
        blocoCodigo.textContent = `Erro ao gerar o código: ${error.message}`;
        respostaFrame.srcdoc = '';
    }
}

botao.addEventListener('click', gerarCodigo);