const express = require('express');
const translate = require('@iamtraction/google-translate');
const app = express();
app.use(express.json());

app.post('/translate', async (req, res) => {
    try {
        const { text, target_lang } = req.body;
        if (!text.trim()) return res.json({ translated: text });
        
        let langCode = target_lang;
        if (langCode === 'zh') langCode = 'zh-cn';

        const result = await translate(text, { to: langCode });
        res.json({ translated: result.text });
    } catch (err) {
        console.error(err);
        res.status(500).send(err.message);
    }
});

app.listen(3009, () => {
    console.log('Translation server listening on port 3009');
});
