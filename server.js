const express = require('express');
const app = express();
const port = 3000;

app.use(express.static('public'));

app.listen(port, () => {
    console.log(`✅ Bharat Voice server is running at http://localhost:${port}`);
});