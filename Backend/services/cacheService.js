const { createClient } = require("redis");

const client = createClient({
  url: process.env.REDIS_URL,
});

client.on("error", (err) => console.error("Redis Client Error", err));

(async () => {
  await client.connect();
})();

module.exports = {
  get: (key) => client.get(key),
  setEx: (key, ttl, value) => client.setEx(key, ttl, value),
  del: (key) => client.del(key),
};
