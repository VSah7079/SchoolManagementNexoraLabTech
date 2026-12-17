const fs = require('fs');
const path = require('path');

function walkDir(dir, callback) {
    fs.readdirSync(dir).forEach(f => {
        let dirPath = path.join(dir, f);
        let isDirectory = fs.statSync(dirPath).isDirectory();
        if (isDirectory) {
            walkDir(dirPath, callback);
        } else {
            callback(dirPath);
        }
    });
}

const srcDir = path.join(__dirname, '..', 'src');

console.log('Scanning files in:', srcDir);

walkDir(srcDir, (filePath) => {
    if (filePath.endsWith('.tsx') || filePath.endsWith('.ts')) {
        let content = fs.readFileSync(filePath, 'utf8');
        let original = content;

        // Perform replacements for non-standard classes
        content = content.replace(/bg-blue-650/g, 'bg-blue-600');
        content = content.replace(/bg-blue-655/g, 'bg-blue-600');
        content = content.replace(/text-blue-650/g, 'text-blue-600');
        content = content.replace(/text-blue-655/g, 'text-blue-600');
        content = content.replace(/border-blue-650/g, 'border-blue-600');
        content = content.replace(/border-blue-655/g, 'border-blue-600');
        content = content.replace(/hover:bg-blue-650/g, 'hover:bg-blue-700');
        content = content.replace(/hover:bg-blue-655/g, 'hover:bg-blue-700');
        content = content.replace(/hover:bg-blue-755/g, 'hover:bg-blue-700');
        content = content.replace(/hover:bg-blue-600\/20/g, 'hover:bg-blue-600/10');
        
        // Also correct any other non-standard ones like blue-755 in badges/etc.
        content = content.replace(/text-blue-755/g, 'text-blue-700');
        content = content.replace(/bg-blue-755/g, 'bg-blue-700');

        if (content !== original) {
            console.log('Modified:', path.relative(srcDir, filePath));
            fs.writeFileSync(filePath, content, 'utf8');
        }
    }
});

console.log('Cleanup finished!');
