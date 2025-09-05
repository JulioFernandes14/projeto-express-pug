var express = require('express');
var router = express.Router();
const db = require('../dbconn');
const secret = require('../secret-data');
const { formatarReais, formatarData } = require('../utils');

router.post('/', async function (req, res, next) {
  const usuario = JSON.parse(req.body.usuario);
  res.render('transacao', { usuario });
});

router.post('/cadastrar', async function (req, res, next) {
  try {
    let tipo = req.body.tipo;
    let categoria = req.body.categoria;
    let valor = Number(req.body.valor);
    let descricao = req.body.descricao;
    let usuario = JSON.parse(req.body.usuario);

    await db.none(`
        INSERT INTO transaction(tipo, categoria, valor, descricao, user_id) 
        VALUES ($1, $2, $3, $4, $5)
      `, [tipo, categoria, valor, descricao, usuario.id]);

    res.send(`
      <form id="redir" action="/dashboard" method="POST">
        <input type="hidden" name="usuario" value='${JSON.stringify(usuario)}' />
        <input type="hidden" name="sucesso" value="Transação cadastrada com sucesso." />
      </form>
      <script>document.getElementById("redir").submit()</script>
    `);

  } catch (err) {
    let usuario = JSON.parse(req.body.usuario || '{}');
    res.send(`
      <form id="redir" action="/dashboard" method="POST">
        <input type="hidden" name="usuario" value='${JSON.stringify(usuario)}' />
        <input type="hidden" name="erro" value="Erro ao cadastrar transação: ${err.message}" />
      </form>
      <script>document.getElementById("redir").submit()</script>
    `);
  }
});

router.post('/lista', async function (req, res, next) {
  try {
    const usuario = JSON.parse(req.body.usuario);

    const transacoes = await db.manyOrNone(`
        SELECT * FROM transaction
        WHERE user_id = $1
    `, [usuario.id])

    transacoesFormatted = transacoes.length > 0 ? transacoes.map(transacao => {
      return {
        ...transacao,
        valor: formatarReais(Number(transacao.valor)),
        data: formatarData(transacao.data)
      }
    }) : []

    res.render('lista', { usuario, transacoesFormatted });
  } catch (err) {
    console.log(err.message);
  }
});

module.exports = router;
