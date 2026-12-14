const mongoose = require('mongoose');

const setupDB = async url => {
  if (!url) throw new Error('MONGO_URI is required to connect to MongoDB.');

  mongoose.set('useCreateIndex', true);
  await mongoose.connect(url, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    useFindAndModify: false
  });
  console.log('MongoDB Connected!');
};

module.exports = { mongoose, setupDB };
