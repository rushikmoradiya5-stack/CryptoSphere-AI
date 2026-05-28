const bcrypt = require('bcryptjs');

const users = [];

class MockUserInstance {
  constructor(data) {
    this._id = data._id || 'mock_user_' + Math.random().toString(36).substring(2, 9);
    this.name = data.name;
    this.email = data.email ? data.email.toLowerCase().trim() : '';
    this.password = data.password;
    this.usdtBalance = data.usdtBalance !== undefined ? data.usdtBalance : 10000;
    this.emotionScore = data.emotionScore !== undefined ? data.emotionScore : 100;
    this.createdAt = data.createdAt || new Date();
  }

  async comparePassword(candidatePassword) {
    try {
      return await bcrypt.compare(candidatePassword, this.password);
    } catch (err) {
      throw new Error('Password comparison failed');
    }
  }
}

class MockQuery {
  constructor(result) {
    this.result = result;
  }

  select(fields) {
    if (this.result) {
      if (Array.isArray(this.result)) {
        this.result = this.result.map(u => this.applySelect(u, fields));
      } else {
        this.result = this.applySelect(this.result, fields);
      }
    }
    return this;
  }

  applySelect(user, fields) {
    if (fields === '-password') {
      const { password, ...rest } = user;
      return rest;
    }
    return user;
  }

  // Thenable interface to allow direct awaiting
  then(resolve, reject) {
    resolve(this.result);
  }
}

const MockUser = {
  create: async (data) => {
    if (!data.password || data.password.length < 6) {
      throw new Error('Password must be at least 6 characters long');
    }
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(data.password, salt);
    
    const newUser = new MockUserInstance({
      ...data,
      password: hashedPassword
    });
    users.push(newUser);
    return newUser;
  },

  findOne: (query) => {
    let matched = null;
    if (query.email) {
      const targetEmail = query.email.toLowerCase().trim();
      matched = users.find(u => u.email === targetEmail) || null;
    }
    return new MockQuery(matched);
  },

  findById: (id) => {
    const matched = users.find(u => u._id === id) || null;
    return new MockQuery(matched);
  }
};

module.exports = MockUser;
