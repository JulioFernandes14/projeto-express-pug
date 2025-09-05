var express = require('express');
var router = express.Router();
const db = require('../dbconn');
const secret = require('../secret-data');

router.get('/', function (req, res, next) {
  res.render('login');
});

router.post('/', async function (req, res, next) {
  try {
    const email = req.body.email;
    const senha = req.body.senha;
    db.oneOrNone('SELECT id, nome, email, senha, caminhofoto FROM tb_dados WHERE email=$1', [email])
      .then(async (vdados) => {
        if (!vdados) {
          throw new Error("Email ou senha inválidos");
        }

        const verifyPassword = await secret.comparePasswords(senha, vdados.senha);
        if (!verifyPassword) {
          throw new Error("Email ou senha inválidos");
        }

        res.send(`
        <form id="redir" action="/dashboard" method="POST">
          <input type="hidden" name="usuario" value='${JSON.stringify(vdados)}' />
        </form>
        <script>document.getElementById("redir").submit()</script>
      `);

      })
      .catch((err) => {
        res.render('login', { message: `Erro ao realizar login: ${err.message}` })
      });
  } catch (err) {
    res.render('login', { message: `Erro ao realizar login: ${err.message}` })
  }
});

module.exports = router;
