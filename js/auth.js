
function createUserStore() {
    let cachedUsers = null;

    function getUsers() {
        if (!cachedUsers) {
            const data = localStorage.getItem('voyageai_users');
            let users = data ? JSON.parse(data) : [];
            cachedUsers = users;
        }
        return cachedUsers;
    }

    function saveUsers(users) {
        cachedUsers = users;
        localStorage.setItem('voyageai_users', JSON.stringify(users));
    }

    return {
        register: function(name, email, password) {
            const users = getUsers();
            const exists = users.some(u => u.email.toLowerCase() === email.toLowerCase());
            if (exists) {
                return { success: false, message: 'Email already registered.' };
            }
            users.push({ name, email: email.toLowerCase(), password });
            saveUsers(users);
            return { success: true };
        },
        authenticate: function(email, password) {
            const users = getUsers();
            const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
            if (!user) {
                return { success: false, message: 'Invalid email or password.' };
            }
            // Set current session
            localStorage.setItem('voyageai_session', JSON.stringify({ name: user.name, email: user.email }));
            return { success: true };
        },
        getCurrentUser: function() {
            const session = localStorage.getItem('voyageai_session');
            return session ? JSON.parse(session) : null;
        },
        logout: function() {
            localStorage.removeItem('voyageai_session');
            window.location.href = 'login.html';
        }
    };
}

const auth = createUserStore();

function checkPageAuthorization() {
    const user = auth.getCurrentUser();
    const path = window.location.pathname;
    const page = path.substring(path.lastIndexOf('/') + 1);

    const isAuthPage = page === 'login.html' || page === 'signup.html';
    const isWelcomePage = page === '' || page === 'index.html';
    const isPublicPage = isAuthPage || isWelcomePage;

    if (!user && !isPublicPage) {
        window.location.href = 'login.html';
    } else if (user && isPublicPage) {
        window.location.href = 'dashboard.html';
    }
}

checkPageAuthorization();
