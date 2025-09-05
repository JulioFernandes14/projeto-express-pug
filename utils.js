function formatarReais(valor) {
  const numero = Number(valor) || 0;
  const partes = numero.toFixed(2).split('.');
  const reais = partes[0].padStart(2, '0');
  const centavos = partes[1];
  return `R$ ${reais},${centavos}`;
}

function formatarData(data) {
  const d = new Date(data);
  const dia = String(d.getDate()).padStart(2, '0');
  const mes = String(d.getMonth() + 1).padStart(2, '0');
  const ano = d.getFullYear();
  return `${dia}/${mes}/${ano}`;
}

module.exports = { 
  formatarReais,
  formatarData
};
