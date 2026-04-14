const bcrypt = require('bcryptjs'); // Usa la misma que en tu controller [cite: 760]

const password = 'Admin@1234';
const saltRounds = 12;

bcrypt.hash(password, saltRounds, (err, hash) => {
    console.log("Copia este hash en tu SQL:");
    console.log(hash);
});