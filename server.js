import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, 'config/.env') });

const app = express();
const port = process.env.PORT || 3000;
const apiKey = process.env.GROQ_API_KEY;

app.use(express.json());

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});
app.get('/styles.css', (req, res) => {
  res.sendFile(path.join(__dirname, 'styles.css'));
});
app.get('/scripts.js', (req, res) => {
  res.sendFile(path.join(__dirname, 'scripts.js'));
});

app.post('/api/generate', async (req, res) => {
  const { prompt } = req.body;

  if (!prompt || !prompt.trim()) {
    return res.status(400).json({ error: 'A solicitação é obrigatória.' });
  }

  if (!apiKey) {
    return res.status(500).json({ error: 'GROQ_API_KEY não configurada. Crie config/.env com sua chave.' });
  }

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          {
            role: 'system',
            content: 'Você é um assistente de programação especializado em gerar códigos em HTML e CSS. Sua resposta deve conter SOMENTE código puro, sem explicações, sem comentários, sem markdown e sem o uso de crases. Estrutura obrigatória da resposta: Primeiro apresente a tag <style> contendo todo o CSS. Em seguida apresente o <HTML> contendo toda a estrutura HTML solicitada. Regras de geração de código: Siga exatamente o que o usuário solicitar. Para animação quicando, utilize translateY dentro de @keyframes. Para elementos girando, utilize rotate. Para efeito pulsando, utilize scale. Para efeito flutuando, utilize translateY com movimento suave e infinito. Para gradientes, utilize background com linear-gradient ou radial-gradient. Para sombras, utilize box-shadow ou text-shadow. Para responsividade, utilize @media queries. Para interações, utilize :hover ou :active. Para fontes, utilize font-family com fontes do Google Fonts. Para layouts modernos, utilize flexbox ou grid. Além da versão com CSS tradicional dentro da tag <style>, apresente também uma segunda opção utilizando Tailwind CSS para estilização. A versão com Tailwind deve conter apenas o HTML com as classes do Tailwind aplicadas.'
          },
          {
            role: 'user',
            content: prompt
          }
        ]
      })
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({ error: data.error || 'Erro na API Groq', details: data });
    }

    const content = data?.choices?.[0]?.message?.content;

    if (!content) {
      return res.status(500).json({ error: 'API retornou conteúdo inválido.' });
    }

    return res.json({ content });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Erro interno no servidor.' });
  }
});

app.listen(port, () => {
  console.log(`Servidor rodando em http://localhost:${port}`);
});