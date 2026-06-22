import { MongoClient } from 'mongodb';

let _client;
let _db;

export async function getDb() {
  if (!_client) {
    _client = new MongoClient(process.env.MONGO_URL);
    await _client.connect();
    _db = _client.db(process.env.DB_NAME || 'swathi_textiles');
  }
  return _db;
}
