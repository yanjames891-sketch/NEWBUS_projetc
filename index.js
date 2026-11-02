require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir arquivos estáticos do frontend (HTML, CSS, imagens)
app.use(express.static(__dirname));

// Configurações do ambiente
const PORT = process.env.PORT || 3333;
const API_KEY = process.env.API_KEY || 'newbus-secret-key';

// ==========================================================
// BANCO DE DADOS EM MEMÓRIA (MOCK DATA)
// ==========================================================

// Usuários iniciais
let usuarios = [
  {
    id: 1,
    username: 'admin',
    email: 'admin@newbus.com',
    password: 'admin123',
    criadoEm: new Date().toISOString()
  },
  {
    id: 2,
    username: 'yan',
    email: 'yan@newbus.com',
    password: '123456',
    criadoEm: new Date().toISOString()
  }
];

// Viagens cadastradas
let viagens = [
  {
    id: 1,
    origem: 'João Pessoa - PB',
    destino: 'Campina Grande - PB',
    data: '2026-11-01',
    horario: '06:00',
    duracao: '1h 45m',
    tipo: 'Convencional',
    empresa: 'Expresso Paraibano',
    preco: 32.00,
    assentosTotais: 42,
    assentosDisponiveis: 15,
    imagem: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 2,
    origem: 'João Pessoa - PB',
    destino: 'Campina Grande - PB',
    data: '2026-11-01',
    horario: '14:00',
    duracao: '1h 40m',
    tipo: 'Executivo',
    empresa: 'Expresso Paraibano',
    preco: 38.50,
    assentosTotais: 42,
    assentosDisponiveis: 28,
    imagem: 'https://images.unsplash.com/photo-1570125909232-eb263c188f7e?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 3,
    origem: 'Campina Grande - PB',
    destino: 'João Pessoa - PB',
    data: '2026-11-01',
    horario: '08:30',
    duracao: '1h 40m',
    tipo: 'Executivo',
    empresa: 'Viação Nordeste',
    preco: 38.50,
    assentosTotais: 42,
    assentosDisponiveis: 35,
    imagem: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 4,
    origem: 'Campina Grande - PB',
    destino: 'João Pessoa - PB',
    data: '2026-11-01',
    horario: '18:15',
    duracao: '1h 45m',
    tipo: 'Semi-Leito',
    empresa: 'Viação Nordeste',
    preco: 44.00,
    assentosTotais: 40,
    assentosDisponiveis: 8,
    imagem: 'https://images.unsplash.com/photo-1570125909232-eb263c188f7e?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 5,
    origem: 'Recife - PE',
    destino: 'João Pessoa - PB',
    data: '2026-11-02',
    horario: '10:00',
    duracao: '2h 10m',
    tipo: 'Executivo',
    empresa: 'Progresso Viagens',
    preco: 46.00,
    assentosTotais: 46,
    assentosDisponiveis: 19,
    imagem: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 6,
    origem: 'João Pessoa - PB',
    destino: 'Recife - PE',
    data: '2026-11-02',
    horario: '19:30',
    duracao: '2h 15m',
    tipo: 'Leito Total',
    empresa: 'Progresso Viagens',
    preco: 58.00,
    assentosTotais: 32,
    assentosDisponiveis: 6,
    imagem: 'https://images.unsplash.com/photo-1570125909232-eb263c188f7e?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 7,
    origem: 'João Pessoa - PB',
    destino: 'Natal - RN',
    data: '2026-11-03',
    horario: '07:00',
    duracao: '2h 50m',
    tipo: 'Executivo',
    empresa: 'Guanabara Linhas',
    preco: 55.00,
    assentosTotais: 44,
    assentosDisponiveis: 22,
    imagem: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 8,
    origem: 'Natal - RN',
    destino: 'João Pessoa - PB',
    data: '2026-11-03',
    horario: '16:00',
    duracao: '2h 50m',
    tipo: 'Semi-Leito',
    empresa: 'Guanabara Linhas',
    preco: 59.00,
    assentosTotais: 42,
    assentosDisponiveis: 14,
    imagem: 'https://images.unsplash.com/photo-1570125909232-eb263c188f7e?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 9,
    origem: 'Campina Grande - PB',
    destino: 'Patos - PB',
    data: '2026-11-04',
    horario: '11:30',
    duracao: '2h 30m',
    tipo: 'Convencional',
    empresa: 'Viação Rio Tinto',
    preco: 42.00,
    assentosTotais: 44,
    assentosDisponiveis: 25,
    imagem: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 10,
    origem: 'João Pessoa - PB',
    destino: 'Patos - PB',
    data: '2026-11-04',
    horario: '21:00',
    duracao: '4h 20m',
    tipo: 'Leito Executivo',
    empresa: 'Guanabara Linhas',
    preco: 68.00,
    assentosTotais: 36,
    assentosDisponiveis: 12,
    imagem: 'https://images.unsplash.com/photo-1570125909232-eb263c188f7e?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 11,
    origem: 'João Pessoa - PB',
    destino: 'Sousa - PB',
    data: '2026-11-05',
    horario: '22:30',
    duracao: '6h 15m',
    tipo: 'Leito Cama',
    empresa: 'Expresso Guanabara',
    preco: 89.00,
    assentosTotais: 30,
    assentosDisponiveis: 5,
    imagem: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 12,
    origem: 'Campina Grande - PB',
    destino: 'Caruaru - PE',
    data: '2026-11-05',
    horario: '09:00',
    duracao: '2h 00m',
    tipo: 'Convencional',
    empresa: 'Progresso Viagens',
    preco: 35.00,
    assentosTotais: 44,
    assentosDisponiveis: 30,
    imagem: 'https://images.unsplash.com/photo-1570125909232-eb263c188f7e?w=600&auto=format&fit=crop&q=80'
  }
];

// Reservas de passagens
let reservas = [
  {
    id: 1,
    codigoBilhete: 'NB-2026-001',
    viagemId: 1,
    passageiroNome: 'Yan James',
    passageiroEmail: 'yan@newbus.com',
    assento: 14,
    dataReserva: new Date().toISOString(),
    status: 'CONFIRMADA'
  }
];

// ==========================================================
// ROTAS DA API
// ==========================================================

// Rota principal: redireciona para a home
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'homebus.html'));
});

// Status / Healthcheck da API
app.get('/api/status', (req, res) => {
  res.json({
    status: 'online',
    sistema: 'NEWBUS API',
    versao: '1.0.0',
    timestamp: new Date().toISOString(),
    totalViagens: viagens.length,
    totalReservas: reservas.length,
    totalUsuarios: usuarios.length
  });
});

// ----------------------------------------------------------
// AUTENTICAÇÃO E USUÁRIOS
// ----------------------------------------------------------

// Cadastro de usuário
app.post('/api/auth/register', (req, res) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({
      erro: 'Todos os campos são obrigatórios: username, email e password.'
    });
  }

  if (password.length < 6) {
    return res.status(400).json({
      erro: 'A senha deve conter no mínimo 6 caracteres.'
    });
  }

  const usuarioExistente = usuarios.find(
    (u) => u.email.toLowerCase() === email.toLowerCase() || u.username.toLowerCase() === username.toLowerCase()
  );

  if (usuarioExistente) {
    return res.status(409).json({
      erro: 'Nome de usuário ou e-mail já cadastrado no sistema.'
    });
  }

  const novoUsuario = {
    id: usuarios.length > 0 ? Math.max(...usuarios.map(u => u.id)) + 1 : 1,
    username: username.trim(),
    email: email.trim().toLowerCase(),
    password, // Em produção real, deve-se usar bcrypt.hash()
    criadoEm: new Date().toISOString()
  };

  usuarios.push(novoUsuario);

  res.status(201).json({
    mensagem: 'Usuário cadastrado com sucesso!',
    usuario: {
      id: novoUsuario.id,
      username: novoUsuario.username,
      email: novoUsuario.email
    }
  });
});

// Login de usuário
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({
      erro: 'Informe o nome de usuário (ou e-mail) e a senha.'
    });
  }

  const loginInput = username.trim().toLowerCase();
  const usuario = usuarios.find(
    (u) => (u.username.toLowerCase() === loginInput || u.email.toLowerCase() === loginInput) && u.password === password
  );

  if (!usuario) {
    return res.status(401).json({
      erro: 'Credenciais inválidas. Verifique o usuário/e-mail e a senha.'
    });
  }

  // Gera um token de sessão simples
  const token = `nb_${Buffer.from(`${usuario.id}:${usuario.username}:${Date.now()}`).toString('base64')}`;

  res.json({
    mensagem: 'Login realizado com sucesso!',
    token,
    usuario: {
      id: usuario.id,
      username: usuario.username,
      email: usuario.email
    }
  });
});

// Listar todos os usuários (rota administrativa)
app.get('/api/usuarios', (req, res) => {
  const listaPublica = usuarios.map(({ id, username, email, criadoEm }) => ({
    id,
    username,
    email,
    criadoEm
  }));
  res.json(listaPublica);
});

// ----------------------------------------------------------
// VIAGENS E ÔNIBUS
// ----------------------------------------------------------

// Listar todas as viagens (com suporte a filtros por origem, destino, data ou busca geral)
app.get('/api/viagens', (req, res) => {
  const { origem, destino, data, busca } = req.query;

  let resultado = viagens;

  if (busca) {
    const termo = busca.toLowerCase();
    resultado = resultado.filter((v) =>
      v.origem.toLowerCase().includes(termo) ||
      v.destino.toLowerCase().includes(termo) ||
      v.empresa.toLowerCase().includes(termo)
    );
  }

  if (origem) {
    resultado = resultado.filter((v) =>
      v.origem.toLowerCase().includes(origem.toLowerCase())
    );
  }

  if (destino) {
    resultado = resultado.filter((v) =>
      v.destino.toLowerCase().includes(destino.toLowerCase())
    );
  }

  if (data) {
    resultado = resultado.filter((v) => v.data === data);
  }

  res.json(resultado);
});

// Obter detalhes de uma viagem específica por ID
app.get('/api/viagens/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const viagem = viagens.find((v) => v.id === id);

  if (!viagem) {
    return res.status(404).json({ erro: 'Viagem não encontrada.' });
  }

  res.json(viagem);
});

// Cadastrar nova viagem
app.post('/api/viagens', (req, res) => {
  const { origem, destino, data, horario, empresa, preco, assentosTotais, imagem } = req.body;

  if (!origem || !destino || !data || !horario || !empresa || !preco) {
    return res.status(400).json({
      erro: 'Campos obrigatórios: origem, destino, data, horario, empresa e preco.'
    });
  }

  const novaViagem = {
    id: viagens.length > 0 ? Math.max(...viagens.map(v => v.id)) + 1 : 1,
    origem: origem.trim(),
    destino: destino.trim(),
    data,
    horario,
    empresa: empresa.trim(),
    preco: parseFloat(preco),
    assentosTotais: parseInt(assentosTotais, 10) || 40,
    assentosDisponiveis: parseInt(assentosTotais, 10) || 40,
    imagem: imagem || 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=600&auto=format&fit=crop&q=80'
  };

  viagens.push(novaViagem);

  res.status(201).json({
    mensagem: 'Viagem cadastrada com sucesso!',
    viagem: novaViagem
  });
});

// Atualizar viagem existente
app.put('/api/viagens/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const index = viagens.findIndex((v) => v.id === id);

  if (index === -1) {
    return res.status(404).json({ erro: 'Viagem não encontrada.' });
  }

  const { origem, destino, data, horario, empresa, preco, assentosDisponiveis, imagem } = req.body;

  viagens[index] = {
    ...viagens[index],
    ...(origem && { origem: origem.trim() }),
    ...(destino && { destino: destino.trim() }),
    ...(data && { data }),
    ...(horario && { horario }),
    ...(empresa && { empresa: empresa.trim() }),
    ...(preco && { preco: parseFloat(preco) }),
    ...(assentosDisponiveis !== undefined && { assentosDisponiveis: parseInt(assentosDisponiveis, 10) }),
    ...(imagem && { imagem })
  };

  res.json({
    mensagem: 'Viagem atualizada com sucesso!',
    viagem: viagens[index]
  });
});

// Remover viagem
app.delete('/api/viagens/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const index = viagens.findIndex((v) => v.id === id);

  if (index === -1) {
    return res.status(404).json({ erro: 'Viagem não encontrada.' });
  }

  const [removida] = viagens.splice(index, 1);
  res.json({
    mensagem: 'Viagem removida com sucesso!',
    viagem: removida
  });
});

// ----------------------------------------------------------
// RESERVAS DE PASSAGENS
// ----------------------------------------------------------

// Listar todas as reservas (ou filtrar por passageiroEmail)
app.get('/api/reservas', (req, res) => {
  const { email } = req.query;

  let resultado = reservas;
  if (email) {
    resultado = resultado.filter((r) => r.passageiroEmail.toLowerCase() === email.toLowerCase());
  }

  res.json(resultado);
});

// Criar reserva para uma viagem
app.post('/api/reservas', (req, res) => {
  const { viagemId, passageiroNome, passageiroEmail, passageiroCpf, assento, formaPagamento, parcelas } = req.body;

  if (!viagemId || !passageiroNome || !passageiroEmail) {
    return res.status(400).json({
      erro: 'Campos obrigatórios: viagemId, passageiroNome e passageiroEmail.'
    });
  }

  const viagem = viagens.find((v) => v.id === parseInt(viagemId, 10));

  if (!viagem) {
    return res.status(404).json({ erro: 'Viagem informada não existe.' });
  }

  if (viagem.assentosDisponiveis <= 0) {
    return res.status(400).json({ erro: 'Desculpe, todos os assentos desta viagem estão esgotados.' });
  }

  // Decrementa um assento da viagem
  viagem.assentosDisponiveis -= 1;

  const metodoPagamento = (formaPagamento || 'PIX').toUpperCase();
  const precoFinal = metodoPagamento === 'PIX' ? Number((viagem.preco * 0.95).toFixed(2)) : viagem.preco;
  const novoBilhete = `NB-${Date.now().toString().slice(-6)}`;

  const novaReserva = {
    id: reservas.length > 0 ? Math.max(...reservas.map(r => r.id)) + 1 : 1,
    codigoBilhete: novoBilhete,
    viagemId: viagem.id,
    origem: viagem.origem,
    destino: viagem.destino,
    data: viagem.data,
    horario: viagem.horario,
    empresa: viagem.empresa,
    precoOriginal: viagem.preco,
    valorPago: precoFinal,
    passageiroNome: passageiroNome.trim(),
    passageiroEmail: passageiroEmail.trim(),
    passageiroCpf: passageiroCpf ? passageiroCpf.trim() : 'Não informado',
    assento: assento ? parseInt(assento, 10) : Math.floor(Math.random() * 40) + 1,
    formaPagamento: metodoPagamento,
    pagamento: {
      metodo: metodoPagamento,
      status: metodoPagamento === 'BOLETO' ? 'AGUARDANDO COMPENSAÇÃO' : 'APROVADO',
      parcelas: parcelas ? parseInt(parcelas, 10) : 1,
      descontoAplicado: metodoPagamento === 'PIX' ? '5% OFF' : 'Nenhum'
    },
    dataReserva: new Date().toISOString(),
    status: 'CONFIRMADA'
  };

  reservas.push(novaReserva);

  res.status(201).json({
    mensagem: 'Reserva e pagamento processados com sucesso!',
    reserva: novaReserva
  });
});

// Cancelar reserva por ID
app.delete('/api/reservas/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const index = reservas.findIndex((r) => r.id === id);

  if (index === -1) {
    return res.status(404).json({ erro: 'Reserva não encontrada.' });
  }

  const reservaCancelada = reservas[index];
  reservaCancelada.status = 'CANCELADA';

  // Devolve o assento para a viagem
  const viagem = viagens.find((v) => v.id === reservaCancelada.viagemId);
  if (viagem && viagem.assentosDisponiveis < viagem.assentosTotais) {
    viagem.assentosDisponiveis += 1;
  }

  reservas.splice(index, 1);

  res.json({
    mensagem: 'Reserva cancelada com sucesso! O assento foi liberado.',
    reserva: reservaCancelada
  });
});

// Tratamento de rotas inexistentes (404)
app.use((req, res) => {
  res.status(404).json({
    erro: 'Rota não encontrada na API do NEWBUS.'
  });
});

// Inicialização do servidor (apenas em ambiente local / fora da Vercel)
if (process.env.NODE_ENV !== 'production' || !process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`===============================================`);
    console.log(`🚌 Servidor NEWBUS rodando na porta ${PORT}`);
    console.log(`🌐 Acesse o sistema em: http://localhost:${PORT}`);
    console.log(`📡 Status da API: http://localhost:${PORT}/api/status`);
    console.log(`===============================================`);
  });
}

// Exporta o app para o ambiente Serverless da Vercel
module.exports = app;
