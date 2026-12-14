/*
 * Dados do Pix dos noivos.
 * O "Pix copia e cola" é gerado aqui a partir da chave, no padrão do Banco Central (BR Code).
 * Se a chave mudar: troque CHAVE_PIX e gere de novo a imagem public/pix-qrcode.png.
 */
export const CHAVE_PIX = "nicollerosanti@icloud.com";
const NOME_RECEBEDOR = "NICOLLE"; // até 25 letras, sem acento
const CIDADE = "SAO PAULO"; // até 15 letras, sem acento

function campo(id: string, valor: string) {
  return id + String(valor.length).padStart(2, "0") + valor;
}

// CRC16/CCITT-FALSE, exigido no fim do código Pix
function crc16(texto: string) {
  let crc = 0xffff;
  for (let i = 0; i < texto.length; i++) {
    crc ^= texto.charCodeAt(i) << 8;
    for (let b = 0; b < 8; b++) {
      crc = crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1;
      crc &= 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

function gerarPixCopiaECola() {
  const semCrc =
    campo("00", "01") +
    campo("26", campo("00", "br.gov.bcb.pix") + campo("01", CHAVE_PIX)) +
    campo("52", "0000") +
    campo("53", "986") +
    campo("58", "BR") +
    campo("59", NOME_RECEBEDOR) +
    campo("60", CIDADE) +
    campo("62", campo("05", "***")) +
    "6304";
  return semCrc + crc16(semCrc);
}

export const PIX_COPIA_E_COLA = gerarPixCopiaECola();

export const LINK_HAVAN =
  "https://lista.havan.com.br/Convidado/ItensListaPresente/974903";
