// models/User.js
// const mongoose = require('mongoose');
import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Username is required'],
    unique: true,
    trim: true,
    minlength: 3
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  password:{
    type: String,
    required: true
  },
  avatarUrl: { type: String, default: "" },
//   createdAt: {
//     type: Date,
//     default: Date.now
//   }
},{
    timestamp:true
}
);

// Export as a model to interact with the 'users' collection
// module.exports = mongoose.model('User', userSchema);
const User = mongoose.model('user', userSchema)

export default User