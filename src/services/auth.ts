// Client-side only: accounts live in this browser's localStorage, so this is not real security.
const USERS_KEY = 'timesTableQuiz.users';
const SESSION_KEY = 'timesTableQuiz.currentUser';

interface StoredUser {
    salt: string;
    hash: string;
}

type UserMap = Record<string, StoredUser>;

function loadUsers(): UserMap {
    try {
        const raw = localStorage.getItem(USERS_KEY);
        return raw ? (JSON.parse(raw) as UserMap) : {};
    } catch {
        return {};
    }
}

function toHex(buf: ArrayBuffer): string {
    return Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
}

async function hashPassword(password: string, saltHex: string): Promise<string> {
    const salt = new Uint8Array(saltHex.match(/.{2}/g)!.map((h) => parseInt(h, 16)));
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, [
        'deriveBits',
    ]);
    const bits = await crypto.subtle.deriveBits(
        { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' },
        key,
        256
    );
    return toHex(bits);
}

function normalize(username: string): string {
    return username.trim().toLowerCase();
}

export function getCurrentUser(): string | null {
    const name = localStorage.getItem(SESSION_KEY);
    return name && loadUsers()[name] ? name : null;
}

export async function register(username: string, password: string): Promise<string> {
    const name = normalize(username);
    if (!/^[a-z0-9_.-]{3,20}$/.test(name)) {
        throw new Error('Username must be 3-20 characters: letters, numbers, . _ -');
    }
    if (password.length < 4) throw new Error('Password must be at least 4 characters.');

    const users = loadUsers();
    if (Object.prototype.hasOwnProperty.call(users, name)) throw new Error('That username is already taken.');

    const salt = toHex(crypto.getRandomValues(new Uint8Array(16)).buffer);
    users[name] = { salt, hash: await hashPassword(password, salt) };
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    localStorage.setItem(SESSION_KEY, name);
    return name;
}

export async function login(username: string, password: string): Promise<string> {
    const name = normalize(username);
    const users = loadUsers();
    const user = Object.prototype.hasOwnProperty.call(users, name) ? users[name] : undefined;
    if (!user || (await hashPassword(password, user.salt)) !== user.hash) {
        throw new Error('Invalid username or password.');
    }
    localStorage.setItem(SESSION_KEY, name);
    return name;
}

export function logout(): void {
    localStorage.removeItem(SESSION_KEY);
}
