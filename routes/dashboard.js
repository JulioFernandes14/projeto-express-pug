var express = require('express');
var router = express.Router();
const db = require('../dbconn');
const { formatarReais } = require('../utils');

router.post('/', async function (req, res, next) {
  const usuario = JSON.parse(req.body.usuario);
  const sucesso = req.body.sucesso;
  const erro = req.body.erro;

  // Informações gerais
  const infos = await db.one(`
    SELECT
      COALESCE(SUM(CASE WHEN tipo = 'entrada' THEN valor END), 0) AS entrada,
      COALESCE(SUM(CASE WHEN tipo = 'saida' THEN valor END), 0) AS saida,
      COALESCE(SUM(CASE WHEN tipo = 'entrada' THEN valor END), 0) -
      COALESCE(SUM(CASE WHEN tipo = 'saida' THEN valor END), 0) AS saldo
    FROM transaction
    WHERE user_id = $1
  `, [usuario.id]);

  let gastos = await db.one(`
    SELECT
      COALESCE(SUM(CASE WHEN categoria = 'moradia' THEN valor END), 0) AS moradia,
      COALESCE(SUM(CASE WHEN categoria = 'transporte' THEN valor END), 0) AS transporte,
      COALESCE(SUM(CASE WHEN categoria = 'alimentacao' THEN valor END), 0) AS alimentacao,
      COALESCE(SUM(CASE WHEN categoria = 'lazer' THEN valor END), 0) AS lazer,
      COALESCE(SUM(CASE WHEN categoria = 'saude' THEN valor END), 0) AS saude,
      COALESCE(SUM(CASE WHEN categoria = 'outros' THEN valor END), 0) AS outros
    FROM transaction
    WHERE user_id = $1
  `, [usuario.id]);

  for (const key in gastos) {
    gastos[key] = Number(gastos[key]);
  };


  const totalGastos = gastos.moradia + gastos.transporte + gastos.alimentacao + gastos.lazer + gastos.saude + gastos.outros;
  
  const gastosFormatted = { 
    moradia: formatarReais(gastos.moradia), 
    transporte: formatarReais(gastos.transporte), 
    alimentacao: formatarReais(gastos.alimentacao), 
    lazer: formatarReais(gastos.lazer), 
    saude: formatarReais(gastos.saude), 
    outros: formatarReais(gastos.outros)
  };

  gastos = {
    moradia: totalGastos > 0 ? ((gastos.moradia / totalGastos) * 100) : 0,
    transporte: totalGastos > 0 ? ((gastos.transporte / totalGastos) * 100) : 0,
    alimentacao: totalGastos > 0 ? ((gastos.alimentacao / totalGastos) * 100) : 0,
    lazer: totalGastos > 0 ? ((gastos.lazer / totalGastos) * 100) : 0,
    saude: totalGastos > 0 ? ((gastos.saude / totalGastos) * 100) : 0,
    outros: totalGastos > 0 ? ((gastos.outros / totalGastos) * 100) : 0,
  };

  infos.entrada = formatarReais(infos.entrada);
  infos.saida = formatarReais(infos.saida);
  infos.saldo = formatarReais(infos.saldo);

  res.render('dashboard', { usuario, sucesso, erro, infos, gastos, gastosFormatted });
});

module.exports = router;
