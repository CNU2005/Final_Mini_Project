// One-time migration: mark all existing recipes as approved
// Run: node migrate_approved.js

const { MongoClient } = require('mongodb');

const uri = 'mongodb+srv://usrinivasulu2005_db_user:tRaucqoL5IB0V7j7@tastycluster.yobfruu.mongodb.net/';
const dbName = 'tastyDB';

async function migrate() {
  const client = new MongoClient(uri);
  try {
    await client.connect();
    console.log('Connected to MongoDB Atlas');

    const db = client.db(dbName);
    const collection = db.collection('recipes');

    // Count total recipes
    const total = await collection.countDocuments();
    console.log(`Total recipes in DB: ${total}`);

    // Count recipes without approved field or with approved=false
    const unapproved = await collection.countDocuments({
      $or: [
        { approved: { $exists: false } },
        { approved: false }
      ]
    });
    console.log(`Recipes without approved=true: ${unapproved}`);

    // Update all existing recipes to approved=true
    const result = await collection.updateMany(
      { $or: [{ approved: { $exists: false } }, { approved: false }] },
      { $set: { approved: true } }
    );

    console.log(`Updated ${result.modifiedCount} recipes to approved=true`);

    // Verify
    const approvedCount = await collection.countDocuments({ approved: true });
    console.log(`Total approved recipes now: ${approvedCount}`);

  } catch (err) {
    console.error('Migration error:', err);
  } finally {
    await client.close();
    console.log('Done!');
  }
}

migrate();
