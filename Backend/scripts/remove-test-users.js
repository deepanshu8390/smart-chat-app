// Deletes test accounts (any email with "+test" in it, e.g. you+test1@gmail.com)
// together with their messages and conversations.
//
//   npm run remove-test-users          → only lists what would be deleted
//   npm run remove-test-users -- --yes → deletes it
import "../config.js";
import mongoose from "mongoose";
import { connectDB } from "../db.js";
import User from "../models/user.model.js";
import Message from "../models/message.model.js";
import Conversation from "../models/conversation.model.js";
import Otp from "../models/otp.model.js";

const TEST_EMAIL = /\+test/i;
const confirmed = process.argv.includes("--yes");

await connectDB();

const users = await User.find({ email: TEST_EMAIL }).select("fullname email");
if (users.length === 0) {
  console.log('No test users found (emails containing "+test").');
} else {
  const ids = users.map((u) => u._id);
  const messageFilter = { $or: [{ senderId: { $in: ids } }, { receiverId: { $in: ids } }] };
  const convFilter = { members: { $in: ids } };
  const [msgCount, convCount] = await Promise.all([
    Message.countDocuments(messageFilter),
    Conversation.countDocuments(convFilter),
  ]);

  console.log("Test users:");
  users.forEach((u) => console.log(`  - ${u.fullname} <${u.email}>`));
  console.log(`Their messages: ${msgCount}, conversations: ${convCount}`);

  if (!confirmed) {
    console.log("\nNothing deleted. Run again with --yes to delete:  npm run remove-test-users -- --yes");
  } else {
    await Message.deleteMany(messageFilter);
    await Conversation.deleteMany(convFilter);
    await Otp.deleteMany({ email: TEST_EMAIL });
    await User.deleteMany({ _id: { $in: ids } });
    console.log("Deleted.");
  }
}

await mongoose.disconnect();
