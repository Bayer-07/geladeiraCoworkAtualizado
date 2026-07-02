import QRCode from 'qrcode';

function tlv(tag: string, value: string): string {
  const len = value.length.toString().padStart(2, '0');
  return `${tag}${len}${value}`;
}

function crc16(str: string): string {
  let crc = 0xffff;
  for (let i = 0; i < str.length; i++) {
    crc ^= str.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if (crc & 0x8000) {
        crc = (crc << 1) ^ 0x1021;
      } else {
        crc <<= 1;
      }
      crc &= 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

function cleanText(text: string, maxLen: number): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-zA-Z0-9\s]/g, '')
    .toUpperCase()
    .substring(0, maxLen);
}

export function generatePixPayload(amount: number): string {
  const pixKey = process.env.PIX_KEY || '';
  const receiverName = cleanText(process.env.PIX_RECEIVER_NAME || 'EMPRESA', 25);
  const receiverCity = cleanText(process.env.PIX_RECEIVER_CITY || 'CIDADE', 15);
  const description = process.env.PIX_DESCRIPTION || 'Geladeira Interna';

  const gui = tlv('00', 'BR.GOV.BCB.PIX');
  const key = tlv('01', pixKey);
  const desc = tlv('02', description.substring(0, 40));
  const mai = tlv('26', gui + key + desc);

  const amountStr = amount.toFixed(2);

  const txid = tlv('05', '***');
  const adf = tlv('62', txid);

  const payload =
    tlv('00', '01') +
    tlv('01', '12') +
    mai +
    tlv('52', '0000') +
    tlv('53', '986') +
    tlv('54', amountStr) +
    tlv('58', 'BR') +
    tlv('59', receiverName) +
    tlv('60', receiverCity) +
    adf +
    '6304';

  return payload + crc16(payload);
}

export async function generateQRCode(pixPayload: string): Promise<string> {
  return QRCode.toDataURL(pixPayload, {
    errorCorrectionLevel: 'M',
    width: 400,
    margin: 2,
  });
}
