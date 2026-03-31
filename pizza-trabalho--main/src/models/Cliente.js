// ============================================================
// Cliente.js — Model de Cliente (sql.js)
// ============================================================



const { ready, query, run, get } = require('../database/sqlite'); // Importa as funções de acesso ao banco de dados SQLite, incluindo a promessa 'ready' para garantir que a conexão esteja estabelecida antes de executar consultas, e as funções 'query', 'run' e 'get' para realizar operações de leitura e escrita no banco de dados.

function formatarCliente(row) { // Função para formatar os dados do cliente, convertendo os campos do banco de dados para um formato mais amigável e consistente com o restante da aplicação. Se a linha (registro) não existir, retorna null. Caso contrário, retorna um objeto com os campos formatados, incluindo a conversão do campo 'ativo' para um booleano e a análise do campo 'endereco' como JSON.
  if (!row) return null;
  return {
    _id:        row.id,
    id:         row.id,
    nome:       row.nome,
    telefone:   row.telefone,
    endereco:   JSON.parse(row.endereco || '{}'),
    observacoes: row.observacoes,
    ativo:      row.ativo === 1,
    createdAt:  row.created_at,
    updatedAt:  row.updated_at,
  };
}

const Cliente = {  // Objeto que representa o modelo de cliente, contendo métodos para realizar operações de CRUD (Create, Read, Update, Delete) no banco de dados SQLite. Cada método é assíncrono e utiliza as funções de acesso ao banco de dados para executar as consultas SQL necessárias.

  async findAll(busca = '') {
    await ready;
    let rows;
    if (busca) {
      const t = `%${busca}%`;
      rows = query(
        'SELECT * FROM clientes WHERE ativo = 1 AND (nome LIKE ? OR telefone LIKE ?) ORDER BY nome',
        [t, t]
      );
    } else {
      rows = query('SELECT * FROM clientes WHERE ativo = 1 ORDER BY nome');
    }
    return rows.map(formatarCliente);
  },

  async findById(id) {
    await ready;
    return formatarCliente(get('SELECT * FROM clientes WHERE id = ?', [id]));
  },

  async create({ nome, telefone, endereco = {}, observacoes = '' }) { 
    await ready;
    const info = run(
      'INSERT INTO clientes (nome, telefone, endereco, observacoes) VALUES (?, ?, ?, ?)',
      [nome.trim(), telefone.trim(), JSON.stringify(endereco), observacoes]
    );
    return this.findById(info.lastInsertRowid);
  },

  async update(id, { nome, telefone, endereco, observacoes, ativo }) {
    await ready;
    const atual = get('SELECT * FROM clientes WHERE id = ?', [id]);
    if (!atual) return null;

    const endAtual = JSON.parse(atual.endereco || '{}');
    const endFinal = endereco ? { ...endAtual, ...endereco } : endAtual;

    run(`
      UPDATE clientes SET
        nome        = ?,
        telefone    = ?,
        endereco    = ?,
        observacoes = ?,
        ativo       = ?,
        updated_at  = datetime('now')
      WHERE id = ?
    `, [
      nome        ?? atual.nome,
      telefone    ?? atual.telefone,
      JSON.stringify(endFinal),
      observacoes ?? atual.observacoes,
      ativo !== undefined ? (ativo ? 1 : 0) : atual.ativo,
      id
    ]);

    return this.findById(id); // Após atualizar o cliente, ele busca e retorna o objeto de cliente atualizado para garantir que as informações retornadas estejam corretas e atualizadas, especialmente se o endereço foi alterado.
  },

  async delete(id) {
    await ready;
    const info = run('DELETE FROM clientes WHERE id = ?', [id]);
    return info.changes > 0;
  },
};

module.exports = Cliente; // Exporta o modelo de cliente para ser usado em outras partes da aplicação, permitindo realizar operações de CRUD em clientes no banco de dados SQLite.
