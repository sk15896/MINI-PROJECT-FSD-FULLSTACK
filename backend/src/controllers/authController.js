import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

function createToken(userId) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });
}

function formatUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    bio: user.bio,
    profileImage: user.profileImage,
    designation: user.designation,
    skills: user.skills || [],
    education: user.education,
    following: (user.following || []).map((authorId) => String(authorId)),
  };
}

export async function signup(req, res) {
  try {
    const name = req.body.name?.trim();
    const email = req.body.email?.trim().toLowerCase();
    const { password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(409).json({ message: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
    });

    res.status(201).json({
      user: formatUser(user),
      token: createToken(user._id),
    });
  } catch (error) {
    res.status(500).json({ message: 'Signup failed' });
  }
}

export async function login(req, res) {
  try {
    const email = req.body.email?.trim().toLowerCase();
    const { password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const passwordMatches = await bcrypt.compare(password, user.password);

    if (!passwordMatches) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    res.json({
      user: formatUser(user),
      token: createToken(user._id),
    });
  } catch (error) {
    res.status(500).json({ message: 'Login failed' });
  }
}

export async function forgotPassword(req, res) {
  try {
    const email = req.body.email?.trim().toLowerCase();
    const { newPassword } = req.body;

    if (!email || !newPassword) {
      return res.status(400).json({ message: 'Email and new password are required' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long' });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ message: 'No account found with this email' });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Password reset failed' });
  }
}

export async function getProfile(req, res) {
  res.json({ user: formatUser(req.user) });
}

export async function updateProfile(req, res) {
  try {
    const name = req.body.name?.trim();
    const bio = req.body.bio?.trim() || '';
    const profileImage = req.body.profileImage?.trim() || '';
    const designation = req.body.designation?.trim() || '';
    const education = req.body.education?.trim() || '';
    const skills = Array.isArray(req.body.skills)
      ? req.body.skills
      : String(req.body.skills || '')
          .split(',')
          .map((skill) => skill.trim())
          .filter(Boolean);

    if (!name) {
      return res.status(400).json({ message: 'Name is required' });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.name = name;
    user.bio = bio;
    user.profileImage = profileImage;
    user.designation = designation;
    user.education = education;
    user.skills = skills;

    await user.save();

    res.json({ user: formatUser(user) });
  } catch (error) {
    res.status(500).json({ message: 'Profile update failed' });
  }
}
