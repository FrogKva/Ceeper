import * as fs from 'fs';


function removeExtraSpaces(str) {
  return str.replace(/ {2,}/g, ' ');
}

function removeNumbers(str) {
  return str.replace(/\d+/g, '');
}

 
const decipherRussianFromEnglishLookalikes = (text) => {
    const replacements = {
        'a': 'а', 'A': 'А', 'b': 'б', 'B': 'В', 'c': 'с', 'C': 'С', 'e': 'е', 'E': 'Е',
        'k': 'к', 'K': 'К', 'm': 'м', 'M': 'М', 'h': 'н', 'H': 'Н', 'o': 'о', 'O': 'О',
        'p': 'р', 'P': 'Р', 't': 'т', 'T': 'Т', 'x': 'х', 'X': 'Х', 'y': 'у', 'Y': 'У',
        'w': 'ш', 'W': 'Ш', 'v': 'в', 'V': 'В', 'f': 'ф', 'F': 'Ф', 'd': 'д', 'D': 'Д',
        'j': 'й', 'J': 'Й', 'l': 'л', 'L': 'Л',
        '3': 'З', '0': 'О', '4': 'Ч', '6': 'б', '@': 'а'
    };
    text = String(text || '');
    const regex = new RegExp(`[${Object.keys(replacements).join('')}]`, 'g');

    return text.replace(regex, (match) => replacements[match]);
};


const jsr = (p, el) => {
  let d = [];
  try { d = JSON.parse(fs.readFileSync(p, 'utf8')); } catch (e) {}
  d = d.filter(x => JSON.stringify(x) !== JSON.stringify(el));
  fs.writeFileSync(p, JSON.stringify(d));
};


 const jsa = (p, el) => {
    let d = [];
    try { d = JSON.parse(fs.readFileSync(p, 'utf8')); } catch (e) {}
    d.push(el);
    fs.writeFileSync(p, JSON.stringify(d));
};



function processText(text) {
  let processedText = String(text || '');
  
  // 1. Замена русских букв на английские похожие
  const replacements = {
    'a': 'а', 'A': 'А', 'b': 'б', 'B': 'В', 'c': 'с', 'C': 'С', 'e': 'е', 'E': 'Е',
    'k': 'к', 'K': 'К', 'm': 'м', 'M': 'М', 'h': 'н', 'H': 'Н', 'o': 'о', 'O': 'О',
    'p': 'р', 'P': 'Р', 't': 'т', 'T': 'Т', 'x': 'х', 'X': 'Х', 'y': 'у', 'Y': 'У',
    'w': 'ш', 'W': 'Ш', 'v': 'в', 'V': 'В', 'f': 'ф', 'F': 'Ф', 'd': 'д', 'D': 'Д',
    'j': 'й', 'J': 'Й', 'l': 'л', 'L': 'Л',
    /*'3': 'З', '0'x: 'О', '4': 'Ч', '6': 'б', '@': 'а'*/
  };
  
  let result = '';
  for (let i = 0; i < processedText.length; i++) {
    const char = processedText[i];
    result += replacements[char] || char;
  }
  processedText = result;
  
  // 2. Удаление чисел
  result = '';
  for (let i = 0; i < processedText.length; i++) {
    const char = processedText[i];
    if (char < '0' || char > '9') {
      result += char;
    }
  }
  processedText = result;
  
  // 3. Удаление лишних пробелов
  result = '';
  let spaceCount = 0;
  for (let i = 0; i < processedText.length; i++) {
    const char = processedText[i];
    if (char === ' ') {
      spaceCount++;
      if (spaceCount === 1) {
        result += ' ';
      }
    } else {
      spaceCount = 0;
      result += char;
    }
  }
  processedText = result.trim();
  
  return processedText;
}



export { jsr, jsa, removeExtraSpaces, removeNumbers, decipherRussianFromEnglishLookalikes, processText }