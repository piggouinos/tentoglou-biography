/* =========================
   GLOBAL STATE
========================= */
let isLoggedIn = false;

/* =========================
   HELPERS
========================= */
function hideAllAside() {
    const sections = document.querySelectorAll('.aside-section');
    sections.forEach(sec => sec.classList.add('hidden'));
}

function clearMain() {
    document.getElementById('main-content').innerHTML = '';
}

/* =========================
   MAIN MENU HANDLER
========================= */
function loadSection(section) {
    hideAllAside();
    clearMain();

    if (section === 'bio') {
        document.getElementById('aside-bio').classList.remove('hidden');
        loadBio('early');
    }

    if (section === 'photos') {
        document.getElementById('aside-photos').classList.remove('hidden');
        loadPhotos('training');
    }

    if (section === 'awards') {
        document.getElementById('aside-awards').classList.remove('hidden');
        loadAwards();
    }

    if (section === 'links') {
        document.getElementById('aside-links').classList.remove('hidden');
        loadLinks('videos');
    }

    if (section === 'admin') {
        document.getElementById('aside-admin').classList.remove('hidden');
        showLogin();
    }
}

/* =========================
   BIOGRAPHY (STATIC)
========================= */
function loadBio(type) {
    const main = document.getElementById('main-content');

    if (type === 'early') {
        main.innerHTML = `
            <h2>Παιδικά Χρόνια</h2>
            <p>
                Ο Μίλτος Τεντόγλου γεννήθηκε το 1998 στην Ελλάδα.
                Από μικρή ηλικία ασχολήθηκε με τον αθλητισμό
                και ιδιαίτερα με το άλμα εις μήκος.
            </p>
        `;
    }

    if (type === 'career') {
        main.innerHTML = `
            <h2>Αθλητική Καριέρα</h2>
            <p>
                Έχει κατακτήσει παγκόσμιους και ευρωπαϊκούς τίτλους,
                καθώς και χρυσό μετάλλιο στους Ολυμπιακούς Αγώνες.
            </p>
        `;
    }

    if (type === 'today') {
        main.innerHTML = `
            <h2>Σήμερα</h2>
            <p>
                Συνεχίζει να αγωνίζεται σε υψηλό επίπεδο
                εκπροσωπώντας την Ελλάδα σε διεθνείς διοργανώσεις.
            </p>
        `;
    }
}

/* =========================
   PHOTOS (STATIC + FLEXBOX)
========================= */
function loadPhotos(category) {
    const main = document.getElementById('main-content');

    main.innerHTML = `
        <h2>Φωτογραφίες - ${category}</h2>
        <div class="photos">
            <img src="images/photo1.jpg" alt="Photo 1">
            <img src="images/photo2.jpg" alt="Photo 2">
            <img src="images/photo3.jpg" alt="Photo 3">
        </div>
    `;
}

/* =========================
   AWARDS (FETCH JSON)
========================= */
function loadAwards() {
    const main = document.getElementById('main-content');

    fetch('/api/awards')
        .then(response => response.json())
        .then(data => {
            let html = `
                <h2>Διακρίσεις</h2>
                <table>
                    <tr>
                        <th>Έτος</th>
                        <th>Διοργάνωση</th>
                        <th>Μετάλλιο</th>
                    </tr>
            `;

            data.forEach(a => {
                html += `
                    <tr>
                        <td>${a.year}</td>
                        <td>${a.event}</td>
                        <td>${a.medal}</td>
                    </tr>
                `;
            });

            html += '</table>';
            main.innerHTML = html;
        })
        .catch(() => {
            main.innerHTML = '<p>Σφάλμα φόρτωσης διακρίσεων</p>';
        });
}

function showAwardsForm() {
    document.getElementById('main-content').innerHTML = `
        <h2>Προσθήκη Διάκρισης</h2>
        <input id="title" placeholder="Τίτλος">
        <input id="year" placeholder="Έτος">
        <input id="event" placeholder="Διοργάνωση">
        <button onclick="addAchievement()">Προσθήκη</button>
    `;
}

function addAwards() {
    fetch('/api/awards', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            title: title.value,
            year: year.value,
            event: event.value
        })
    })
    .then(res => res.json())
    .then(() => loadAwards());
}



function deleteAchievement(id) {
    fetch(`/api/achievements/${id}`, {
        method: 'DELETE'
    })
    .then(() => loadAchievements());
}

/* =========================
   LINKS (FETCH JSON)
========================= */
function loadLinks(type) {
    const main = document.getElementById('main-content');

    fetch('/api/links?type=${type}' )
        .then(response => response.json())
        .then(data => {
            let html = `
                <h2>Σύνδεσμοι</h2>
                <table>
                    <tr>
                        <th>Τίτλος</th>
                        <th>Σύνδεσμος</th>
                    </tr>
            `;

            data.forEach(l => {
                html += `
                    <tr>
                        <td>${l.title}</td>
                        <td><a href="${l.url}" target="_blank">${l.url}</a></td>
                    </tr>
                `;
            });

            html += '</table>';
            main.innerHTML = html;
        })
        .catch(() => {
            main.innerHTML = '<p>Σφάλμα φόρτωσης συνδέσμων</p>';
        });
}

function showLinkForm() {
    document.getElementById('main-content').innerHTML = `
        <h2>Προσθήκη Συνδέσμου</h2>
        <input id="title" placeholder="Τίτλος">
        <input id="url" placeholder="URL">
        <input id="category" placeholder="Κατηγορία">
        <button onclick="addLink()">Προσθήκη</button>
    `;
}

function addLink() {
    fetch('/api/links', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            title: title.value,
            url: url.value,
            category: category.value
        })
    })
    .then(() => loadLinks());
}

/* =========================
   AUTH / ADMIN
========================= */
function showLogin() {
    const main = document.getElementById('main-content');

    if (isLoggedIn) {
        main.innerHTML = '<p>Είστε συνδεδεμένος ως διαχειριστής.</p>';
        return;
    }

    main.innerHTML = `
        <h2>Σύνδεση Διαχειριστή</h2>
        <form onsubmit="login(event)">
            <label>Όνομα Χρήστη</label>
            <input type="text" id="username" required>

            <label>Κωδικός</label>
            <input type="password" id="password" required>

            <button type="submit">Σύνδεση</button>
        </form>
    `;
}

function login(event) {
    event.preventDefault();

    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
    })
    .then(res => {
        if (!res.ok) throw new Error('Λάθος στοιχεία');
        return res.json();
    })
    .then(data => {
        isLoggedIn = true;

        document.getElementById('admin-menu').classList.remove('hidden');
        document.getElementById('main-content').innerHTML = `
            <p>Επιτυχής σύνδεση διαχειριστή.</p>
        `;
    })
    .catch(err => {
        alert('Λάθος όνομα χρήστη ή κωδικός');
    });
}
//function login(event) {
  //  event.preventDefault();

    // απλή επίδειξη (ο πραγματικός έλεγχος γίνεται στον server)
  //  isLoggedIn = true;
  //  document.getElementById('main-content').innerHTML =
  //      '<p>Επιτυχής σύνδεση διαχειριστή.</p>';
//}

function logout() {
    isLoggedIn = false;
    document.getElementById('admin-menu').classList.add('hidden');
    document.getElementById('main-content').innerHTML =
        '<p>Αποσυνδεθήκατε.</p>';
}

function editAward(id, title, year, event) {
    document.getElementById('main-content').innerHTML = `
        <h2>Επεξεργασία Διάκρισης</h2>

        <input id="title" value="${title}">
        <input id="year" value="${year}">
        <input id="event" value="${event}">

        <button onclick="updateAward(${id})">Αποθήκευση</button>
    `;
}

function updateAward(id) {
    fetch(`/api/awards/${id}`, {
        method: 'PUT',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            title: title.value,
            year: year.value,
            event: event.value
        })
    })
    .then(() => loadAwards());
}

function manageLinks() {
    if (!isLoggedIn) {
        alert('Απαιτείται σύνδεση διαχειριστή');
        return;
    }
    document.getElementById('main-content').innerHTML =
        '<h2>Διαχείριση Συνδέσμων</h2><p>CRUD φόρμες εδώ</p>';
}

/* =========================
   DEFAULT LOAD
========================= */
window.onload = () => {
    loadSection('bio');
};
