module.exports = {
  development: {
    client: 'mysql2',  // <- change this
    connection: {
      host: 'localhost',
      user: 'techuz',       // your MySQL user
      password: 'Techuz@123', // your MySQL password
      database: 'demo'
    },
    migrations: {
      directory: './migrations'
    }
  }
};
