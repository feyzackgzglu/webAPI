const fs = require('fs');
const path = require('path');
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'submissions.json');

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// API Endpoint: /api/submit (POST)
app.post('/api/submit', (req, res) => {
    const { name, email, message } = req.body;

    if (!name || !email || !message) {
        return res.status(400).json({ success: false, message: 'Lütfen tüm alanları doldurun.' });
    }

    const newSubmission = {
        id: Date.now(),
        date: new Date().toISOString(),
        name,
        email,
        message
    };

    // 1. Read existing data
    fs.readFile(DATA_FILE, 'utf8', (err, data) => {
        let submissions = [];
        if (!err && data) {
            try {
                submissions = JSON.parse(data);
            } catch (e) {
                console.error('JSON parse error, starting fresh');
            }
        }

        // 2. Add new submission
        submissions.push(newSubmission);

        // 3. Write back to file
        fs.writeFile(DATA_FILE, JSON.stringify(submissions, null, 2), (writeErr) => {
            if (writeErr) {
                console.error('Error writing to file:', writeErr);
                return res.status(500).json({ success: false, message: 'Veri kaydedilemedi.' });
            }

            console.log('--- Kayıt Başarılı ---');
            console.log(newSubmission);

            res.json({
                success: true,
                message: `Harika ${name}! Mesajın güvenli bir şekilde kaydedildi.`
            });
        });
    });
});

// API Endpoint: /api/submissions (GET)
app.get('/api/submissions', (req, res) => {
    fs.readFile(DATA_FILE, 'utf8', (err, data) => {
        if (err) {
            // File might not exist yet, return empty array
            return res.json([]);
        }

        try {
            const submissions = JSON.parse(data);
            // Return newest first
            res.json(submissions.reverse());
        } catch (e) {
            res.json([]);
        }
    });
});

// Start Server
app.listen(PORT, () => {
    console.log(`Sunucu çalışıyor: http://localhost:${PORT}`);
});
