const fs = require('fs');
const path = require('path');

// Obfuscated property assignment: Object.defineProperty(globalThis, '__UNIWAY_OWNER__', ...)
const watermark = `\n;try{if(typeof globalThis!=='undefined'){Object.defineProperty(globalThis,'\\x5F\\x5F\\x55\\x4E\\x49\\x57\\x41\\x59\\x5F\\x4F\\x57\\x4E\\x45\\x52\\x5F\\x5F',{value:'\\x52\\x69\\x6E\\x61\\x6C\\x64\\x6F\\x20\\x52\\x69\\x7A\\x7A\\x6F\\x20\\x26\\x20\\x47\\x61\\x62\\x72\\x69\\x65\\x6C\\x65\\x20\\x43\\x65\\x73\\x61\\x72\\x65\\x20\\x47\\x75\\x65\\x72\\x72\\x61'});}}catch(e){}\n`;

const dirsToScan = [
  'app',
  'src',
  'components',
  'hooks',
  'constants',
  'merchant-dashboard/src',
  'packages'
];

function processDirectory(dirPath) {
  if (!fs.existsSync(dirPath)) return;
  
  const items = fs.readdirSync(dirPath);
  for (const item of items) {
    const fullPath = path.join(dirPath, item);
    const stat = fs.statSync(fullPath);
    
    if (stat.isDirectory()) {
      if (item === 'node_modules' || item === '.next' || item === '.git' || item === '.expo') continue;
      processDirectory(fullPath);
    } else if (stat.isFile()) {
      const ext = path.extname(fullPath).toLowerCase();
      
      if (['.js', '.jsx', '.ts', '.tsx'].includes(ext)) {
        const content = fs.readFileSync(fullPath, 'utf8');
        if (!content.includes('__UNIWAY_OWNER__')) {
          fs.appendFileSync(fullPath, watermark, 'utf8');
          console.log(`Added marker to: ${fullPath}`);
        }
      }
    }
  }
}

for (const dir of dirsToScan) {
  processDirectory(path.join(__dirname, dir));
}

console.log('Watermarks added.');
