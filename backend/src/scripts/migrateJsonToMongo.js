import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import fs from 'node:fs/promises';
import mongoose from 'mongoose';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Blog from '../models/Blog.js';
import User from '../models/User.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbJsonPath = path.resolve(__dirname, '../../../db.json');

async function readJsonServerData() {
  const rawData = await fs.readFile(dbJsonPath, 'utf8');
  const data = JSON.parse(rawData);

  return {
    users: Array.isArray(data.users) ? data.users : [],
    blogs: Array.isArray(data.blogs) ? data.blogs : [],
  };
}

async function migrateUsers(users) {
  const userMap = new Map();
  let created = 0;
  let updated = 0;

  for (const jsonUser of users) {
    const email = jsonUser.email?.trim().toLowerCase();
    const name = jsonUser.name?.trim();

    if (!email || !name || !jsonUser.password) {
      console.warn(`Skipping user ${jsonUser.id ?? '<no id>'}: missing name, email, or password.`);
      continue;
    }

    let user = await User.findOne({
      $or: [
        { email },
        { legacyJsonId: jsonUser.id },
      ],
    });

    if (!user) {
      user = await User.create({
        name,
        email,
        password: await bcrypt.hash(jsonUser.password, 10),
        legacyJsonId: jsonUser.id,
      });
      created += 1;
    } else {
      user.name = name;
      user.email = email;
      user.legacyJsonId = jsonUser.id;
      await user.save();
      updated += 1;
    }

    userMap.set(String(jsonUser.id), user);
  }

  return { userMap, created, updated };
}

async function migrateBlogs(blogs, userMap) {
  let created = 0;
  let updated = 0;

  for (const jsonBlog of blogs) {
    const title = jsonBlog.title?.trim();
    const summary = jsonBlog.summary?.trim();

    if (!title || !summary) {
      console.warn(`Skipping blog ${jsonBlog.id ?? '<no id>'}: missing title or summary.`);
      continue;
    }

    const legacyAuthorId = jsonBlog.userId ?? jsonBlog.authorId;
    const author = legacyAuthorId ? userMap.get(String(legacyAuthorId)) : null;
    const blogData = {
      title,
      summary,
      content: jsonBlog.content || '',
      author: author?._id,
      authorName: jsonBlog.author || author?.name || '',
      authorEmail: jsonBlog.authorEmail || author?.email || '',
      legacyJsonId: jsonBlog.id,
    };

    const existingBlog = await Blog.findOne({
      $or: [
        { legacyJsonId: jsonBlog.id },
        {
          title,
          summary,
          authorEmail: blogData.authorEmail,
        },
      ],
    });

    if (!existingBlog) {
      await Blog.create(blogData);
      created += 1;
    } else {
      Object.assign(existingBlog, blogData);
      await existingBlog.save();
      updated += 1;
    }
  }

  return { created, updated };
}

async function main() {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is not set in backend/.env');
  }

  const { users, blogs } = await readJsonServerData();
  await mongoose.connect(process.env.MONGO_URI, {
    serverSelectionTimeoutMS: 10000,
  });

  const userResult = await migrateUsers(users);
  const blogResult = await migrateBlogs(blogs, userResult.userMap);

  console.log(`Users migrated: ${userResult.created} created, ${userResult.updated} updated`);
  console.log(`Blogs migrated: ${blogResult.created} created, ${blogResult.updated} updated`);

  await mongoose.disconnect();
}

main().catch(async (error) => {
  console.error(`Migration failed: ${error.message}`);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
