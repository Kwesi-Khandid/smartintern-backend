require("dotenv").config({path:"../.env"})
const crypto = require("crypto");
const secretkey = Buffer.from(process.env.ENCRYPT,'hex');


function encryption(text) {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv('aes-256-cbc',secretkey,iv);
    let encrypted = cipher.update(text,'utf8','hex');
    encrypted += cipher.final('hex');
    result = iv.toString('hex')+':'+encrypted
    return(result);
}


function decryption(encryptedtext){
    const[ivHex,encryptedData] = encryptedtext.split(':');
    const iv = Buffer.from(ivHex,'hex');
    const decipher = crypto.createDecipheriv('aes-256-cbc',secretkey,iv);
    let decrypted = decipher.update(encryptedData,"hex",'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;

}


module.exports = {
    encryption,
    decryption
};

