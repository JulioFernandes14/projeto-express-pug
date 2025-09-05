var express = require('express');
var router = express.Router();
const multer = require('multer');
const db = require('../dbconn');
const secret = require('../secret-data');

const storage = multer.diskStorage({
  destination: (req, res, cb) => cb(null, 'public/uploads'),
  filename: (req, file, cb) => {
    const uniquePrefix = Date.now();
    cb(null,uniquePrefix + '-' + file.originalname);
  }
});

const upload = multer({ storage })

router.get('/', function(req, res, next) {
  res.render('cadastro');
});

router.post('/', upload.single('foto'), async (req, res, next) => {
    try{
      let nome = req.body.nome;
      let email = req.body.email;
      let senha = await secret.hashPassword(req.body.senha);
      let caminho = req.file.filename;

      db.none(`
        INSERT INTO tb_dados(nome, email, senha, caminhoFoto) 
        VALUES ($1, $2, $3, $4)
        `, [nome, email, senha, caminho])
      .then(() => {
        res.render('login', { mensagem: 'Usuário cadastrado com sucesso!' });
      })
      .catch((err) => {
        res.render('login', { message: `Ocorreu um erro ao realizar cadastro: ${err.message}` });
      });
    }catch(err){
      res.render('login', { message: `Ocorreu um erro ao realizar cadastro: ${err.message}` });
    }
});
module.exports = router;
