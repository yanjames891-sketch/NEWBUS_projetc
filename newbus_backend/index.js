const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express = require('express');
const cors = require('cors');
const fs = require('fs');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Resolve o diretório do frontend (suporta pasta separada newbus_frondend ou raiz única)
const FRONTEND_DIR = fs.existsSync(path.join(__dirname, '..', 'newbus_frondend', 'homebus.html'))
  ? path.join(__dirname, '..', 'newbus_frondend')
  : __dirname;

// Servir arquivos estáticos do frontend (HTML, CSS, imagens)
app.use(express.static(FRONTEND_DIR));

// Configurações do ambiente
const PORT = process.env.PORT || 3333;
const API_KEY = process.env.API_KEY || 'newbus-secret-key';
const GEMINI_MODEL = (process.env.GEMINI_MODEL || 'gemini-2.5-flash').trim();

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
  },
  {
    id: 13,
    origem: 'Sousa - PB',
    destino: 'Cajazeiras - PB',
    data: '2026-11-05',
    horario: '07:30',
    duracao: '0h 45m',
    tipo: 'Convencional',
    empresa: 'Viação Rio Tinto',
    preco: 18.00,
    assentosTotais: 42,
    assentosDisponiveis: 26,
    imagem: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 14,
    origem: 'João Pessoa - PB',
    destino: 'Guarabira - PB',
    data: '2026-11-06',
    horario: '15:00',
    duracao: '1h 50m',
    tipo: 'Convencional',
    empresa: 'Expresso Guarabirense',
    preco: 26.50,
    assentosTotais: 44,
    assentosDisponiveis: 31,
    imagem: 'https://images.unsplash.com/photo-1570125909232-eb263c188f7e?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 15,
    origem: 'Recife - PE',
    destino: 'Caruaru - PE',
    data: '2026-11-06',
    horario: '13:00',
    duracao: '2h 15m',
    tipo: 'Executivo',
    empresa: 'Progresso Viagens',
    preco: 39.00,
    assentosTotais: 44,
    assentosDisponiveis: 18,
    imagem: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 16,
    origem: 'Recife - PE',
    destino: 'Petrolina - PE',
    data: '2026-11-07',
    horario: '21:30',
    duracao: '9h 30m',
    tipo: 'Leito Cama',
    empresa: 'Progresso Viagens',
    preco: 135.00,
    assentosTotais: 32,
    assentosDisponiveis: 9,
    imagem: 'https://images.unsplash.com/photo-1570125909232-eb263c188f7e?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 17,
    origem: 'Natal - RN',
    destino: 'Mossoró - RN',
    data: '2026-11-07',
    horario: '08:00',
    duracao: '4h 15m',
    tipo: 'Executivo',
    empresa: 'Viação Nordeste',
    preco: 62.00,
    assentosTotais: 42,
    assentosDisponiveis: 20,
    imagem: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 18,
    origem: 'Natal - RN',
    destino: 'Pipa - RN',
    data: '2026-11-08',
    horario: '10:30',
    duracao: '1h 45m',
    tipo: 'Convencional',
    empresa: 'Expresso Litoral',
    preco: 28.00,
    assentosTotais: 40,
    assentosDisponiveis: 12,
    imagem: 'https://images.unsplash.com/photo-1570125909232-eb263c188f7e?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 19,
    origem: 'João Pessoa - PB',
    destino: 'Fortaleza - CE',
    data: '2026-11-08',
    horario: '19:00',
    duracao: '9h 00m',
    tipo: 'Leito Total',
    empresa: 'Expresso Guanabara',
    preco: 145.00,
    assentosTotais: 36,
    assentosDisponiveis: 7,
    imagem: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 20,
    origem: 'Juazeiro do Norte - CE',
    destino: 'Campina Grande - PB',
    data: '2026-11-09',
    horario: '20:15',
    duracao: '6h 30m',
    tipo: 'Semi-Leito',
    empresa: 'Expresso Guanabara',
    preco: 92.00,
    assentosTotais: 42,
    assentosDisponiveis: 16,
    imagem: 'https://images.unsplash.com/photo-1570125909232-eb263c188f7e?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 21,
    origem: 'Recife - PE',
    destino: 'Maceió - AL',
    data: '2026-11-09',
    horario: '07:30',
    duracao: '4h 00m',
    tipo: 'Executivo',
    empresa: 'Real Alagoas',
    preco: 58.00,
    assentosTotais: 44,
    assentosDisponiveis: 24,
    imagem: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 22,
    origem: 'Maceió - AL',
    destino: 'Maragogi - AL',
    data: '2026-11-10',
    horario: '09:00',
    duracao: '2h 20m',
    tipo: 'Convencional',
    empresa: 'Real Alagoas',
    preco: 36.00,
    assentosTotais: 42,
    assentosDisponiveis: 15,
    imagem: 'https://images.unsplash.com/photo-1570125909232-eb263c188f7e?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 23,
    origem: 'Recife - PE',
    destino: 'Salvador - BA',
    data: '2026-11-10',
    horario: '18:00',
    duracao: '12h 00m',
    tipo: 'Leito Cama',
    empresa: 'Catedral Turismo',
    preco: 175.00,
    assentosTotais: 32,
    assentosDisponiveis: 8,
    imagem: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 24,
    origem: 'Salvador - BA',
    destino: 'Feira de Santana - BA',
    data: '2026-11-11',
    horario: '14:30',
    duracao: '1h 50m',
    tipo: 'Executivo',
    empresa: 'Rota Transportes',
    preco: 33.00,
    assentosTotais: 44,
    assentosDisponiveis: 29,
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
  res.sendFile(path.join(FRONTEND_DIR, 'homebus.html'));
});

// Listar todas as cidades e locais disponíveis
app.get('/api/locais', (req, res) => {
  const origens = [...new Set(viagens.map(v => v.origem))];
  const destinos = [...new Set(viagens.map(v => v.destino))];
  const todasCidades = [...new Set([...origens, ...destinos])].sort();

  const estados = {
    'Paraíba (PB)': todasCidades.filter(c => c.includes('- PB')),
    'Pernambuco (PE)': todasCidades.filter(c => c.includes('- PE')),
    'Rio Grande do Norte (RN)': todasCidades.filter(c => c.includes('- RN')),
    'Ceará (CE)': todasCidades.filter(c => c.includes('- CE')),
    'Alagoas (AL)': todasCidades.filter(c => c.includes('- AL')),
    'Bahia (BA)': todasCidades.filter(c => c.includes('- BA'))
  };

  res.json({
    totalCidades: todasCidades.length,
    cidades: todasCidades,
    estados
  });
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

// Configuração pública do Google Maps (lê GOOGLE_MAPS_API_KEY do .env / Vercel)
app.get('/api/config/maps', (req, res) => {
  const apiKey = (process.env.GOOGLE_MAPS_API_KEY || '').trim();
  res.json({
    configured: Boolean(apiKey),
    googleMapsApiKey: apiKey
  });
});

// Status público da integração com Google Gemini (nunca expõe a chave secreta)
app.get('/api/config/gemini', (req, res) => {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  res.json({
    configured: Boolean(apiKey),
    model: GEMINI_MODEL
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
  const { origem, destino, data, horario, duracao, tipo, empresa, preco, assentosTotais, imagem } = req.body;

  if (!origem || !destino || !data || !horario || !empresa || !preco) {
    return res.status(400).json({
      erro: 'Campos obrigatórios: origem, destino, data, horario, empresa e preco.'
    });
  }

  const totalAssentos = parseInt(assentosTotais, 10) || 40;
  const novaViagem = {
    id: viagens.length > 0 ? Math.max(...viagens.map(v => v.id)) + 1 : 1,
    origem: origem.trim(),
    destino: destino.trim(),
    data,
    horario,
    duracao: duracao ? String(duracao).trim() : 'Direto',
    tipo: tipo ? String(tipo).trim() : 'Convencional',
    empresa: empresa.trim(),
    preco: parseFloat(preco),
    assentosTotais: totalAssentos,
    assentosDisponiveis: totalAssentos,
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

  const ocupados = new Set(
    reservas.filter(r => r.viagemId === viagem.id && r.status !== 'CANCELADA').map(r => r.assento)
  );
  const limiteAssentos = viagem.assentosTotais || 40;
  let assentoEscolhido = assento ? parseInt(assento, 10) : null;

  if (assentoEscolhido !== null) {
    if (Number.isNaN(assentoEscolhido) || assentoEscolhido < 1 || assentoEscolhido > limiteAssentos) {
      return res.status(400).json({ erro: `Informe um assento entre 1 e ${limiteAssentos}.` });
    }
    if (ocupados.has(assentoEscolhido)) {
      return res.status(409).json({ erro: `O assento ${assentoEscolhido} já está ocupado.` });
    }
  } else {
    const livres = [];
    for (let n = 1; n <= limiteAssentos; n++) {
      if (!ocupados.has(n)) livres.push(n);
    }
    assentoEscolhido = livres.length > 0
      ? livres[Math.floor(Math.random() * livres.length)]
      : Math.floor(Math.random() * limiteAssentos) + 1;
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
    assento: assentoEscolhido,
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

// ----------------------------------------------------------
// CHATBOT DE ATENDIMENTO AO CLIENTE (OPÇÕES E PREÇOS)
// ----------------------------------------------------------

function normalizarTextoChat(texto) {
  return String(texto || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function extrairNomeCidadeSemUF(cidade) {
  return String(cidade || '').split(' - ')[0].trim();
}

function formatarPrecoBR(valor) {
  return `R$ ${Number(valor).toFixed(2).replace('.', ',')}`;
}

const ESTADOS_CHAT = {
  pb: { sigla: 'PB', nome: 'Paraíba' },
  paraiba: { sigla: 'PB', nome: 'Paraíba' },
  pe: { sigla: 'PE', nome: 'Pernambuco' },
  pernambuco: { sigla: 'PE', nome: 'Pernambuco' },
  rn: { sigla: 'RN', nome: 'Rio Grande do Norte' },
  'rio grande do norte': { sigla: 'RN', nome: 'Rio Grande do Norte' },
  ce: { sigla: 'CE', nome: 'Ceará' },
  ceara: { sigla: 'CE', nome: 'Ceará' },
  al: { sigla: 'AL', nome: 'Alagoas' },
  alagoas: { sigla: 'AL', nome: 'Alagoas' },
  ba: { sigla: 'BA', nome: 'Bahia' },
  bahia: { sigla: 'BA', nome: 'Bahia' }
};

function aplicarFiltrosExtrasChat(lista, texto) {
  let filtrada = [...lista];

  // Filtro opcional por turno na mesma frase (ex: "Recife de noite")
  if (/\bmanha\b/.test(texto)) {
    filtrada = filtrada.filter(v => {
      const h = parseInt(v.horario.split(':')[0], 10);
      return h >= 5 && h < 12;
    });
  } else if (/\btarde\b/.test(texto)) {
    filtrada = filtrada.filter(v => {
      const h = parseInt(v.horario.split(':')[0], 10);
      return h >= 12 && h < 18;
    });
  } else if (/\bnoite\b|\bmadrugada\b/.test(texto)) {
    filtrada = filtrada.filter(v => {
      const h = parseInt(v.horario.split(':')[0], 10);
      return h >= 18 || h < 5;
    });
  }

  // Filtro opcional por categoria de ônibus
  if (/leito cama/.test(texto)) {
    filtrada = filtrada.filter(v => normalizarTextoChat(v.tipo).includes('leito cama'));
  } else if (/semi.?leito/.test(texto)) {
    filtrada = filtrada.filter(v => normalizarTextoChat(v.tipo).includes('semi-leito'));
  } else if (/leito/.test(texto)) {
    filtrada = filtrada.filter(v => normalizarTextoChat(v.tipo).includes('leito'));
  } else if (/executivo/.test(texto)) {
    filtrada = filtrada.filter(v => normalizarTextoChat(v.tipo).includes('executivo'));
  } else if (/convencional/.test(texto)) {
    filtrada = filtrada.filter(v => normalizarTextoChat(v.tipo).includes('convencional'));
  }

  return filtrada;
}

function montarContextoGemini() {
  const catalogo = viagens.map(v => ({
    id: v.id,
    origem: v.origem,
    destino: v.destino,
    data: v.data,
    horario: v.horario,
    duracao: v.duracao,
    tipo: v.tipo,
    empresa: v.empresa,
    precoNormal: v.preco,
    precoPix5Off: Number((v.preco * 0.95).toFixed(2)),
    assentosDisponiveis: v.assentosDisponiveis
  }));

  return [
    'Você é o Assistente Virtual oficial da NEWBUS, uma empresa de passagens de ônibus no Nordeste do Brasil.',
    'Responda sempre em português do Brasil, de forma profissional, cordial, clara e objetiva.',
    'Use EXCLUSIVAMENTE os dados reais do catálogo abaixo ao informar rotas, horários, empresas, vagas e preços. Nunca invente rotas ou tarifas.',
    'Políticas NEWBUS: PIX tem 5% de desconto automático e emissão imediata; Cartão de Crédito parcela em até 12x (até 3x sem juros); Boleto Bancário disponível; Bagageiro inferior até 30 kg gratuitos + 5 kg de bagagem de mão; Embarque com documento oficial com foto e bilhete digital 30 min antes; Cancelamento/remarcação com até 3 horas de antecedência.',
    `Catálogo atual de viagens (${catalogo.length} opções): ${JSON.stringify(catalogo)}`,
    'No campo JSON "viagemIds", inclua os IDs numéricos das viagens do catálogo mais relevantes para a pergunta (máximo 6, ou [] se for apenas dúvida institucional).'
  ].join('\n');
}

async function consultarGeminiChatbot(mensagem, historico, apiKey) {
  if (!apiKey || typeof fetch !== 'function') return null;

  const contents = [];
  if (Array.isArray(historico)) {
    historico.slice(-6).forEach(turno => {
      if (!turno || !turno.texto) return;
      contents.push({
        role: turno.remetente === 'user' ? 'user' : 'model',
        parts: [{ text: String(turno.texto).slice(0, 600) }]
      });
    });
  }
  contents.push({ role: 'user', parts: [{ text: mensagem }] });

  const payload = {
    systemInstruction: {
      parts: [{ text: montarContextoGemini() }]
    },
    contents,
    generationConfig: {
      temperature: 0.4,
      maxOutputTokens: 700,
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          resposta: { type: 'STRING' },
          viagemIds: { type: 'ARRAY', items: { type: 'INTEGER' } },
          sugestoes: { type: 'ARRAY', items: { type: 'STRING' } }
        },
        required: ['resposta', 'viagemIds', 'sugestoes']
      }
    }
  };

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(GEMINI_MODEL)}:generateContent`;
    const resp = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      body: JSON.stringify(payload),
      signal: controller.signal
    });

    if (!resp.ok) {
      const erroTexto = await resp.text().catch(() => '');
      console.warn(`Gemini API HTTP ${resp.status}:`, erroTexto.slice(0, 200));
      return { erroStatus: resp.status };
    }

    const data = await resp.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) return null;

    const parsed = JSON.parse(rawText);
    const ids = Array.isArray(parsed.viagemIds) ? parsed.viagemIds : [];
    const viagensSelecionadas = ids
      .map(id => viagens.find(v => v.id === Number(id)))
      .filter(Boolean)
      .slice(0, 6);

    const sugestoes = Array.isArray(parsed.sugestoes) && parsed.sugestoes.length > 0
      ? parsed.sugestoes.slice(0, 4).map(String)
      : ['Viagens mais baratas', 'Formas de pagamento', 'Ver opções de viagem'];

    return {
      resposta: String(parsed.resposta || '').trim(),
      viagens: viagensSelecionadas,
      sugestoes,
      poweredBy: 'gemini',
      model: GEMINI_MODEL
    };
  } catch (err) {
    console.warn('Falha ao consultar Gemini API:', err.message);
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

app.post('/api/chatbot', async (req, res) => {
  const mensagemOriginal = String(req.body?.mensagem || '').trim();
  const historico = Array.isArray(req.body?.historico) ? req.body.historico : [];
  const geminiKey = String(
    process.env.GEMINI_API_KEY || req.body?.apiKey || req.headers['x-gemini-api-key'] || ''
  ).trim();
  const texto = normalizarTextoChat(mensagemOriginal);

  if (!texto) {
    return res.json({
      resposta: 'Olá! Sou o assistente virtual da NEWBUS. Como posso ajudar você a planejar sua viagem hoje?',
      viagens: viagens.slice(0, 4),
      sugestoes: ['Ver opções de viagem', 'Viagens mais baratas', 'João Pessoa para Recife', 'Formas de pagamento'],
      poweredBy: geminiKey ? 'gemini' : 'local',
      model: GEMINI_MODEL
    });
  }

  // Consulta por código de bilhete (mantém busca direta exata nas reservas antes da IA)
  const matchBilheteDirect = mensagemOriginal.match(/\b(NB-[A-Z0-9-]+)\b/i);
  if (!matchBilheteDirect && geminiKey) {
    const respostaGemini = await consultarGeminiChatbot(mensagemOriginal, historico, geminiKey);
    if (respostaGemini && respostaGemini.resposta) {
      return res.json(respostaGemini);
    }
  }

  const originalJson = res.json.bind(res);
  res.json = (body) => originalJson({ poweredBy: 'local', model: GEMINI_MODEL, ...body });

  // 0. Consulta de bilhete / reserva por código (ex: NB-2026-001)
  const matchBilhete = mensagemOriginal.match(/\b(NB-[A-Z0-9-]+)\b/i);
  if (matchBilhete) {
    const codigo = matchBilhete[1].toUpperCase();
    const reserva = reservas.find(r => String(r.codigoBilhete).toUpperCase() === codigo);
    if (reserva) {
      return res.json({
        resposta: `Localizei sua reserva ${reserva.codigoBilhete}:\n• Passageiro: ${reserva.passageiroNome}\n• Assento: Nº ${reserva.assento}\n• Status: ${reserva.status}`,
        viagens: viagens.filter(v => v.id === reserva.viagemId),
        sugestoes: ['Embarque e documentos', 'Cancelamento', 'Ver opções de viagem']
      });
    }
    return res.json({
      resposta: `Não encontrei nenhuma reserva ativa com o código ${codigo}. Confira se o código está correto ou consulte suas passagens disponíveis:`,
      viagens: [],
      sugestoes: ['Ver opções de viagem', 'Embarque e documentos']
    });
  }

  // Coleta todas as cidades cadastradas e verifica quais aparecem na mensagem (ordenadas pela posição)
  const cidadesUnicas = [...new Set(viagens.flatMap(v => [extrairNomeCidadeSemUF(v.origem), extrairNomeCidadeSemUF(v.destino)]))];
  const cidadesMencionadas = cidadesUnicas
    .map(nome => ({ nome, idx: texto.indexOf(normalizarTextoChat(nome)) }))
    .filter(item => item.idx !== -1)
    .sort((a, b) => a.idx - b.idx)
    .map(item => item.nome);

  // 1. Consulta por rota (Origem -> Destino) ou cidade específica
  if (cidadesMencionadas.length >= 2) {
    const origemBusca = normalizarTextoChat(cidadesMencionadas[0]);
    const destinoBusca = normalizarTextoChat(cidadesMencionadas[1]);
    let encontradas = viagens.filter(v =>
      normalizarTextoChat(v.origem).includes(origemBusca) &&
      normalizarTextoChat(v.destino).includes(destinoBusca)
    );

    if (encontradas.length === 0) {
      encontradas = viagens.filter(v =>
        (normalizarTextoChat(v.origem).includes(origemBusca) || normalizarTextoChat(v.destino).includes(origemBusca)) &&
        (normalizarTextoChat(v.origem).includes(destinoBusca) || normalizarTextoChat(v.destino).includes(destinoBusca))
      );
    }

    const filtradas = aplicarFiltrosExtrasChat(encontradas, texto);
    const resultado = filtradas.length > 0 ? filtradas : encontradas;

    if (resultado.length > 0) {
      const menor = Math.min(...resultado.map(v => v.preco));
      return res.json({
        resposta: `Encontrei ${resultado.length} opção(ões) entre ${cidadesMencionadas[0]} e ${cidadesMencionadas[1]}, a partir de ${formatarPrecoBR(menor)} (${formatarPrecoBR(menor * 0.95)} no PIX com 5% OFF):`,
        viagens: resultado,
        sugestoes: ['Viagens mais baratas', 'Formas de pagamento', 'Embarque e documentos']
      });
    }

    return res.json({
      resposta: `No momento não há rota direta de ${cidadesMencionadas[0]} para ${cidadesMencionadas[1]}. Veja opções saindo de ${cidadesMencionadas[0]}:`,
      viagens: viagens.filter(v => normalizarTextoChat(v.origem).includes(origemBusca)).slice(0, 5),
      sugestoes: ['Ver opções de viagem', 'Viagens mais baratas']
    });
  }

  if (cidadesMencionadas.length === 1) {
    const cidade = cidadesMencionadas[0];
    const cidadeNorm = normalizarTextoChat(cidade);
    const encontradas = viagens.filter(v =>
      normalizarTextoChat(v.origem).includes(cidadeNorm) ||
      normalizarTextoChat(v.destino).includes(cidadeNorm)
    );
    const filtradas = aplicarFiltrosExtrasChat(encontradas, texto);
    const resultado = filtradas.length > 0 ? filtradas : encontradas;

    if (resultado.length > 0) {
      const menor = Math.min(...resultado.map(v => v.preco));
      return res.json({
        resposta: `Temos ${resultado.length} viagem(ns) envolvendo ${cidade}, a partir de ${formatarPrecoBR(menor)} (${formatarPrecoBR(menor * 0.95)} no PIX):`,
        viagens: resultado.slice(0, 6),
        sugestoes: ['Viagens mais baratas', 'Ônibus Leito', 'Formas de pagamento']
      });
    }
  }

  // 2. Consulta por Estado (PB, PE, RN, CE, AL, BA)
  const estadoEncontrado = Object.entries(ESTADOS_CHAT).find(([chave]) =>
    new RegExp(`\\b${chave}\\b`).test(texto)
  );
  if (estadoEncontrado) {
    const { sigla, nome } = estadoEncontrado[1];
    const noEstado = viagens.filter(v =>
      v.origem.includes(`- ${sigla}`) || v.destino.includes(`- ${sigla}`)
    );
    if (noEstado.length > 0) {
      const menor = Math.min(...noEstado.map(v => v.preco));
      return res.json({
        resposta: `Temos ${noEstado.length} opção(ões) de viagem em ${nome} (${sigla}), a partir de ${formatarPrecoBR(menor)}:`,
        viagens: noEstado.slice(0, 6),
        sugestoes: ['Viagens mais baratas', 'Ver opções de viagem', 'Formas de pagamento']
      });
    }
  }

  // 3. Filtro por orçamento ("até R$ 50", "menos de 60")
  const matchOrcamento = texto.match(/(?:ate|menos de|abaixo de|maximo|r\$)\s*(\d+(?:[.,]\d+)?)/);
  if (matchOrcamento) {
    const limite = parseFloat(matchOrcamento[1].replace(',', '.'));
    const baratas = viagens.filter(v => v.preco <= limite).sort((a, b) => a.preco - b.preco);
    if (baratas.length > 0) {
      return res.json({
        resposta: `Encontrei ${baratas.length} opção(ões) de viagem até ${formatarPrecoBR(limite)} (com 5% de desconto adicional no PIX):`,
        viagens: baratas.slice(0, 6),
        sugestoes: ['Viagens mais baratas', 'Ver opções de viagem', 'Formas de pagamento']
      });
    }
    return res.json({
      resposta: `Não encontramos passagens abaixo de ${formatarPrecoBR(limite)}. O menor valor disponível hoje é ${formatarPrecoBR(Math.min(...viagens.map(v => v.preco)))}. Veja as opções mais econômicas:`,
      viagens: [...viagens].sort((a, b) => a.preco - b.preco).slice(0, 5),
      sugestoes: ['Ver opções de viagem', 'Formas de pagamento']
    });
  }

  // 4. Filtro exclusivo por categoria de conforto ou turno
  const porExtras = aplicarFiltrosExtrasChat(viagens, texto);
  if (porExtras.length > 0 && porExtras.length < viagens.length) {
    const ordenadas = [...porExtras].sort((a, b) => a.preco - b.preco);
    return res.json({
      resposta: `Encontrei ${ordenadas.length} viagem(ns) com o perfil solicitado, a partir de ${formatarPrecoBR(ordenadas[0].preco)}:`,
      viagens: ordenadas.slice(0, 6),
      sugestoes: ['Viagens mais baratas', 'Ver opções de viagem', 'Formas de pagamento']
    });
  }

  // 5. Viagens mais baratas / promoções
  if (/barat|promoc|ofert|econom|menor preco|desconto/.test(texto)) {
    const ordenadas = [...viagens].sort((a, b) => a.preco - b.preco).slice(0, 6);
    return res.json({
      resposta: `Confira as ${ordenadas.length} passagens mais econômicas disponíveis (no PIX você ganha 5% OFF automático):`,
      viagens: ordenadas,
      sugestoes: ['Até R$ 40', 'Formas de pagamento', 'João Pessoa para Recife']
    });
  }

  // 6. Políticas de atendimento (Embarque, Bagagem, Cancelamento)
  if (/bagag|mala|peso|volume|kg/.test(texto)) {
    return res.json({
      resposta: [
        'Política de Bagagem NEWBUS:',
        '• Bagageiro inferior: até 30 kg por passageiro sem custo adicional.',
        '• Bagagem de mão: até 5 kg no compartimento superior da cabine.',
        '• Identifique suas malas com nome e telefone antes do embarque.'
      ].join('\n'),
      viagens: [],
      sugestoes: ['Embarque e documentos', 'Cancelamento', 'Ver opções de viagem']
    });
  }

  if (/embarq|document|rg|cnh|identidade|antecedenc|bilhete/.test(texto)) {
    return res.json({
      resposta: [
        'Orientações para Embarque:',
        '• Apresente documento oficial com foto (RG, CNH ou Passaporte) + bilhete digital no celular.',
        '• Recomendamos chegar à rodoviária com 30 minutos de antecedência.',
        '• Já tem código de bilhete? Digite aqui (ex: NB-2026-001) para consultar.'
      ].join('\n'),
      viagens: [],
      sugestoes: ['Política de bagagem', 'Formas de pagamento', 'Ver opções de viagem']
    });
  }

  if (/cancel|remarc|reembols|troca|estorn/.test(texto)) {
    return res.json({
      resposta: [
        'Cancelamento e Remarcação:',
        '• Você pode cancelar ou remarcar com até 3 horas de antecedência antes da partida.',
        '• O assento é liberado imediatamente no sistema e o estorno segue o método utilizado (PIX em minutos ou estorno na fatura do cartão).'
      ].join('\n'),
      viagens: [],
      sugestoes: ['Formas de pagamento', 'Embarque e documentos', 'Ver opções de viagem']
    });
  }

  // 7. Formas de pagamento
  if (/pagament|pix|cartao|credito|boleto|parcel/.test(texto)) {
    return res.json({
      resposta: [
        'Formas de Pagamento Aceitas:',
        '• 💠 PIX Instantâneo: 5% de desconto automático e emissão imediata do bilhete.',
        '• 💳 Cartão de Crédito: até 12x (até 3x sem juros) nas principais bandeiras.',
        '• 📄 Boleto Bancário: compensação bancária segura sem precisar de cartão.'
      ].join('\n'),
      viagens: [],
      sugestoes: ['Viagens mais baratas', 'Ver opções de viagem', 'Embarque e documentos']
    });
  }

  // 8. Estados / cobertura / opções / preços
  if (/estado|cobert|onde atend|opco|viagen|viagem|preco|valor|rotas|destin|cidad|horari|tud|list|quais|tabela/.test(texto)) {
    const destaque = [...viagens].sort((a, b) => a.preco - b.preco).slice(0, 6);
    return res.json({
      resposta: `Operamos ${viagens.length} viagens em 6 estados (PB, PE, RN, CE, AL e BA), com tarifas entre ${formatarPrecoBR(18)} e ${formatarPrecoBR(175)}. Confira as principais opções:`,
      viagens: destaque,
      sugestoes: ['Para Paraíba', 'Para Pernambuco', 'Ônibus Leito', 'Até R$ 50']
    });
  }

  // 9. Saudação ou ajuda
  if (/^(oi|ola|bom dia|boa tarde|boa noite|ajuda|menu|inicio)/.test(texto)) {
    return res.json({
      resposta: 'Olá! 👋 Bem-vindo à Central de Atendimento NEWBUS. Posso consultar horários, preços (com 5% OFF no PIX), classes de ônibus e políticas de embarque. Como posso ajudar?',
      viagens: viagens.slice(0, 4),
      sugestoes: ['Ver opções de viagem', 'Viagens mais baratas', 'Formas de pagamento', 'Embarque e documentos']
    });
  }

  // 10. Fallback profissional
  return res.json({
    resposta: 'Não encontrei correspondência exata para sua pergunta, mas posso ajudar com:\n• Busca por cidade, estado ou rota (ex: "Recife", "PB", "João Pessoa para Natal")\n• Orçamento e classe (ex: "até R$ 50", "Ônibus Leito", "saídas à noite")\n• Pagamento, bagagem, embarque e cancelamento.',
    viagens: [...viagens].sort((a, b) => a.preco - b.preco).slice(0, 4),
    sugestoes: ['Ver opções de viagem', 'Viagens mais baratas', 'Formas de pagamento', 'Embarque e documentos']
  });
});

// Tratamento de rotas inexistentes (404)
app.use((req, res) => {
  res.status(404).json({
    erro: 'Rota não encontrada na API do NEWBUS.'
  });
});

// Inicialização do servidor (apenas quando executado diretamente fora da Vercel)
if (require.main === module && !process.env.VERCEL) {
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
