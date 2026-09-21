import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';

const connectDB = async (uri) => {
  const connUri = uri || process.env.MONGODB_URI || 'mongodb://localhost:27017/nawi_db';

  const options = {
    serverSelectionTimeoutMS: 5000,
    maxPoolSize: 10,
  };

  mongoose.connection.on('connected', () => {
    console.log(`Mongoose connected to DB`);
  });

  mongoose.connection.on('error', (err) => {
    console.error(`Mongoose connection error: ${err.message}`);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn(`Mongoose disconnected from DB`);
  });

  try {
    const conn = await mongoose.connect(connUri, options);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`Database initial connection error: ${error.message}`);
    throw error;
  }
};

export default connectDB;
