const express = require('express');
const fs = require('fs');
const path = require('path');
const session = require('express-session');

const app = express();
const PORT = 3000;


/* =========================
   MIDDLEWARE
========================= */
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(session({
    secret: 'secretkey',
    resave: false,
    saveUninitialized: true
}));

/* =========================
   STATIC FILES
========================= */
app.use(express.static(path.join(__dirname, 'public')));

/* =========================
   HELPERS
========================= */
function readJSON(file) {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function writeJSON(file, data) {
    fs.writeFileSync(file, JSON.stringify(data, null, 2));
    return JSON.parse(data);
}

function isAuthenticated(req, res, next) {
    if (req.session.user) {
        next();
    } else {
        res.status(401).json({ message: 'Unauthorized' });
    }
}

/* =========================
   AUTHENTICATION
========================= */
app.use(express.json()); // ΠΟΛΥ σημαντικό για POST με JSON


app.post('/api/login', (req, res) => {
    
    const { username, password } = req.body;
    const users = readJSON('./data/users.json');

    const user = users.find(
        u => u.username === username && u.password === password
    );

    if (user) {
        req.session.user = username;
        res.json({ message: 'Login successful' });
    } else {
        res.status(401).json({ message: 'Invalid credentials' });
    }
});


app.post('/api/logout', (req, res) => {
    req.session.destroy();
    res.json({ message: 'Logout successful' });
});

/* =========================
   AWARDS CRUD
========================= */

app.use(express.json());
app.use(session({
    secret: 'secret',
    resave: false,
    saveUninitialized: false
}));


app.get('/api/awards', (req, res) => {
    const awards = readJSON('./data/awards.json');
    res.json(awards);
});

app.post('/api/awards', (req, res) => {
    if (!req.session.user) {
        return res.status(403).json({ message: 'Not authorized' });
    }

    const awards = readJSON('./data/awards.json');

    const newAward = {
        id: Date.now(),
        title: req.body.title,
        year: req.body.year,
        event: req.body.event
    };

    awards.push(newAward);
    writeJSON('./data/awards.json', awards);

    res.json(newAward);
});

app.put('/api/awards/:id', isAuthenticated, (req, res) => {
    const awards = readJSON('./data/awards.json');
    //const id = parseInt(req.params.id);

    const index = awards.findIndex(a => a.id === id);
    if (index === -1) {
        return res.status(404).json({ message: 'Not found' });
    }

    awards[index] = {
        ...awards[index],
        title: req.body.title,
        year: req.body.year,
        event: req.body.event
    };
    writeJSON('./data/awards.json', awards);

    res.json(awards[index]);
});

app.delete('/api/awards/:id', isAuthenticated, (req, res) => {
    let awards = readJSON('./data/awards.json');
    const id = parseInt(req.params.id);

    awards = awards.filter(a => a.id !== id);
    writeJSON('./data/awards.json', awards);

    res.json({ message: 'Deleted' });
});

/* =========================
   LINKS CRUD
========================= */
app.get('/api/links', (req, res) => {
    const { type } = req.query.type;
    let links = readJSON('./data/links.json');

    if (type) {
        links = links.filter(l => l.type === type);
    }

    res.json(links);
});



app.post('/api/links', isAuthenticated, (req, res) => {
    const links = readJSON('./data/links.json');
    const newLink = req.body;

    newLink.id = Date.now();
    links.push(newLink);

    writeJSON('./data/links.json', links);
    res.json(newLink);
});

app.put('/api/links/:id', isAuthenticated, (req, res) => {
    const links = readJSON('./data/links.json');
    const id = parseInt(req.params.id);

    const index = links.findIndex(l => l.id === id);
    if (index === -1) {
        return res.status(404).json({ message: 'Not found' });
    }

    links[index] = { ...links[index], ...req.body };
    writeJSON('./data/links.json', links);

    res.json(links[index]);
});

app.delete('/api/links/:id', isAuthenticated, (req, res) => {
    let links = readJSON('./data/links.json');
    const id = parseInt(req.params.id);

    links = links.filter(l => l.id !== id);
    writeJSON('./data/links.json', links);

    res.json({ message: 'Deleted' });
});

/* =========================
   SERVER START
========================= */
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
