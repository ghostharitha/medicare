const fs = require('fs');
const path = require('path');

const srcDir = 'C:\\Users\\USER\\.gemini\\antigravity\\brain\\f0c0aa5b-46e4-4229-982d-c8da7cec4930';
const destDir = 'c:\\Users\\USER\\OneDrive\\Desktop\\Medicare\\clinic-frontend\\src\\assets';
const doctorsDir = path.join(destDir, 'doctors');

if (!fs.existsSync(doctorsDir)) {
    fs.mkdirSync(doctorsDir, { recursive: true });
}

fs.copyFileSync(path.join(srcDir, 'homepage_hero_1772725911760.png'), path.join(destDir, 'homepage_hero.png'));
fs.copyFileSync(path.join(srcDir, 'doctor_sarah_1772725946660.png'), path.join(doctorsDir, 'sarah.png'));
fs.copyFileSync(path.join(srcDir, 'doctor_michael_1772725980149.png'), path.join(doctorsDir, 'michael.png'));
fs.copyFileSync(path.join(srcDir, 'doctor_emily_1772726015026.png'), path.join(doctorsDir, 'emily.png'));
fs.copyFileSync(path.join(srcDir, 'doctor_james_1772726124622.png'), path.join(doctorsDir, 'james.png'));
fs.copyFileSync(path.join(srcDir, 'doctor_aisha_1772726184291.png'), path.join(doctorsDir, 'aisha.png'));
fs.copyFileSync(path.join(srcDir, 'doctor_thomas_1772726221945.png'), path.join(doctorsDir, 'thomas.png'));

console.log('Copy complete');
