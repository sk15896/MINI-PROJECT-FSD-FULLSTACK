import Blog from '../models/Blog.js';

function formatBlog(blog) {
  return {
    id: blog._id,
    title: blog.title,
    summary: blog.summary,
    content: blog.content,
    authorId: blog.author,
    author: blog.authorName,
    authorEmail: blog.authorEmail,
    createdAt: blog.createdAt,
    updatedAt: blog.updatedAt,
  };
}

export async function getBlogs(req, res) {
  try {
    const blogs = await Blog.find().sort({ createdAt: -1 });
    res.json(blogs.map(formatBlog));
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch blogs' });
  }
}

export async function getBlogById(req, res) {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      return res.status(404).json({ message: 'Blog not found' });
    }

    res.json(formatBlog(blog));
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch blog' });
  }
}

export async function createBlog(req, res) {
  try {
    const { title, summary, content } = req.body;

    if (!title || !summary) {
      return res.status(400).json({ message: 'Title and summary are required' });
    }

    const blog = await Blog.create({
      title,
      summary,
      content,
      author: req.user._id,
      authorName: req.user.name,
      authorEmail: req.user.email,
    });

    res.status(201).json(formatBlog(blog));
  } catch (error) {
    res.status(500).json({ message: 'Failed to create blog' });
  }
}

export async function updateBlog(req, res) {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      return res.status(404).json({ message: 'Blog not found' });
    }

    if (String(blog.author) !== String(req.user._id)) {
      return res.status(403).json({ message: 'You can update only your own blog' });
    }

    blog.title = req.body.title ?? blog.title;
    blog.summary = req.body.summary ?? blog.summary;
    blog.content = req.body.content ?? blog.content;

    const updatedBlog = await blog.save();
    res.json(formatBlog(updatedBlog));
  } catch (error) {
    res.status(500).json({ message: 'Failed to update blog' });
  }
}

export async function deleteBlog(req, res) {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      return res.status(404).json({ message: 'Blog not found' });
    }

    if (String(blog.author) !== String(req.user._id)) {
      return res.status(403).json({ message: 'You can delete only your own blog' });
    }

    await blog.deleteOne();
    res.json({ message: 'Blog deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete blog' });
  }
}
