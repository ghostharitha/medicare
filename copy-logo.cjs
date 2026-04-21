const fs = require('fs');

const srcPath = 'C:\\Users\\USER\\.gemini\\antigravity\\brain\\f0c0aa5b-46e4-4229-982d-c8da7cec4930\\media__1772729705504.png';
const destPath = 'c:\\Users\\USER\\OneDrive\\Desktop\\Medicare\\clinic-frontend\\src\\assets\\logo.png';

fs.copyFileSync(srcPath, destPath);
console.log('Logo copied successfully.');
