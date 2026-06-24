const fs = require("fs");
const path = require("path");
const bcrypt = require("bcrypt");
const mongoose = require("mongoose");

const DB_FILE = path.join(__dirname, "../../../db_fallback.json");

class LocalStore {
  constructor() {
    this.data = {
      users: [],
      elections: [],
      votes: [],
      auditlogs: []
    };
    this.load();
    this.seed();
  }

  load() {
    try {
      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, "utf8");
        this.data = JSON.parse(raw);
      }
    } catch (err) {
      console.error("Failed to load local DB, resetting:", err);
    }
  }

  save() {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), "utf8");
    } catch (err) {
      console.error("Failed to save local DB:", err);
    }
  }

  seed() {
    let changed = false;

    // ── Default ADMIN fallback account ──────────────────────────────────────
    const hasGenericAdmin = this.data.users.some(u => u.studentId === "ADMIN");
    if (!hasGenericAdmin) {
      const passwordHash = bcrypt.hashSync("password123", bcrypt.genSaltSync(10));
      this.data.users.push({
        _id: "usr_admin",
        id: "usr_admin",
        studentId: "ADMIN",
        name: "Super Admin",
        email: "admin@rti.ac.ke",
        passwordHash,
        role: "Super Admin",
        status: "Active",
        hasVotedIn: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
      console.log("Offline Mode: Seeded default admin (ID: ADMIN, Pass: password123)");
      changed = true;
    }

    // ── Named admin RTI/22/01076 / Admin ────────────────────────────────────
    const hasNamedAdmin = this.data.users.some(u => u.studentId === "RTI/22/01076");
    if (!hasNamedAdmin) {
      const passwordHash = bcrypt.hashSync("Admin", bcrypt.genSaltSync(10));
      this.data.users.push({
        _id: "usr_rti_admin",
        id: "usr_rti_admin",
        studentId: "RTI/22/01076",
        name: "RTI Administrator",
        email: "rti.admin@rti.ac.ke",
        passwordHash,
        role: "Super Admin",
        status: "Active",
        hasVotedIn: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
      console.log("Offline Mode: Seeded named admin (ID: RTI/22/01076, Pass: Admin)");
      changed = true;
    }

    // ── Completed election (NO pre-seeded votes — results must be real) ──────
    const hasGuildElection = this.data.elections.some(e => e.id === "el_guild_pres_2026");
    if (!hasGuildElection) {
      this.data.elections.push({
        _id: "el_guild_pres_2026",
        id: "el_guild_pres_2026",
        title: "RTI Guild Presidential Election 2026",
        description: "The annual general election of the RTI Student Guild Executive Council.",
        status: "completed",
        opensAt: new Date(Date.now() - 172800000).toISOString(),
        closesAt: new Date(Date.now() - 86400000).toISOString(),
        positions: [
          {
            id: "pos_pres",
            title: "Guild President",
            candidates: [
              { id: "cand_brian", name: "Brian Kiprotich", course: "Railway Operations", manifesto: "Better service, transparent leadership" },
              { id: "cand_faith", name: "Faith Wanjiru", course: "Transport Engineering", manifesto: "Green campus, innovation, empowerment" },
              { id: "cand_mohamed", name: "Mohamed Hassan", course: "Signalling Department", manifesto: "Unity, equality, academic excellence" }
            ]
          }
        ],
        createdBy: "usr_rti_admin",
        createdAt: new Date(Date.now() - 172800000).toISOString(),
        updatedAt: new Date(Date.now() - 86400000).toISOString()
      });
      // NO mock votes — results will reflect only real cast ballots
      console.log("Offline Mode: Seeded Guild Presidential Election (no mock votes).");
      changed = true;
    }

    // ── Active election for live voting tests ────────────────────────────────
    const hasSportsElection = this.data.elections.some(e => e.id === "el_sports_2026");
    if (!hasSportsElection) {
      this.data.elections.push({
        _id: "el_sports_2026",
        id: "el_sports_2026",
        title: "RTI Sports Captain Elections 2026",
        description: "Vote for your next campus sports captain to direct athletic activities.",
        status: "active",
        opensAt: new Date(Date.now() - 86400000).toISOString(),
        closesAt: new Date(Date.now() + 259200000).toISOString(),
        positions: [
          {
            id: "pos_sports",
            title: "Sports Captain",
            candidates: [
              { id: "cand_dennis", name: "Dennis Oliech", course: "Mechanical Engineering", manifesto: "Supporting athletics and indoor sports" },
              { id: "cand_victor", name: "Victor Wanyama", course: "Electrical Engineering", manifesto: "Expanding soccer facilities and inter-campus games" }
            ]
          }
        ],
        createdBy: "usr_rti_admin",
        createdAt: new Date(Date.now() - 86400000).toISOString(),
        updatedAt: new Date(Date.now() - 86400000).toISOString()
      });
      console.log("Offline Mode: Seeded Active Sports Election (no mock votes).");
      changed = true;
    }

    if (changed) this.save();
  }
}

class QueryMock {
  constructor(data, modelName) {
    this._data = data;
    this._modelName = modelName;
  }
  select() { return this; }
  sort(options) {
    if (Array.isArray(this._data)) {
      if (options && (options.createdAt === -1 || options.timestamp === -1)) {
        this._data.sort((a, b) => new Date(b.createdAt || b.timestamp || 0) - new Date(a.createdAt || a.timestamp || 0));
      }
    }
    return this;
  }
  limit(n) {
    if (Array.isArray(this._data)) {
      this._data = this._data.slice(0, n);
    }
    return this;
  }
  populate(field) {
    if (Array.isArray(this._data)) {
      this._data = this._data.map(item => this._doPopulate(item, field));
    } else if (this._data) {
      this._data = this._doPopulate(this._data, field);
    }
    return this;
  }
  _doPopulate(item, field) {
    if (!item) return item;
    const store = global.localStore;
    if (field && field.includes("actor")) {
      const actorId = item.actor;
      if (actorId) {
        const actorDoc = store.data.users.find(u => u._id === actorId || u.id === actorId);
        if (actorDoc) {
          item.actor = {
            _id: actorDoc._id,
            id: actorDoc.id || actorDoc._id,
            name: actorDoc.name,
            studentId: actorDoc.studentId
          };
        }
      }
    }
    if (field && field.includes("createdBy")) {
      const creatorId = item.createdBy;
      if (creatorId) {
        const creatorDoc = store.data.users.find(u => u._id === creatorId || u.id === creatorId);
        if (creatorDoc) {
          item.createdBy = {
            _id: creatorDoc._id,
            id: creatorDoc.id || creatorDoc._id,
            name: creatorDoc.name,
            studentId: creatorDoc.studentId
          };
        }
      }
    }
    return item;
  }
  exec() {
    return Promise.resolve(this._data);
  }
  then(onResolve, onReject) {
    return Promise.resolve(this._data).then(onResolve, onReject);
  }
  catch(onReject) {
    return Promise.resolve(this._data).catch(onReject);
  }
}

function matchQuery(item, query) {
  if (!query) return true;
  for (const [key, val] of Object.entries(query)) {
    const itemVal = item[key];
    if (val && typeof val === "object") {
      if ("$ne" in val) {
        const neVal = val["$ne"];
        if (Array.isArray(itemVal) && Array.isArray(neVal)) {
          if (itemVal.length === 0 && neVal.length === 0) return false;
        }
        if (itemVal === neVal) return false;
      }
      if ("$in" in val) {
        if (!val["$in"].includes(itemVal)) return false;
      }
    } else {
      if (Array.isArray(itemVal)) {
        if (!itemVal.includes(val)) return false;
      } else {
        if (itemVal !== val) return false;
      }
    }
  }
  return true;
}

function applyUpdate(item, update, query) {
  if (!update) return item;

  const getPositionId = () => {
    if (query) {
      if (query["positions.id"]) return query["positions.id"];
      for (const k in query) {
        if (k.includes("positions.id")) return query[k];
      }
    }
    return null;
  };

  const positionId = getPositionId();

  // $set
  if (update.$set) {
    for (const [k, v] of Object.entries(update.$set)) {
      if (k === "positions.$.title" && item.positions && positionId) {
        const pos = item.positions.find(p => p.id === positionId);
        if (pos) pos.title = v;
      } else {
        item[k] = v;
      }
    }
  }

  // $push
  if (update.$push) {
    for (const [k, v] of Object.entries(update.$push)) {
      if (k === "positions.$.candidates" && item.positions && positionId) {
        const pos = item.positions.find(p => p.id === positionId);
        if (pos) {
          if (!pos.candidates) pos.candidates = [];
          pos.candidates.push(v);
        }
      } else {
        if (!Array.isArray(item[k])) item[k] = [];
        item[k].push(v);
      }
    }
  }

  // $pull
  if (update.$pull) {
    for (const [k, v] of Object.entries(update.$pull)) {
      if (k === "positions.$.candidates" && item.positions && positionId) {
        const pos = item.positions.find(p => p.id === positionId);
        if (pos && pos.candidates) {
          if (v && typeof v === "object" && v.id) {
            pos.candidates = pos.candidates.filter(c => c.id !== v.id);
          }
        }
      } else {
        if (Array.isArray(item[k])) {
          if (v && typeof v === "object") {
            const filterKey = Object.keys(v)[0];
            const filterVal = v[filterKey];
            item[k] = item[k].filter(sub => sub[filterKey] !== filterVal);
          } else {
            item[k] = item[k].filter(sub => sub !== v);
          }
        }
      }
    }
  }

  item.updatedAt = new Date().toISOString();
  return item;
}

function decorateDocument(modelName, doc) {
  if (!doc) return doc;
  const copy = { ...doc };

  if (!copy._id && copy.id) copy._id = copy.id;
  if (copy._id && !copy.id) copy.id = copy._id.toString();

  copy.save = async function() {
    const store = global.localStore;
    const collectionName = modelName.toLowerCase() + "s";
    const list = store.data[collectionName] || [];
    const index = list.findIndex(item => item._id === this._id);
    if (index !== -1) {
      list[index] = { ...this };
    } else {
      list.push({ ...this });
    }
    store.save();
    return this;
  };

  if (modelName === "User") {
    copy.matchPassword = async function(enteredPassword) {
      return await bcrypt.compare(enteredPassword, this.passwordHash);
    };
    if (copy.passwordHash && !copy.passwordHash.startsWith("$2")) {
      const salt = bcrypt.genSaltSync(10);
      copy.passwordHash = bcrypt.hashSync(copy.passwordHash, salt);
    }
  }

  return copy;
}

function getCollection(modelName) {
  const collectionName = modelName.toLowerCase() + "s";
  if (!global.localStore.data[collectionName]) {
    global.localStore.data[collectionName] = [];
  }
  return global.localStore.data[collectionName];
}

function applyOfflineModelHooks() {
  const modelNames = mongoose.modelNames();
  modelNames.forEach(name => {
    const Model = mongoose.model(name);

    Model.find = function(query) {
      const collection = getCollection(name);
      const matched = collection.filter(item => matchQuery(item, query));
      const decorated = matched.map(item => decorateDocument(name, item));
      return new QueryMock(decorated, name);
    };

    Model.findOne = function(query) {
      const collection = getCollection(name);
      const found = collection.find(item => matchQuery(item, query)) || null;
      return new QueryMock(decorateDocument(name, found), name);
    };

    Model.findById = function(id) {
      const collection = getCollection(name);
      const found = collection.find(item => item._id === id || item.id === id) || null;
      return new QueryMock(decorateDocument(name, found), name);
    };

    Model.create = async function(doc) {
      const store = global.localStore;
      const collectionName = name.toLowerCase() + "s";
      if (!store.data[collectionName]) {
        store.data[collectionName] = [];
      }

      const newDoc = {
        _id: `mock_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        ...doc
      };

      const decorated = decorateDocument(name, newDoc);
      store.data[collectionName].push(newDoc);
      store.save();
      return decorated;
    };

    Model.countDocuments = function(query) {
      const collection = getCollection(name);
      const matched = collection.filter(item => matchQuery(item, query));
      return new QueryMock(matched.length, name);
    };

    Model.findOneAndUpdate = function(query, update, options) {
      const collection = getCollection(name);
      const found = collection.find(item => matchQuery(item, query));
      if (found) {
        applyUpdate(found, update, query);
        global.localStore.save();
        return new QueryMock(decorateDocument(name, found), name);
      }
      return new QueryMock(null, name);
    };

    Model.findByIdAndUpdate = function(id, update, options) {
      const collection = getCollection(name);
      const found = collection.find(item => item._id === id || item.id === id);
      if (found) {
        applyUpdate(found, update);
        global.localStore.save();
        return new QueryMock(decorateDocument(name, found), name);
      }
      return new QueryMock(null, name);
    };

    Model.findOneAndDelete = function(query) {
      const collectionName = name.toLowerCase() + "s";
      const list = global.localStore.data[collectionName] || [];
      const index = list.findIndex(item => matchQuery(item, query));
      if (index !== -1) {
        const deleted = list.splice(index, 1)[0];
        global.localStore.save();
        return new QueryMock(decorateDocument(name, deleted), name);
      }
      return new QueryMock(null, name);
    };

    Model.findByIdAndDelete = function(id) {
      const collectionName = name.toLowerCase() + "s";
      const list = global.localStore.data[collectionName] || [];
      const index = list.findIndex(item => item._id === id || item.id === id);
      if (index !== -1) {
        const deleted = list.splice(index, 1)[0];
        global.localStore.save();
        return new QueryMock(decorateDocument(name, deleted), name);
      }
      return new QueryMock(null, name);
    };

    Model.deleteMany = function(query) {
      const collectionName = name.toLowerCase() + "s";
      const list = global.localStore.data[collectionName] || [];
      const initialLength = list.length;
      global.localStore.data[collectionName] = list.filter(item => !matchQuery(item, query));
      global.localStore.save();
      const deletedCount = initialLength - global.localStore.data[collectionName].length;
      return new QueryMock({ deletedCount }, name);
    };
  });
}

function enableOfflineDb() {
  global.localStore = new LocalStore();
  applyOfflineModelHooks();
  console.log("=== OFFLINE MOCK DATABASE ACTIVE ===");
}

module.exports = { enableOfflineDb };
