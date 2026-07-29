import Blog from '../models/Blog.js';
import User from '../models/User.js';

function formatAuthor(user, blogCount = 0, followerCount = 0) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    bio: user.bio || 'This author has not added a bio yet.',
    profileImage: user.profileImage,
    designation: user.designation,
    skills: user.skills || [],
    education: user.education,
    joinedAt: user.createdAt,
    blogCount,
    followerCount,
  };
}

async function getBlogCountForUser(user) {
  return Blog.countDocuments({
    $or: [
      { author: user._id },
      { authorEmail: user.email },
      { authorName: user.name },
    ],
  });
}

async function getFollowerCountForUser(user) {
  return User.countDocuments({ following: user._id });
}

async function formatAuthors(users) {
  return Promise.all(
    users.map(async (user) => {
      const [blogCount, followerCount] = await Promise.all([
        getBlogCountForUser(user),
        getFollowerCountForUser(user),
      ]);

      return formatAuthor(user, blogCount, followerCount);
    })
  );
}

export async function getAuthors(req, res) {
  try {
    const users = await User.find().select('-password').sort({ name: 1 });
    const authors = await formatAuthors(users);
    res.json(authors);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch authors' });
  }
}

export async function getAuthorById(req, res) {
  try {
    const user = await User.findById(req.params.id).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'Author not found' });
    }

    const [blogCount, followerCount] = await Promise.all([
      getBlogCountForUser(user),
      getFollowerCountForUser(user),
    ]);
    res.json(formatAuthor(user, blogCount, followerCount));
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch author profile' });
  }
}

export async function getAuthorByEmail(req, res) {
  try {
    const email = req.params.email?.trim().toLowerCase();
    const user = await User.findOne({ email }).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'Author not found' });
    }

    const [blogCount, followerCount] = await Promise.all([
      getBlogCountForUser(user),
      getFollowerCountForUser(user),
    ]);
    res.json(formatAuthor(user, blogCount, followerCount));
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch author profile' });
  }
}

export async function followAuthor(req, res) {
  try {
    const author = await User.findById(req.params.id).select('-password');

    if (!author) {
      return res.status(404).json({ message: 'Author not found' });
    }

    if (String(author._id) === String(req.user._id)) {
      return res.status(400).json({ message: 'You cannot follow yourself' });
    }

    const currentUser = await User.findById(req.user._id).select('-password');
    const alreadyFollowing = currentUser.following.some(
      (authorId) => String(authorId) === String(author._id)
    );

    if (!alreadyFollowing) {
      currentUser.following.push(author._id);
      await currentUser.save();
    }

    const authors = await formatAuthors(await User.find().select('-password').sort({ name: 1 }));
    res.json({
      following: currentUser.following.map((authorId) => String(authorId)),
      authors,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to follow author' });
  }
}

export async function unfollowAuthor(req, res) {
  try {
    const author = await User.findById(req.params.id).select('-password');

    if (!author) {
      return res.status(404).json({ message: 'Author not found' });
    }

    const currentUser = await User.findById(req.user._id).select('-password');
    currentUser.following = currentUser.following.filter(
      (authorId) => String(authorId) !== String(author._id)
    );
    await currentUser.save();

    const authors = await formatAuthors(await User.find().select('-password').sort({ name: 1 }));
    res.json({
      following: currentUser.following.map((authorId) => String(authorId)),
      authors,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to unfollow author' });
  }
}
