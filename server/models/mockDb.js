// ─────────────────────────────────────────────────────────────────────────────
// In-Memory Mock Database — replaces MongoDB/Mongoose for local development
// Supports: User, Trade, Portfolio, Watchlist, PriceAlert
// ─────────────────────────────────────────────────────────────────────────────
import bcrypt from 'bcryptjs';

// ──────────────────────────────────────────
// Shared store
// ──────────────────────────────────────────
const db = {
  users:      [],
  trades:     [],
  portfolio:  [],
  watchlist:  [],
  alerts:     [],
};

// ──────────────────────────────────────────
// Helper: generate id
// ──────────────────────────────────────────
const genId = () => Math.random().toString(36).substring(2, 18) + Date.now().toString(36);

// ──────────────────────────────────────────
// MockQuery — allows .select(), .sort(), .limit(), .then()
// ──────────────────────────────────────────
class MockQuery {
  constructor(result) {
    this._result = result; // can be array or single object or null
  }
  select(fields) {
    if (!this._result) return this;
    const exclude = (typeof fields === 'string' ? fields : '')
      .split(' ')
      .filter(f => f.startsWith('-'))
      .map(f => f.slice(1));
    const applySelect = (obj) => {
      if (!obj) return obj;
      const copy = { ...obj };
      exclude.forEach(f => delete copy[f]);
      return copy;
    };
    this._result = Array.isArray(this._result)
      ? this._result.map(applySelect)
      : applySelect(this._result);
    return this;
  }
  sort(criteria) {
    if (!Array.isArray(this._result)) return this;
    const key = typeof criteria === 'object' ? Object.keys(criteria)[0] : 'timestamp';
    const dir = typeof criteria === 'object' ? criteria[key] : -1;
    this._result = [...this._result].sort((a, b) => {
      const av = a[key] ? new Date(a[key]).getTime() : 0;
      const bv = b[key] ? new Date(b[key]).getTime() : 0;
      return dir === -1 ? bv - av : av - bv;
    });
    return this;
  }
  limit(n) {
    if (Array.isArray(this._result)) this._result = this._result.slice(0, n);
    return this;
  }
  then(resolve, reject) { resolve(this._result); }
  catch(reject) { return this; }
}

// ──────────────────────────────────────────
// Base mock model factory
// ──────────────────────────────────────────
const makeModel = (collection) => ({
  _col: () => db[collection],

  find: (query = {}) => {
    const results = db[collection].filter(item =>
      Object.entries(query).every(([k, v]) => String(item[k]) === String(v))
    );
    return new MockQuery([...results]);
  },

  findOne: (query = {}) => {
    const item = db[collection].find(item =>
      Object.entries(query).every(([k, v]) => String(item[k]) === String(v))
    ) || null;
    return new MockQuery(item || null); // return reference so .save() mutates the store
  },

  findById: (id) => {
    const item = db[collection].find(u => String(u._id) === String(id)) || null;
    return new MockQuery(item || null); // return reference so .save() mutates the store
  },

  findByIdAndUpdate: async (id, update, opts = {}) => {
    const idx = db[collection].findIndex(u => String(u._id) === String(id));
    if (idx === -1) return null;
    const merged = { ...db[collection][idx], ...update };
    db[collection][idx] = merged;
    return merged;
  },

  findOneAndUpdate: async (query, update, opts = {}) => {
    const idx = db[collection].findIndex(item =>
      Object.entries(query).every(([k, v]) => String(item[k]) === String(v))
    );
    if (idx === -1) return null;
    const merged = { ...db[collection][idx], ...update };
    db[collection][idx] = merged;
    return merged;
  },

  findOneAndDelete: async (query = {}) => {
    const idx = db[collection].findIndex(item =>
      Object.entries(query).every(([k, v]) => String(item[k]) === String(v))
    );
    if (idx === -1) return null;
    const [deleted] = db[collection].splice(idx, 1);
    return deleted;
  },

  deleteOne: async (query = {}) => {
    const idx = db[collection].findIndex(item =>
      Object.entries(query).every(([k, v]) => String(item[k]) === String(v))
    );
    if (idx !== -1) db[collection].splice(idx, 1);
    return { deletedCount: idx !== -1 ? 1 : 0 };
  },

  create: async (data) => {
    const item = { _id: genId(), ...data };
    if (!item.createdAt) item.createdAt = new Date();
    if (!item.updatedAt) item.updatedAt = new Date();

    // Persistent save() that writes all current properties back to the store
    item.save = async function () {
      const idx = db[collection].findIndex(u => u._id === this._id);
      if (idx !== -1) {
        // Write back all properties (mutate in-place to preserve reference)
        Object.assign(db[collection][idx], this);
      }
      return this;
    };

    db[collection].push(item);
    return item;
  },
});

// ──────────────────────────────────────────
// User model — with password hashing
// ──────────────────────────────────────────
const seedDemoUser = () => {
  const existing = db.users.find((u) => u.email === 'demo@cryptosphere.ai');
  if (existing) return;

  const demoUser = {
    _id: genId(),
    name: 'Demo Trader',
    email: 'demo@cryptosphere.ai',
    password: bcrypt.hashSync('demo1234', 10),
    usdtBalance: 25000,
    emotionScore: 82,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  demoUser.comparePassword = async (candidate) => bcrypt.compare(candidate, demoUser.password);
  demoUser.save = async function () {
    const idx = db.users.findIndex((u) => u._id === this._id);
    if (idx !== -1) {
      db.users[idx] = { ...this };
      db.users[idx].comparePassword = demoUser.comparePassword;
      db.users[idx].save = demoUser.save;
    }
    return this;
  };
  db.users.push(demoUser);
};

seedDemoUser();

const UserModel = {
  ...makeModel('users'),

  create: async (data) => {
    const salt     = await bcrypt.genSalt(10);
    const hashed   = await bcrypt.hash(data.password, salt);
    const user = {
      _id:          genId(),
      name:         data.name,
      email:        (data.email || '').toLowerCase().trim(),
      password:     hashed,
      usdtBalance:  data.usdtBalance  !== undefined ? data.usdtBalance  : 10000,
      emotionScore: data.emotionScore !== undefined ? data.emotionScore : 100,
      createdAt:    new Date(),
      updatedAt:    new Date(),
    };
    user.comparePassword = async (candidate) => bcrypt.compare(candidate, user.password);
    user.save = async function () {
      const idx = db.users.findIndex(u => u._id === this._id);
      // rehash if password changed (plain text = not starting with $2b$)
      if (this.password && !this.password.startsWith('$2b$')) {
        const s = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, s);
      }
      if (idx !== -1) {
        db.users[idx] = { ...this };
        // restore methods on stored copy
        db.users[idx].comparePassword = async (candidate) =>
          bcrypt.compare(db.users[idx].password, candidate);
        db.users[idx].save = user.save;
      }
      return this;
    };
    db.users.push(user);
    return user;
  },

  findOne: (query = {}) => {
    const item = db.users.find(u =>
      Object.entries(query).every(([k, v]) =>
        String(u[k]).toLowerCase() === String(v).toLowerCase()
      )
    ) || null;
    return new MockQuery(item ? item : null); // return full object with methods
  },

  findById: (id) => {
    const item = db.users.find(u => String(u._id) === String(id)) || null;
    return new MockQuery(item || null);
  },

  findByIdAndUpdate: async (id, update) => {
    const idx = db.users.findIndex(u => String(u._id) === String(id));
    if (idx === -1) return null;
    db.users[idx] = { ...db.users[idx], ...update, updatedAt: new Date() };
    return db.users[idx];
  },
};

// ──────────────────────────────────────────
// Other models
// ──────────────────────────────────────────
const TradeModel     = makeModel('trades');
const PortfolioModel = makeModel('portfolio');
const WatchlistModel = makeModel('watchlist');
const AlertModel     = makeModel('alerts');

// Add missing getAlerts method for priceChecker util
AlertModel.getActive = () => {
  return db.alerts.filter(a => a.isActive && !a.isTriggered);
};

export {
  UserModel      as User,
  TradeModel     as Trade,
  PortfolioModel as Portfolio,
  WatchlistModel as Watchlist,
  AlertModel     as PriceAlert,
  db,
};
