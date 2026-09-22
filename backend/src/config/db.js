import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';

const connectDB = async (uri) => {
  const candidateUris = [
    uri,
    process.env.MONGODB_URI,
    'mongodb://127.0.0.1:27017/nawi_db',
    'mongodb://localhost:27017/nawi_db',
  ].filter(Boolean);

  const uniqueUris = [...new Set(candidateUris)];

  const options = {
    serverSelectionTimeoutMS: 5000,
    maxPoolSize: 10,
  };

  mongoose.connection.on('connected', () => {
    console.log('Mongoose connected to DB');
  });

  mongoose.connection.on('error', (err) => {
    console.error(`Mongoose connection error: ${err.message}`);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('Mongoose disconnected from DB');
  });

  for (const connUri of uniqueUris) {
    try {
      const conn = await mongoose.connect(connUri, options);
      console.log(`MongoDB Connected: ${conn.connection.host}`);
      return conn;
    } catch (error) {
      console.warn(`Database connection attempt failed for ${connUri}: ${error.message}`);
    }
  }

  console.warn('No MongoDB instance available. Starting application without database connectivity.');
  return null;
};

export default connectDB;
