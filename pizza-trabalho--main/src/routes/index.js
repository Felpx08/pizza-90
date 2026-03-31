const express  = require('express'); // Importa o framework Express para criar o servidor e definir as rotas da API.
const jwt      = require('jsonwebtoken'); // Importa a biblioteca jsonwebtoken para lidar com a criação e verificação de tokens JWT, que são usados para autenticação e autorização na API.
const router   = express.Router(); // Cria um roteador do Express para definir as rotas da API. O roteador é um objeto que permite agrupar rotas relacionadas e aplicá-las a um caminho específico, neste caso, todas as rotas definidas neste arquivo serão prefixadas com '/api' quando importadas no arquivo principal index.js.
const auth     = require('../middlewares/auth'); // Importa o middleware de autenticação para proteger as rotas que exigem autenticação. Ele verifica se o token JWT fornecido na requisição é válido e, se for, permite o acesso à rota; caso contrário, retorna um erro de autorização.

const Usuario  = require('../models/Usuario'); // Importa o modelo de Usuário para lidar com autenticação e gerenciamento de usuários na API.
const Pizza    = require('../models/Pizza'); // Importa o modelo de Pizza para lidar com as operações relacionadas às pizzas, como criar, atualizar, deletar e buscar pizzas na API.
const Cliente  = require('../models/Cliente'); // Importa o modelo de Cliente para lidar com as operações relacionadas aos clientes, como criar, atualizar, deletar e buscar clientes na API.
const Pedido   = require('../models/Pedido'); // Importa o modelo de Pedido para lidar com as operações relacionadas aos pedidos, como criar, atualizar, deletar e buscar pedidos na API.

router.post('/auth/login', async (req, res) => {  // Rota para autenticação de usuários. Ele recebe as credenciais (e-mail e senha) no corpo da requisição, verifica se o usuário existe e se a senha está correta. Se a autenticação for bem-sucedida, ele gera um token JWT contendo as informações do usuário e retorna esse token junto com os dados do usuário; caso contrário, retorna um erro indicando que as credenciais são inválidas ou que os campos obrigatórios não foram fornecidos.
  try {
    const { email, senha } = req.body;
    if (!email || !senha) return res.status(400).json({ erro: 'E-mail e senha são obrigatórios' });

    const usuario = await Usuario.findByEmail(email);
    if (!usuario) return res.status(401).json({ erro: 'Credenciais inválidas' });

    const ok = await Usuario.verificarSenha(senha, usuario.senha);
    if (!ok) return res.status(401).json({ erro: 'Credenciais inválidas' });

    const token = jwt.sign(
      { id: usuario.id, nome: usuario.nome, email: usuario.email, perfil: usuario.perfil },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    res.json({ token, usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email, perfil: usuario.perfil } });
  } catch (e) { res.status(500).json({ erro: e.message }); }
});

router.get('/pizzas', auth, async (req, res) => { // Rota para obter a lista de todas as pizzas disponíveis, com a opção de filtrar por nome usando um parâmetro de consulta. Esta rota é protegida por autenticação e só pode ser acessada por usuários autenticados. Ele tenta buscar as pizzas no banco de dados, aplicando o filtro de nome se fornecido, e retorna um array de objetos de pizza; caso contrário, retorna um erro indicando que ocorreu um erro no servidor.
  try { res.json(await Pizza.findAll()); }
  catch (e) { res.status(500).json({ erro: e.message }); }
});

router.get('/pizzas/:id', auth, async (req, res) => { // Rota para obter os detalhes de uma pizza específica pelo seu ID. Esta rota é protegida por autenticação e só pode ser acessada por usuários autenticados. Ele tenta buscar a pizza com o ID fornecido no banco de dados e retorna o objeto de pizza correspondente; caso contrário, retorna um erro indicando que a pizza não foi encontrada ou que ocorreu um erro no servidor.
  try {
    const p = await Pizza.findById(req.params.id);
    if (!p) return res.status(404).json({ erro: 'Pizza não encontrada' });
    res.json(p);
  } catch (e) { res.status(500).json({ erro: e.message }); }
});

router.post('/pizzas', auth, async (req, res) => { // Rota para criar uma nova pizza. Esta rota é protegida por autenticação e só pode ser acessada por usuários autenticados. Ele tenta criar uma nova pizza com as informações fornecidas no corpo da requisição. Se a pizza for criada com sucesso, retorna o objeto de pizza criado; caso contrário, retorna um erro indicando que os campos obrigatórios não foram fornecidos ou que ocorreu um erro no servidor.
  try {
    if (!req.body.nome || !req.body.ingredientes)
      return res.status(400).json({ erro: 'Nome e ingredientes são obrigatórios' });
    res.status(201).json(await Pizza.create(req.body));
  } catch (e) { res.status(500).json({ erro: e.message }); }
});

router.put('/pizzas/:id', auth, async (req, res) => { // Rota para atualizar as informações de uma pizza específica pelo seu ID. Esta rota é protegida por autenticação e só pode ser acessada por usuários autenticados. Ele tenta atualizar a pizza com o ID fornecido usando as informações enviadas no corpo da requisição. Se a pizza for atualizada com sucesso, retorna o objeto de pizza atualizado; caso contrário, retorna um erro indicando que a pizza não foi encontrada ou que ocorreu um erro no servidor.
  try {
    const p = await Pizza.update(req.params.id, req.body);
    if (!p) return res.status(404).json({ erro: 'Pizza não encontrada' });
    res.json(p);
  } catch (e) { res.status(500).json({ erro: e.message }); }
});

router.delete('/pizzas/:id', auth, async (req, res) => { // Rota para deletar uma pizza específica pelo seu ID. Esta rota é protegida por autenticação e só pode ser acessada por usuários autenticados. Ele tenta deletar a pizza com o ID fornecido. Se a pizza for deletada com sucesso, retorna uma mensagem de confirmação; caso contrário, retorna um erro indicando que a pizza não foi encontrada ou que ocorreu um erro no servidor.
  try {
    const ok = await Pizza.delete(req.params.id);
    if (!ok) return res.status(404).json({ erro: 'Pizza não encontrada' });
    res.json({ mensagem: 'Pizza deletada' });
  } catch (e) { res.status(500).json({ erro: e.message }); }
});

router.get('/clientes', auth, async (req, res) => {  // Rota para obter a lista de clientes, com a opção de filtrar por nome usando um parâmetro de consulta. Esta rota é protegida por autenticação e só pode ser acessada por usuários autenticados. Ele tenta buscar os clientes no banco de dados, aplicando o filtro de nome se fornecido, e retorna um array de objetos de cliente; caso contrário, retorna um erro indicando que ocorreu um erro no servidor.
  try { res.json(await Cliente.findAll(req.query.busca)); }
  catch (e) { res.status(500).json({ erro: e.message }); }
});

router.get('/clientes/:id', auth, async (req, res) => { // Rota para obter os detalhes de um cliente específico pelo seu ID. Esta rota é protegida por autenticação e só pode ser acessada por usuários autenticados. Ele tenta buscar o cliente com o ID fornecido no banco de dados e retorna o objeto de cliente correspondente; caso contrário, retorna um erro indicando que o cliente não foi encontrado ou que ocorreu um erro no servidor.
  try {
    const c = await Cliente.findById(req.params.id);
    if (!c) return res.status(404).json({ erro: 'Cliente não encontrado' });
    res.json(c);
  } catch (e) { res.status(500).json({ erro: e.message }); }
});

router.post('/clientes', auth, async (req, res) => { //   Rota para criar um novo cliente. Esta rota é protegida por autenticação e só pode ser acessada por usuários autenticados. Ele tenta criar um novo cliente com as informações fornecidas no corpo da requisição. Se o cliente for criado com sucesso, retorna o objeto de cliente criado; caso contrário, retorna um erro indicando que os campos obrigatórios não foram fornecidos ou que ocorreu um erro no servidor.

  try {
    if (!req.body.nome || !req.body.telefone)
      return res.status(400).json({ erro: 'Nome e telefone são obrigatórios' });
    res.status(201).json(await Cliente.create(req.body));
  } catch (e) { res.status(500).json({ erro: e.message }); }
});

router.put('/clientes/:id', auth, async (req, res) => { // Rota para atualizar as informações de um cliente específico pelo seu ID. Esta rota é protegida por autenticação e só pode ser acessada por usuários autenticados. Ele tenta atualizar o cliente com o ID fornecido usando as informações enviadas no corpo da requisição. Se o cliente for atualizado com sucesso, retorna o objeto de cliente atualizado; caso contrário, retorna um erro indicando que o cliente não foi encontrado ou que ocorreu um erro no servidor.
  try {
    const c = await Cliente.update(req.params.id, req.body);
    if (!c) return res.status(404).json({ erro: 'Cliente não encontrado' });
    res.json(c);
  } catch (e) { res.status(500).json({ erro: e.message }); }
});

router.delete('/clientes/:id', auth, async (req, res) => { // Rota para deletar um cliente específico pelo seu ID. Esta rota é protegida por autenticação e só pode ser acessada por usuários autenticados. Ele tenta deletar o cliente com o ID fornecido. Se o cliente for deletado com sucesso, retorna uma mensagem de confirmação; caso contrário, retorna um erro indicando que o cliente não foi encontrado ou que ocorreu um erro no servidor.
  try {
    const ok = await Cliente.delete(req.params.id);
    if (!ok) return res.status(404).json({ erro: 'Cliente não encontrado' });
    res.json({ mensagem: 'Cliente deletado' });
  } catch (e) { res.status(500).json({ erro: e.message }); }
});

router.get('/pedidos', auth, async (req, res) => { // Rota para obter a lista de todos os pedidos, com a opção de filtrar por garçom usando um parâmetro de consulta. Esta rota é protegida por autenticação e só pode ser acessada por usuários autenticados. Ele tenta buscar os pedidos no banco de dados, aplicando o filtro de garçom se fornecido, e retorna um array de objetos de pedido; caso contrário, retorna um erro indicando que ocorreu um erro no servidor.
  try {
    const filtros = {};
    if (req.query.garcom) filtros.garcomId = req.query.garcom;
    res.json(await Pedido.findAll(filtros));
  } catch (e) { res.status(500).json({ erro: e.message }); }
});

router.get('/pedidos/:id', auth, async (req, res) => {
  try {
    const p = await Pedido.findById(req.params.id);
    if (!p) return res.status(404).json({ erro: 'Pedido não encontrado' });
    res.json(p);
  } catch (e) { res.status(500).json({ erro: e.message }); }
});

router.post('/pedidos', auth, async (req, res) => { // Rota para criar um novo pedido. Esta rota é protegida por autenticação e só pode ser acessada por usuários autenticados. Ele tenta criar um novo pedido com as informações fornecidas no corpo da requisição. Se o pedido for criado com sucesso, retorna o objeto de pedido criado; caso contrário, retorna um erro indicando que os campos obrigatórios não foram fornecidos ou que ocorreu um erro no servidor.
  try {
    const { cliente, itens, formaPagamento } = req.body;
    if (!cliente || !itens?.length || !formaPagamento)
      return res.status(400).json({ erro: 'cliente, itens e formaPagamento são obrigatórios' });

    const novo = await Pedido.create({
      clienteId:      cliente,
      itens,
      taxaEntrega:    req.body.taxaEntrega,
      formaPagamento,
      troco:          req.body.troco,
      observacoes:    req.body.observacoes,
      mesa:           req.body.mesa,
      origem:         req.body.origem,
      garcomId:       req.body.garcom || req.usuario?.id,
    });
    res.status(201).json(novo);
  } catch (e) { res.status(400).json({ erro: e.message }); }
});

router.patch('/pedidos/:id/status', auth, async (req, res) => { // Rota para atualizar o status de um pedido específico pelo seu ID. Esta rota é protegida por autenticação e só pode ser acessada por usuários autenticados. Ele tenta atualizar o status do pedido com o ID fornecido usando o valor enviado no corpo da requisição. Se o status for atualizado com sucesso, retorna o objeto de pedido atualizado; caso contrário, retorna um erro indicando que o status é inválido, que o pedido não foi encontrado ou que ocorreu um erro no servidor.
  try {
    const validos = ['recebido','em_preparo','saiu_entrega','entregue','cancelado'];
    if (!validos.includes(req.body.status))
      return res.status(400).json({ erro: 'Status inválido' });
    const p = await Pedido.updateStatus(req.params.id, req.body.status);
    if (!p) return res.status(404).json({ erro: 'Pedido não encontrado' });
    res.json(p);
  } catch (e) { res.status(500).json({ erro: e.message }); }
});

router.delete('/pedidos/:id', auth, async (req, res) => { // Rota para deletar um pedido específico pelo seu ID. Esta rota é protegida por autenticação e só pode ser acessada por usuários autenticados. Ele tenta deletar o pedido com o ID fornecido. Se o pedido for deletado com sucesso, retorna uma mensagem de confirmação; caso contrário, retorna um erro indicando que o pedido não foi encontrado ou que ocorreu um erro no servidor.
  try {
    const ok = await Pedido.delete(req.params.id);
    if (!ok) return res.status(404).json({ erro: 'Pedido não encontrado' });
    res.json({ mensagem: 'Pedido deletado' });
  } catch (e) { res.status(500).json({ erro: e.message }); }
});

router.get('/usuarios', auth, async (req, res) => { // Rota para obter a lista de todos os usuários cadastrados. Esta rota é protegida por autenticação e só pode ser acessada por usuários com perfil de "Administrador". Ele verifica se o usuário autenticado tem permissão para acessar a rota, depois tenta buscar todos os usuários no banco de dados e retorna um array de objetos de usuário; caso contrário, retorna um erro indicando que ocorreu um erro no servidor ou que o acesso é restrito a administradores. 
  try {
    if (req.usuario.perfil !== 'Administrador')
      return res.status(403).json({ erro: 'Acesso restrito a Administradores' });
    res.json(await Usuario.findAll());
  } catch (e) { res.status(500).json({ erro: e.message }); }
});

router.post('/usuarios', auth, async (req, res) => { // Rota para criar um novo usuário. Esta rota é protegida por autenticação e só pode ser acessada por usuários com perfil de "Administrador". Ele verifica se o usuário autenticado tem permissão para acessar a rota, depois tenta criar um novo usuário com as informações fornecidas no corpo da requisição. Se o usuário for criado com sucesso, retorna o objeto de usuário criado; caso contrário, retorna um erro indicando que ocorreu um erro no servidor ou que o e-mail já está cadastrado.
  try {
    if (req.usuario.perfil !== 'Administrador')
      return res.status(403).json({ erro: 'Acesso restrito a Administradores' });
    const { nome, email, senha, perfil } = req.body;
    if (!nome || !email || !senha)
      return res.status(400).json({ erro: 'Nome, email e senha são obrigatórios' });
    res.status(201).json(await Usuario.create({ nome, email, senha, perfil }));
  } catch (e) {
    if (e.message?.includes('UNIQUE')) return res.status(400).json({ erro: 'E-mail já cadastrado' });
    res.status(500).json({ erro: e.message });
  }
});

router.put('/usuarios/:id', auth, async (req, res) => { // Rota para atualizar as informações de um usuário específico pelo seu ID. Esta rota é protegida por autenticação e só pode ser acessada por usuários com perfil de "Administrador". Ele verifica se o usuário autenticado tem permissão para acessar a rota, depois tenta atualizar as informações do usuário com o ID fornecido usando os dados enviados no corpo da requisição. Se o usuário for atualizado com sucesso, retorna o objeto de usuário atualizado; caso contrário, retorna um erro indicando que o usuário não foi encontrado ou que ocorreu um erro no servidor.
  try {
    if (req.usuario.perfil !== 'Administrador')
      return res.status(403).json({ erro: 'Acesso restrito a Administradores' });
    const u = await Usuario.update(req.params.id, req.body);
    if (!u) return res.status(404).json({ erro: 'Usuário não encontrado' });
    res.json(u);
  } catch (e) { res.status(500).json({ erro: e.message }); }
});

router.delete('/usuarios/:id', auth, async (req, res) => { // Rota para deletar um usuário específico pelo seu ID. Esta rota é protegida por autenticação e só pode ser acessada por usuários com perfil de "Administrador". Ele verifica se o usuário autenticado tem permissão para acessar a rota, depois tenta deletar o usuário com o ID fornecido. Se o usuário for deletado com sucesso, retorna uma mensagem de confirmação; caso contrário, retorna um erro indicando que o usuário não foi encontrado ou que ocorreu um erro no servidor.
  try {
    if (req.usuario.perfil !== 'Administrador')
      return res.status(403).json({ erro: 'Acesso restrito a Administradores' });
    const ok = await Usuario.delete(req.params.id);
    if (!ok) return res.status(404).json({ erro: 'Usuário não encontrado' });
    res.json({ mensagem: 'Usuário deletado' });
  } catch (e) { res.status(500).json({ erro: e.message }); }
});

module.exports = router;
