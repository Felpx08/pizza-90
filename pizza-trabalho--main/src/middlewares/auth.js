const jwt = require('jsonwebtoken'); // Importa a biblioteca jsonwebtoken para lidar com tokens JWT

function autenticar(req, res, next) { // Middleware de autenticação para proteger rotas que requerem autenticação
  const authHeader = req.headers['authorization'];
  const token      = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ erro: 'Token não fornecido. Faça login.' });
  }
 
  try { // Verifica e decodifica o token usando a chave secreta definida na variável de ambiente JWT_SECRET. Se o token for válido, o payload (dados do usuário) é extraído e anexado ao objeto req para que possa ser acessado nas rotas protegidas. Se o token for inválido ou expirado, uma resposta de erro 401 é enviada.
    const payload  = jwt.verify(token, process.env.JWT_SECRET);
    req.usuario    = payload;
    next();
  } catch (erro) {
    return res.status(401).json({ erro: 'Token inválido ou expirado.' });
  }
}

module.exports = autenticar; // Exporta o middleware de autenticação para ser usado em outras partes da aplicação, permitindo proteger rotas que exigem autenticação.
