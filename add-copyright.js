const fs = require('fs');
const path = require('path');

const copyrightJS = `/**
 * Copyright (c) 2026 Rinaldo Rizzo & Gabriele Cesare Guerra.
 * All rights reserved.
 * Unauthorized copying of this file, via any medium is strictly prohibited.
 * Proprietà esclusiva di Rinaldo Rizzo e Gabriele Cesare Guerra.
 */
`;

const copyrightHTML = `<!--
 * Copyright (c) 2026 Rinaldo Rizzo & Gabriele Cesare Guerra.
 * All rights reserved.
 * Unauthorized copying of this file, via any medium is strictly prohibited.
 * Proprietà esclusiva di Rinaldo Rizzo e Gabriele Cesare Guerra.
-->
`;

const copyrightCSS = `/*
 * Copyright (c) 2026 Rinaldo Rizzo & Gabriele Cesare Guerra.
 * All rights reserved.
 * Unauthorized copying of this file, via any medium is strictly prohibited.
 * Proprietà esclusiva di Rinaldo Rizzo e Gabriele Cesare Guerra.
 */
`;

const dirsToScan = [
  'app',
  'src',
  'components',
  'hooks',
  'constants',
  'public',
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
      
      let header = null;
      if (['.js', '.jsx', '.ts', '.tsx'].includes(ext)) {
        header = copyrightJS;
      } else if (ext === '.html') {
        header = copyrightHTML;
      } else if (ext === '.css') {
        header = copyrightCSS;
      }

      if (header) {
        const content = fs.readFileSync(fullPath, 'utf8');
        if (!content.includes('Copyright (c) 2026 Rinaldo Rizzo')) {
          fs.writeFileSync(fullPath, header + content, 'utf8');
          console.log(`Added copyright to: ${fullPath}`);
        }
      }
    }
  }
}

for (const dir of dirsToScan) {
  processDirectory(path.join(__dirname, dir));
}

// Also process root files
const rootFiles = ['App.js', 'index.js', 'metro.config.js', 'babel.config.js'];
for (const file of rootFiles) {
  const fullPath = path.join(__dirname, file);
  if (fs.existsSync(fullPath)) {
    const content = fs.readFileSync(fullPath, 'utf8');
    if (!content.includes('Copyright (c) 2026 Rinaldo Rizzo')) {
      fs.writeFileSync(fullPath, copyrightJS + content, 'utf8');
      console.log(`Added copyright to root file: ${file}`);
    }
  }
}

console.log('Done adding copyright notices.');
