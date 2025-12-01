const fs = require('fs');
const path = require('path');

const envPath = path.join(__dirname, '..', '.env');
const content = `DATABASE_URL="mysql://root:1234@localhost:3306/copa_unc"
NEXTAUTH_SECRET="copa-unc-super-secret-key-2024"
NEXTAUTH_URL="http://localhost:3000"
`;

fs.writeFileSync(envPath, content, { encoding: 'utf8' });
console.log('.env file written successfully with UTF-8 encoding.');
